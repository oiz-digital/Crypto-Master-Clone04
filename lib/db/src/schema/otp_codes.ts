import { pgTable, text, boolean, timestamp, uuid } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const otpCodesTable = pgTable("otp_codes", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  code: text("code").notNull(),
  type: text("type").notNull(), // "email_verify" | "login" | "withdraw" | "password_reset" | "sms"
  channel: text("channel").notNull().default("email"), // "email" | "sms"
  used: boolean("used").notNull().default(false),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type OtpCode = typeof otpCodesTable.$inferSelect;
export type InsertOtpCode = typeof otpCodesTable.$inferInsert;
