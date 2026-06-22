import { AdminLayout } from "./layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useState } from "react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { DollarSign, TrendingUp, ArrowDownCircle, ArrowUpCircle, Wallet, Download, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

function genDays(n: number, base: number, noise: number) {
  return Array.from({ length: n }, (_, i) => ({
    date: new Date(Date.now() - (n - i) * 86400000).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    fees: Math.max(0, Math.round(base + (Math.random() - 0.5) * noise)),
    deposits: Math.max(0, Math.round(base * 5 + (Math.random() - 0.5) * noise * 3)),
    withdrawals: Math.max(0, Math.round(base * 3 + (Math.random() - 0.5) * noise * 2)),
  }));
}

const FINANCE_DATA = genDays(30, 400, 300);

const TOP_ASSETS = [
  { coin: "USDT", balance: "1,234,567.00", users: 847, locked: "45,230.00" },
  { coin: "BTC", balance: "18.4523", users: 523, locked: "0.8820" },
  { coin: "ETH", balance: "124.3210", users: 412, locked: "5.2100" },
  { coin: "BNB", balance: "892.1000", users: 298, locked: "22.5000" },
  { coin: "SOL", balance: "3,421.0000", users: 245, locked: "112.0000" },
];

const RECENT_TRANSACTIONS = [
  { type: "fee", user: "usr***001", amount: "+$12.50", coin: "USDT", time: "2 min ago" },
  { type: "withdrawal", user: "usr***042", amount: "-$500.00", coin: "USDT", time: "15 min ago" },
  { type: "deposit", user: "usr***113", amount: "+$1,000.00", coin: "USDT", time: "32 min ago" },
  { type: "fee", user: "usr***007", amount: "+$8.20", coin: "USDT", time: "1 hour ago" },
  { type: "withdrawal", user: "usr***088", amount: "-$200.00", coin: "BTC", time: "2 hours ago" },
];

function StatCard({ icon: Icon, label, value, sub, color }: { icon: any; label: string; value: string; sub?: string; color?: string }) {
  return (
    <div className="p-5 rounded-xl border border-border bg-card/50">
      <div className="flex items-center gap-3 mb-3">
        <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center", color ?? "bg-primary/10")}>
          <Icon size={16} className="text-primary" />
        </div>
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      <div className="text-2xl font-bold">{value}</div>
      {sub && <div className="text-xs text-muted-foreground mt-1">{sub}</div>}
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-lg px-3 py-2 text-xs shadow-xl">
      <div className="text-muted-foreground mb-1">{label}</div>
      {payload.map((p: any) => (
        <div key={p.name} style={{ color: p.color }} className="font-medium capitalize">
          {p.name}: ${p.value.toLocaleString()}
        </div>
      ))}
    </div>
  );
};

export default function AdminFinancePage() {
  const [period, setPeriod] = useState("30d");

  return (
    <AdminLayout>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold mb-1">Finance</h1>
            <p className="text-sm text-muted-foreground">Platform revenue, user balances, and financial overview.</p>
          </div>
          <div className="flex gap-2">
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="w-28 h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">7 days</SelectItem>
                <SelectItem value="30d">30 days</SelectItem>
                <SelectItem value="90d">90 days</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" className="gap-1.5 text-xs h-8">
              <Download size={12} /> Report
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <StatCard icon={DollarSign} label="Total User Balances" value="$1.24M" sub="Across all assets" />
          <StatCard icon={TrendingUp} label="Fees Collected (30d)" value="$11,520" sub="+15.3% vs last month" />
          <StatCard icon={ArrowDownCircle} label="Total Deposits (30d)" value="$487K" sub="1,234 transactions" />
          <StatCard icon={ArrowUpCircle} label="Total Withdrawals (30d)" value="$312K" sub="892 transactions" />
        </div>

        {/* Revenue chart */}
        <div className="p-5 rounded-xl border border-border bg-card/50 mb-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-sm font-semibold">Revenue Overview</div>
              <div className="text-xs text-muted-foreground">Fees, deposits, and withdrawals over time</div>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-400" />Fees</div>
              <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-blue-400" />Deposits</div>
              <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-red-400" />Withdrawals</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={FINANCE_DATA}>
              <defs>
                {[["fees", "#10b981"], ["deposits", "#3b82f6"], ["withdrawals", "#ef4444"]].map(([k, c]) => (
                  <linearGradient key={k} id={`grad-${k}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={c} stopOpacity={0.15} />
                    <stop offset="95%" stopColor={c} stopOpacity={0} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
              <XAxis dataKey="date" tick={{ fontSize: 9, fill: "#666" }} tickLine={false} interval={4} />
              <YAxis tick={{ fontSize: 9, fill: "#666" }} tickLine={false} tickFormatter={v => `$${(v / 1000).toFixed(0)}K`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="fees" name="Fees" stroke="#10b981" strokeWidth={1.5} fill="url(#grad-fees)" />
              <Area type="monotone" dataKey="deposits" name="Deposits" stroke="#3b82f6" strokeWidth={1.5} fill="url(#grad-deposits)" />
              <Area type="monotone" dataKey="withdrawals" name="Withdrawals" stroke="#ef4444" strokeWidth={1.5} fill="url(#grad-withdrawals)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Asset balances */}
          <div className="border border-border rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-border flex items-center gap-2 bg-muted/20">
              <Wallet size={13} className="text-primary" />
              <span className="text-sm font-semibold">User Balances by Asset</span>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="text-[11px]">
                  <TableHead>Asset</TableHead>
                  <TableHead className="text-right">Total Balance</TableHead>
                  <TableHead className="text-right">Users</TableHead>
                  <TableHead className="text-right">In Orders</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {TOP_ASSETS.map((asset) => (
                  <TableRow key={asset.coin} className="text-xs">
                    <TableCell className="font-mono font-semibold">{asset.coin}</TableCell>
                    <TableCell className="text-right font-mono">{asset.balance}</TableCell>
                    <TableCell className="text-right text-muted-foreground">{asset.users}</TableCell>
                    <TableCell className="text-right font-mono text-muted-foreground">{asset.locked}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Recent transactions */}
          <div className="border border-border rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-border flex items-center gap-2 bg-muted/20">
              <RefreshCw size={13} className="text-primary" />
              <span className="text-sm font-semibold">Recent Transactions</span>
            </div>
            <div className="divide-y divide-border">
              {RECENT_TRANSACTIONS.map((tx, i) => (
                <div key={i} className="flex items-center justify-between px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className={cn("w-7 h-7 rounded-full flex items-center justify-center text-xs",
                      tx.type === "fee" ? "bg-emerald-400/10 text-emerald-400" :
                        tx.type === "deposit" ? "bg-blue-400/10 text-blue-400" : "bg-red-400/10 text-red-400")}>
                      {tx.type === "fee" ? "F" : tx.type === "deposit" ? "D" : "W"}
                    </div>
                    <div>
                      <div className="text-xs font-medium capitalize">{tx.type}</div>
                      <div className="text-[10px] text-muted-foreground">{tx.user}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={cn("text-xs font-medium", tx.amount.startsWith("+") ? "text-emerald-400" : "text-red-400")}>
                      {tx.amount} {tx.coin}
                    </div>
                    <div className="text-[10px] text-muted-foreground">{tx.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
