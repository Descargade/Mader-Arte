import { Router, type IRouter } from "express";
import { eq, desc, sql, type SQL } from "drizzle-orm";
import { db, ordersTable, productsTable } from "@workspace/db";
import multer from "multer";
import path from "path";
import fs from "fs";
import {
  ListOrdersQueryParams,
  ListOrdersResponse,
  CreateOrderBody,
  GetOrderParams,
  GetOrderResponse,
  UpdateOrderParams,
  UpdateOrderBody,
  UpdateOrderResponse,
} from "@workspace/api-zod";
import { createNotification } from "../lib/notifications";
import { sendOrderNotification, sendOrderStatusUpdate } from "../lib/email";
import { requireAdmin } from "../middleware/auth";

const router: IRouter = Router();

const isServerless = process.env.VERCEL === "1";

const receiptUpload = multer({
  storage: isServerless ? multer.memoryStorage() : multer.diskStorage({
    destination: (_req, _file, cb) => {
      const uploadsDir = path.join(process.cwd(), "public", "uploads", "receipts");
      if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
      cb(null, uploadsDir);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `receipt-${Date.now()}${ext}`);
    },
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = [".jpg", ".jpeg", ".png", ".pdf", ".webp"];
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, allowed.includes(ext));
  },
});

const serializeOrder = (o: typeof ordersTable.$inferSelect) => ({
  ...o,
  totalPrice: o.totalPrice ?? null,
  receiptUrl: o.receiptUrl ?? null,
  receiptStatus: o.receiptStatus,
  orderNumber: o.orderNumber ?? null,
  createdAt: o.createdAt.toISOString(),
});

const generateOrderNumber = (id: number) =>
  `PED-${String(id).padStart(6, "0")}`;

router.get("/orders", requireAdmin, async (req, res): Promise<void> => {
  const query = ListOrdersQueryParams.safeParse(req.query);
  if (!query.success) { res.status(400).json({ error: query.error.message }); return; }

  const orders = await db.select().from(ordersTable)
    .where(query.data.status ? eq(ordersTable.status, query.data.status) : undefined)
    .orderBy(desc(ordersTable.createdAt));

  res.json(ListOrdersResponse.parse(orders.map(serializeOrder)));
});

router.post("/orders", async (req, res): Promise<void> => {
  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  // Server-side price calculation
  let totalPrice = parsed.data.totalPrice;
  if (parsed.data.productId && parsed.data.productId) {
    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, parsed.data.productId));
    if (product?.price) {
      totalPrice = String(Number(product.price) * (parsed.data.quantity ?? 1));
    }
  }

  // Atomic stock decrement using UPDATE with WHERE clause (prevents race condition)
  if (parsed.data.productId) {
    const requestedQty = parsed.data.quantity ?? 1;
    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, parsed.data.productId));
    if (product?.isUnique) {
      // For unique products, mark as sold
      const result = await db.update(productsTable)
        .set({ isSold: true, status: "sold" })
        .where(eq(productsTable.id, parsed.data.productId))
        .returning();
      if (result.length === 0) {
        res.status(400).json({ error: "Producto no disponible" });
        return;
      }
    } else if (product && product.stock > 0) {
      // Atomic decrement: only succeeds if stock >= quantity
      const result = await db.update(productsTable)
        .set({
          stock: sql`${productsTable.stock} - ${requestedQty}`,
          status: sql`CASE WHEN ${productsTable.stock} - ${requestedQty} <= 0 THEN 'out_of_stock' ELSE ${productsTable.status} END`,
        })
        .where(eq(productsTable.id, parsed.data.productId))
        .returning();
      if (result.length === 0) {
        res.status(400).json({ error: "Stock insuficiente" });
        return;
      }
    }
  }

  const [order] = await db.insert(ordersTable).values({ ...parsed.data, totalPrice }).returning();

  const orderNumber = generateOrderNumber(order.id);
  const [updatedOrder] = await db.update(ordersTable)
    .set({ orderNumber })
    .where(eq(ordersTable.id, order.id))
    .returning();

  const final = updatedOrder ?? order;
  req.log.info({ orderId: final.id, orderNumber: final.orderNumber, clientEmail: final.clientEmail }, "order.created");
  await createNotification("order", "Nuevo pedido recibido", `${final.orderNumber} — ${final.clientName} × "${final.productName}"`, String(final.id), "order");
  await sendOrderNotification(final);

  res.status(201).json(GetOrderResponse.parse(serializeOrder(final)));
});

router.get("/orders/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = GetOrderParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, params.data.id));
  if (!order) { res.status(404).json({ error: "Not found" }); return; }
  res.json(GetOrderResponse.parse(serializeOrder(order)));
});

router.patch("/orders/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = UpdateOrderParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const parsed = UpdateOrderBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [order] = await db.update(ordersTable).set(parsed.data).where(eq(ordersTable.id, params.data.id)).returning();
  if (!order) { res.status(404).json({ error: "Not found" }); return; }

  if (parsed.data.status && ["approved", "rejected", "completed"].includes(parsed.data.status)) {
    req.log.info({ orderId: order.id, status: parsed.data.status }, `order.${parsed.data.status}`);
    await sendOrderStatusUpdate(order);
  }

  res.json(UpdateOrderResponse.parse(serializeOrder(order)));
});

router.post("/orders/:id/receipt", receiptUpload.single("file"), async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  if (!req.file) { res.status(400).json({ error: "No file uploaded" }); return; }

  const receiptUrl = `/uploads/receipts/${req.file.filename}`;
  const [order] = await db.update(ordersTable)
    .set({ receiptUrl, receiptStatus: "submitted" })
    .where(eq(ordersTable.id, id))
    .returning();
  if (!order) { res.status(404).json({ error: "Not found" }); return; }

  req.log.info({ orderId: id, receiptUrl }, "order.receipt_submitted");
  await createNotification("order", "Comprobante recibido", `Comprobante de pago enviado para ${order.orderNumber ?? `pedido #${id}`}`, String(id), "order");

  res.json(GetOrderResponse.parse(serializeOrder(order)));
});

export default router;
