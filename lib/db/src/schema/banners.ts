import { pgTable, text, boolean, timestamp, uuid } from "drizzle-orm/pg-core";

export const bannersTable = pgTable("banners", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  subtitle: text("subtitle"),
  imageUrl: text("image_url"),
  linkUrl: text("link_url"),
  linkText: text("link_text"),
  type: text("type").notNull().default("hero"), // "hero" | "popup" | "banner" | "sidebar"
  position: text("position").notNull().default("home"), // "home" | "trade" | "market" | "all"
  active: boolean("active").notNull().default(false),
  priority: text("priority").notNull().default("normal"), // "low" | "normal" | "high"
  startsAt: timestamp("starts_at", { withTimezone: true }),
  endsAt: timestamp("ends_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export type Banner = typeof bannersTable.$inferSelect;
export type InsertBanner = typeof bannersTable.$inferInsert;
