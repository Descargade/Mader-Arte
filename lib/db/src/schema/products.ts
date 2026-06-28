import { pgTable, text, serial, boolean, integer, timestamp, numeric, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const categoriesTable = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  imageUrl: text("image_url"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const productsTable = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  price: numeric("price", { precision: 12, scale: 2 }),
  categoryId: integer("category_id").references(() => categoriesTable.id),
  imageUrl: text("image_url"),
  images: text("images").array().notNull().default([]),
  status: text("status").notNull().default("active"),
  isUnique: boolean("is_unique").notNull().default(false),
  isSold: boolean("is_sold").notNull().default(false),
  featured: boolean("featured").notNull().default(false),
  stock: integer("stock").notNull().default(1),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => [
  index("products_status_idx").on(table.status),
  index("products_category_id_idx").on(table.categoryId),
  index("products_featured_idx").on(table.featured),
]);

export const insertCategorySchema = createInsertSchema(categoriesTable).omit({ id: true });
export type InsertCategory = z.infer<typeof insertCategorySchema>;
export type Category = typeof categoriesTable.$inferSelect;

export const insertProductSchema = createInsertSchema(productsTable).omit({ id: true, createdAt: true });
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof productsTable.$inferSelect;
