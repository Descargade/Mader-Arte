import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, settingsTable } from "@workspace/db";
import { GetSettingsResponse, UpdateSettingsBody, UpdateSettingsResponse } from "@workspace/api-zod";
import { requireAdmin } from "../middleware/auth";

const router: IRouter = Router();

router.get("/settings", async (_req, res): Promise<void> => {
  let [settings] = await db.select().from(settingsTable);

  if (!settings) {
    // Auto-create default settings
    [settings] = await db.insert(settingsTable).values({}).returning();
  }

  res.json(GetSettingsResponse.parse(settings));
});

router.patch("/settings", requireAdmin, async (req, res): Promise<void> => {
  const parsed = UpdateSettingsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  let [settings] = await db.select().from(settingsTable);

  if (!settings) {
    [settings] = await db.insert(settingsTable).values(parsed.data).returning();
  } else {
    [settings] = await db
      .update(settingsTable)
      .set(parsed.data)
      .where(eq(settingsTable.id, settings.id))
      .returning();
  }

  res.json(UpdateSettingsResponse.parse(settings));
});

export default router;
