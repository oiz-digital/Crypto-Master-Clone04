import { pgTable, text, boolean, timestamp, uuid, numeric, integer } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const ledgerTable = pgTable("ledger", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  coin: text("coin").notNull(),
  type: text("type").notNull(), // "trade_buy" | "trade_sell" | "deposit" | "withdrawal" | "fee" | "transfer_in" | "transfer_out" | "referral_reward" | "adjustment"
  amount: numeric("amount", { precision: 20, scale: 8 }).notNull(),
  balanceBefore: numeric("balance_before", { precision: 20, scale: 8 }).notNull(),
  balanceAfter: numeric("balance_after", { precision: 20, scale: 8 }).notNull(),
  referenceId: uuid("reference_id"), // orderId, tradeId, etc.
  referenceType: text("reference_type"), // "order" | "trade" | "deposit" | "withdrawal"
  note: text("note"),
  fee: numeric("fee", { precision: 20, scale: 8 }).default("0"),
  feeCoin: text("fee_coin"),
  status: text("status").notNull().default("completed"), // "pending" | "completed" | "failed" | "reversed"
  txHash: text("tx_hash"), // blockchain tx hash for on-chain transactions
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Ledger = typeof ledgerTable.$inferSelect;
export type InsertLedger = typeof ledgerTable.$inferInsert;
