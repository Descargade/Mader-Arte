import { pgTable, text, serial, timestamp, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const quotesTable = pgTable("quotes", {
  id: serial("id").primaryKey(),
  clientName: text("client_name").notNull(),
  clientLastName: text("client_last_name"),
  clientEmail: text("client_email").notNull(),
  clientPhone: text("client_phone"),
  city: text("city"),
  projectDescription: text("project_description").notNull(),
  dimensions: text("dimensions"),
  material: text("material"),
  budget: text("budget"),
  status: text("status").notNull().default("pending"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => [
  index("quotes_status_idx").on(table.status),
  index("quotes_created_at_idx").on(table.createdAt),
]);

export const insertQuoteSchema = createInsertSchema(quotesTable).omit({ id: true, createdAt: true, status: true, notes: true });
export type InsertQuote = z.infer<typeof insertQuoteSchema>;
export type Quote = typeof quotesTable.$inferSelect;
