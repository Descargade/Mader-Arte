import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import rateLimit from "express-rate-limit";
import { db, adminsTable } from "@workspace/db";
import { AdminLoginBody, AdminLoginResponse, GetAdminMeResponse } from "@workspace/api-zod";
import { setSessionCookie, clearSessionCookie } from "../lib/cookie-session";
import { requireAdmin } from "../middleware/auth";

const router: IRouter = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: "Demasiados intentos. Intentá de nuevo en 15 minutos." },
  standardHeaders: true,
  legacyHeaders: false,
  validate: false,
});

router.post("/auth/login", loginLimiter, async (req, res): Promise<void> => {
  const parsed = AdminLoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [admin] = await db.select().from(adminsTable).where(eq(adminsTable.email, parsed.data.email));
  if (!admin) {
    res.status(401).json({ error: "Credenciales incorrectas" });
    return;
  }

  const valid = await bcrypt.compare(parsed.data.password, admin.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Credenciales incorrectas" });
    return;
  }

  setSessionCookie(res, admin.id);
  res.json(AdminLoginResponse.parse({ id: admin.id, email: admin.email, name: admin.name }));
});

router.post("/auth/logout", (_req, res): void => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

router.get("/auth/me", async (req, res): Promise<void> => {
  const adminId = (req as any).session?.adminId;
  if (!adminId) {
    res.status(401).json({ error: "No autenticado" });
    return;
  }

  const [admin] = await db.select().from(adminsTable).where(eq(adminsTable.id, adminId));
  if (!admin) {
    clearSessionCookie(res);
    res.status(401).json({ error: "No autenticado" });
    return;
  }

  res.json(GetAdminMeResponse.parse({ id: admin.id, email: admin.email, name: admin.name }));
});

router.post("/auth/change-password", requireAdmin, async (req, res): Promise<void> => {
  const adminId = (req as any).session?.adminId;
  if (!adminId) { res.status(401).json({ error: "No autenticado" }); return; }

  const { currentPassword, newPassword } = req.body ?? {};
  if (!currentPassword || !newPassword) {
    res.status(400).json({ error: "currentPassword y newPassword son requeridos" });
    return;
  }
  if (typeof newPassword !== "string" || newPassword.length < 6) {
    res.status(400).json({ error: "La contraseña debe tener al menos 6 caracteres" });
    return;
  }

  const [admin] = await db.select().from(adminsTable).where(eq(adminsTable.id, adminId));
  if (!admin) { res.status(404).json({ error: "Admin no encontrado" }); return; }

  const valid = await bcrypt.compare(currentPassword, admin.passwordHash);
  if (!valid) { res.status(401).json({ error: "La contraseña actual es incorrecta" }); return; }

  const newHash = await bcrypt.hash(newPassword, 12);
  await db.update(adminsTable).set({ passwordHash: newHash }).where(eq(adminsTable.id, adminId));

  res.json({ ok: true, message: "Contraseña actualizada correctamente" });
});

export default router;
