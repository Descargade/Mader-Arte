import { db, notificationsTable } from "@workspace/db";
import { logger } from "./logger";

export async function createNotification(
  type: string,
  title: string,
  message: string,
  relatedId?: string,
  relatedType?: string,
) {
  try {
    await db.insert(notificationsTable).values({ type, title, message, relatedId, relatedType });
  } catch (err) {
    logger.error({ err }, "Failed to create notification");
  }
}
