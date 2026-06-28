import { Router, type IRouter } from "express";
import { eq, count } from "drizzle-orm";
import { db, projectsTable, quotesTable, productsTable, ordersTable, notificationsTable } from "@workspace/db";
import { GetStatsResponse } from "@workspace/api-zod";
import { requireAdmin } from "../middleware/auth";

const router: IRouter = Router();

router.get("/stats", requireAdmin, async (_req, res): Promise<void> => {
  const [
    [totalProj], [totalQuotes], [pendingQuotes], [approvedQuotes], [rejectedQuotes],
    [featuredProj], [totalProd], [soldProd],
    [totalOrders], [pendingOrders], [approvedOrders], [rejectedOrders], [completedOrders],
    [unreadNotif],
  ] = await Promise.all([
    db.select({ count: count() }).from(projectsTable),
    db.select({ count: count() }).from(quotesTable),
    db.select({ count: count() }).from(quotesTable).where(eq(quotesTable.status, "pending")),
    db.select({ count: count() }).from(quotesTable).where(eq(quotesTable.status, "accepted")),
    db.select({ count: count() }).from(quotesTable).where(eq(quotesTable.status, "rejected")),
    db.select({ count: count() }).from(projectsTable).where(eq(projectsTable.featured, true)),
    db.select({ count: count() }).from(productsTable),
    db.select({ count: count() }).from(productsTable).where(eq(productsTable.isSold, true)),
    db.select({ count: count() }).from(ordersTable),
    db.select({ count: count() }).from(ordersTable).where(eq(ordersTable.status, "pending")),
    db.select({ count: count() }).from(ordersTable).where(eq(ordersTable.status, "approved")),
    db.select({ count: count() }).from(ordersTable).where(eq(ordersTable.status, "rejected")),
    db.select({ count: count() }).from(ordersTable).where(eq(ordersTable.status, "completed")),
    db.select({ count: count() }).from(notificationsTable).where(eq(notificationsTable.read, false)),
  ]);

  res.json(GetStatsResponse.parse({
    totalProjects: Number(totalProj?.count ?? 0),
    totalQuotes: Number(totalQuotes?.count ?? 0),
    pendingQuotes: Number(pendingQuotes?.count ?? 0),
    approvedQuotes: Number(approvedQuotes?.count ?? 0),
    rejectedQuotes: Number(rejectedQuotes?.count ?? 0),
    featuredProjects: Number(featuredProj?.count ?? 0),
    totalProducts: Number(totalProd?.count ?? 0),
    soldProducts: Number(soldProd?.count ?? 0),
    totalOrders: Number(totalOrders?.count ?? 0),
    pendingOrders: Number(pendingOrders?.count ?? 0),
    approvedOrders: Number(approvedOrders?.count ?? 0),
    rejectedOrders: Number(rejectedOrders?.count ?? 0),
    completedOrders: Number(completedOrders?.count ?? 0),
    unreadNotifications: Number(unreadNotif?.count ?? 0),
  }));
});

export default router;
