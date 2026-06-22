import { pgTable, text, boolean, timestamp, uuid, numeric } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const referralsTable = pgTable("referrals", {
  id: uuid("id").primaryKey().defaultRandom(),
  referrerId: uuid("referrer_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  referredId: uuid("referred_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  referralCode: text("referral_code").notNull(),
  status: text("status").notNull().default("pending"), // "pending" | "active" | "rewarded" | "expired"
  rewardAmount: numeric("reward_amount", { precision: 20, scale: 8 }).default("0"),
  rewardCoin: text("reward_coin").default("USDT"),
  rewardPaid: boolean("reward_paid").notNull().default(false),
  rewardPaidAt: timestamp("reward_paid_at", { withTimezone: true }),
  firstTradeAt: timestamp("first_trade_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export type Referral = typeof referralsTable.$inferSelect;
export type InsertReferral = typeof referralsTable.$inferInsert;
