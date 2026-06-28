import { pgTable, text, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const settingsTable = pgTable("settings", {
  id: serial("id").primaryKey(),
  phone: text("phone").notNull().default("+54 9 2622 55-1234"),
  whatsapp: text("whatsapp").notNull().default("+5492622551234"),
  instagram: text("instagram").notNull().default("@mader_arte.dc"),
  email: text("email"),
  address: text("address").notNull().default("Valle de Uco, Mendoza"),
  businessHours: text("business_hours").default("Lunes a Viernes 9:00 a 18:00hs"),
  heroTitle: text("hero_title").notNull().default("Diseñamos y creamos espacios que te representan"),
  heroSubtitle: text("hero_subtitle").notNull().default("Muebles a medida con calidad, diseño y funcionalidad. Transformamos tus ideas en proyectos únicos."),
  footerText: text("footer_text"),
  // Payment configuration
  bankName: text("bank_name").default(""),
  bankOwner: text("bank_owner").default(""),
  bankAlias: text("bank_alias").default(""),
  bankCvu: text("bank_cvu").default(""),
  bankCbu: text("bank_cbu").default(""),
  bankObservations: text("bank_observations"),
  cashPaymentText: text("cash_payment_text").default("Coordinamos el pago en efectivo al momento de la entrega o retiro."),
});

export const insertSettingsSchema = createInsertSchema(settingsTable).omit({ id: true });
export type InsertSettings = z.infer<typeof insertSettingsSchema>;
export type Settings = typeof settingsTable.$inferSelect;
