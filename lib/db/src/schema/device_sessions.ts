import { pgTable, text, boolean, timestamp, uuid } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const deviceSessionsTable = pgTable("device_sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  sessionToken: text("session_token").notNull().unique(),
  refreshToken: text("refresh_token").unique(),
  deviceName: text("device_name"),
  deviceType: text("device_type"), // "desktop" | "mobile" | "tablet"
  browser: text("browser"),
  os: text("os"),
  ipAddress: text("ip_address"),
  country: text("country"),
  city: text("city"),
  isActive: boolean("is_active").notNull().default(true),
  lastActiveAt: timestamp("last_active_at", { withTimezone: true }).notNull().defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type DeviceSession = typeof deviceSessionsTable.$inferSelect;
export type InsertDeviceSession = typeof deviceSessionsTable.$inferInsert;
