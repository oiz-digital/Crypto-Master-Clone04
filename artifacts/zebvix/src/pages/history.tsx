import { useState } from "react";
import { AppLayout } from "@/components/layout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { ArrowUpDown, Download, TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useGetOrders, useGetWalletTransactions } from "@workspace/api-client-react";

function fmtDate(d: string) {
  return new Date(d).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

function fmtNum(n: string | number | null | undefined, dp = 4) {
  return parseFloat(String(n ?? 0)).toFixed(dp);
}

function OrderStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    open: "text-blue-400 bg-blue-400/10 border-blue-400/20",
    filled: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
    partially_filled: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
    cancelled: "text-muted-foreground bg-muted/30",
  };
  return (
    <Badge variant="secondary" className={cn("text-[10px] capitalize", styles[status] ?? "")}>
      {status.replace("_", " ")}
    </Badge>
  );
}

function TxStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    completed: "text-emerald-400 bg-emerald-400/10",
    pending: "text-yellow-400 bg-yellow-400/10",
    failed: "text-red-400 bg-red-400/10",
  };
  return (
    <Badge variant="secondary" className={cn("text-[10px] capitalize", styles[status] ?? "")}>
      {status}
    </Badge>
  );
}

function OrdersTab() {
  const [statusFilter, setStatusFilter] = useState("all");
  const { data: orders, isLoading } = useGetOrders(
    statusFilter !== "all" ? { status: statusFilter as any } : {}
  );

  const list = orders ?? [];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-36 h-8 text-xs">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="filled">Filled</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-12 rounded" />)}
        </div>
      ) : list.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <ArrowUpDown size={32} className="mx-auto mb-3 opacity-30" />
          <div className="text-sm">No orders found</div>
          <div className="text-xs mt-1">Your trading history will appear here.</div>
          <Link href="/trade/BTCUSDT">
            <Button variant="outline" size="sm" className="mt-4 gap-1 text-xs">
              Start trading
            </Button>
          </Link>
        </div>
      ) : (
        <div className="border border-border rounded-xl overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="text-[11px]">
                <TableHead>Pair</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Side</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="text-right">Filled</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {list.map((o) => (
                <TableRow key={o.id} className="text-xs">
                  <TableCell className="font-mono font-medium">{o.symbol}</TableCell>
                  <TableCell className="capitalize">{o.type}</TableCell>
                  <TableCell>
                    <span className={cn("font-semibold capitalize", o.side === "buy" ? "text-emerald-400" : "text-red-400")}>
                      {o.side}
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-mono">{fmtNum(o.price)}</TableCell>
                  <TableCell className="text-right font-mono">{fmtNum(o.quantity)}</TableCell>
                  <TableCell className="text-right font-mono text-muted-foreground">{fmtNum(o.filledQuantity ?? 0)}</TableCell>
                  <TableCell><OrderStatusBadge status={o.status} /></TableCell>
                  <TableCell className="text-right text-muted-foreground">{fmtDate(o.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

function TransactionsTab() {
  const { data: txs, isLoading } = useGetWalletTransactions({ limit: 100 });
  const list = txs ?? [];

  return (
    <div>
      {isLoading ? (
        <div className="space-y-2">
          {Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-12 rounded" />)}
        </div>
      ) : list.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <ArrowUpDown size={32} className="mx-auto mb-3 opacity-30" />
          <div className="text-sm">No transaction history</div>
          <div className="text-xs mt-1">Deposits, withdrawals and transfers appear here.</div>
        </div>
      ) : (
        <div className="border border-border rounded-xl overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="text-[11px]">
                <TableHead>Type</TableHead>
                <TableHead>Coin</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {list.map((t) => (
                <TableRow key={t.id} className="text-xs">
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      {t.type === "deposit" || parseFloat(String(t.amount)) > 0
                        ? <TrendingUp size={12} className="text-emerald-400" />
                        : <TrendingDown size={12} className="text-red-400" />}
                      <span className="capitalize">{t.type}</span>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono font-medium">{t.symbol ?? "—"}</TableCell>
                  <TableCell className={cn("text-right font-mono font-semibold",
                    parseFloat(String(t.amount)) >= 0 ? "text-emerald-400" : "text-red-400")}>
                    {parseFloat(String(t.amount)) >= 0 ? "+" : ""}{fmtNum(t.amount)}
                  </TableCell>
                  <TableCell><TxStatusBadge status={t.status} /></TableCell>
                  <TableCell className="text-right text-muted-foreground">{fmtDate(t.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

export default function HistoryPage() {
  return (
    <AppLayout>
      <div className="px-4 md:px-6 py-6 max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold mb-1">History</h1>
            <p className="text-sm text-muted-foreground">Full record of your orders, trades and transactions.</p>
          </div>
          <Button variant="outline" size="sm" className="gap-1.5 text-xs h-8">
            <Download size={12} /> Export CSV
          </Button>
        </div>

        <Tabs defaultValue="orders">
          <TabsList className="mb-4">
            <TabsTrigger value="orders" className="text-xs">Order History</TabsTrigger>
            <TabsTrigger value="transactions" className="text-xs">Transactions</TabsTrigger>
          </TabsList>
          <TabsContent value="orders"><OrdersTab /></TabsContent>
          <TabsContent value="transactions"><TransactionsTab /></TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
