import { Router, type IRouter } from "express";
import { eq, desc, type SQL } from "drizzle-orm";
import { db, quotesTable } from "@workspace/db";
import {
  ListQuotesResponse,
  ListQuotesQueryParams,
  CreateQuoteBody,
  GetQuoteParams,
  GetQuoteResponse,
  UpdateQuoteParams,
  UpdateQuoteBody,
  UpdateQuoteResponse,
} from "@workspace/api-zod";
import { requireAdmin } from "../middleware/auth";
import { createNotification } from "../lib/notifications";
import { sendQuoteNotification, sendQuoteStatusUpdate } from "../lib/email";

const router: IRouter = Router();

const serialize = (q: typeof quotesTable.$inferSelect) => ({
  ...q,
  createdAt: q.createdAt.toISOString(),
});

router.get("/quotes", async (req, res): Promise<void> => {
  const query = ListQuotesQueryParams.safeParse(req.query);
  if (!query.success) { res.status(400).json({ error: query.error.message }); return; }

  const quotes = await db.select().from(quotesTable)
    .where(query.data.status ? eq(quotesTable.status, query.data.status) : undefined)
    .orderBy(desc(quotesTable.createdAt));

  res.json(ListQuotesResponse.parse(quotes.map(serialize)));
});

router.post("/quotes", async (req, res): Promise<void> => {
  const parsed = CreateQuoteBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [quote] = await db.insert(quotesTable).values(parsed.data).returning();
  await createNotification("quote", "Nuevo presupuesto recibido", `${quote.clientName} solicita presupuesto`, String(quote.id), "quote");
  await sendQuoteNotification(quote);

  res.status(201).json(GetQuoteResponse.parse(serialize(quote)));
});

router.get("/quotes/:id", async (req, res): Promise<void> => {
  const params = GetQuoteParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const [quote] = await db.select().from(quotesTable).where(eq(quotesTable.id, params.data.id));
  if (!quote) { res.status(404).json({ error: "Not found" }); return; }
  res.json(GetQuoteResponse.parse(serialize(quote)));
});

router.patch("/quotes/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = UpdateQuoteParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const parsed = UpdateQuoteBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [quote] = await db.update(quotesTable).set(parsed.data).where(eq(quotesTable.id, params.data.id)).returning();
  if (!quote) { res.status(404).json({ error: "Not found" }); return; }

  if (parsed.data.status && parsed.data.status !== "pending") {
    await sendQuoteStatusUpdate(quote);
  }

  res.json(UpdateQuoteResponse.parse(serialize(quote)));
});

export default router;
