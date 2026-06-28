import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, notificationsTable } from "@workspace/db";
import { ListNotificationsResponse, MarkNotificationReadParams, MarkNotificationReadResponse } from "@workspace/api-zod";
import { requireAdmin } from "../middleware/auth";

const router: IRouter = Router();

const serialize = (n: typeof notificationsTable.$inferSelect) => ({
  ...n,
  createdAt: n.createdAt.toISOString(),
});

router.get("/notifications", requireAdmin, async (_req, res): Promise<void> => {
  const notifications = await db.select().from(notificationsTable)
    .orderBy(notificationsTable.createdAt);
  res.json(ListNotificationsResponse.parse(notifications.map(serialize)));
});

router.patch("/notifications/:id/read", requireAdmin, async (req, res): Promise<void> => {
  const params = MarkNotificationReadParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const [n] = await db.update(notificationsTable).set({ read: true }).where(eq(notificationsTable.id, params.data.id)).returning();
  if (!n) { res.status(404).json({ error: "Not found" }); return; }
  res.json(MarkNotificationReadResponse.parse(serialize(n)));
});

export default router;
