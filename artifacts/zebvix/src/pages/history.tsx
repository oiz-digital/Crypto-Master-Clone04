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
import { ArrowUpDown, Filter, Download, RefreshCw, TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

function fmtDate(d: string) {
  return new Date(d).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

function fmtNum(n: string | number, dp = 4) {
  return parseFloat(String(n)).toFixed(dp);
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

function OrdersTab() {
  const [pairFilter, setPairFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const orders: any[] = [];
  const isLoading = false;

  const filtered = (orders ?? []).filter((o: any) => {
    if (pairFilter !== "all" && !o.symbol?.includes(pairFilter)) return false;
    if (statusFilter !== "all" && o.status !== statusFilter) return false;
    return true;
  });

  return (
    <div className="space-y-3">
      {/* Filters */}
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
        <Select value={pairFilter} onValueChange={setPairFilter}>
          <SelectTrigger className="w-36 h-8 text-xs">
            <SelectValue placeholder="Pair" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All pairs</SelectItem>
            <SelectItem value="BTC">BTC/USDT</SelectItem>
            <SelectItem value="ETH">ETH/USDT</SelectItem>
            <SelectItem value="BNB">BNB/USDT</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-12 rounded" />)}
        </div>
      ) : filtered.length === 0 ? (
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
              {filtered.map((o: any) => (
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

function TradesTab() {
  const txs: any[] = [];
  const isLoading = false;

  const trades = txs.filter((t: any) => t.type === "trade");

  return (
    <div>
      {isLoading ? (
        <div className="space-y-2">
          {Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-12 rounded" />)}
        </div>
      ) : trades.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <TrendingUp size={32} className="mx-auto mb-3 opacity-30" />
          <div className="text-sm">No trade history</div>
          <div className="text-xs mt-1">Completed trades will appear here.</div>
          <Link href="/trade/BTCUSDT">
            <Button variant="outline" size="sm" className="mt-4 gap-1 text-xs">Start trading</Button>
          </Link>
        </div>
      ) : (
        <div className="border border-border rounded-xl overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="text-[11px]">
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="text-right">Balance After</TableHead>
                <TableHead>Note</TableHead>
                <TableHead className="text-right">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {trades.map((t: any) => (
                <TableRow key={t.id} className="text-xs">
                  <TableCell className="capitalize font-medium">{t.type}</TableCell>
                  <TableCell className={cn("text-right font-mono font-semibold", parseFloat(t.amount) >= 0 ? "text-emerald-400" : "text-red-400")}>
                    {parseFloat(t.amount) >= 0 ? "+" : ""}{fmtNum(t.amount)}
                  </TableCell>
                  <TableCell className="text-right font-mono text-muted-foreground">{fmtNum(t.balanceAfter ?? 0)}</TableCell>
                  <TableCell className="text-muted-foreground">{t.note ?? "—"}</TableCell>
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

function TransactionsTab() {
  const txs2: any[] = [];
  const isLoading = false;

  const txList = txs2.filter((t: any) => ["deposit", "withdrawal", "transfer"].includes(t.type));

  return (
    <div>
      {isLoading ? (
        <div className="space-y-2">
          {Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-12 rounded" />)}
        </div>
      ) : txList.length === 0 ? (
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
              {txList.map((t: any) => (
                <TableRow key={t.id} className="text-xs">
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      {t.type === "deposit" || parseFloat(t.amount) > 0
                        ? <TrendingUp size={12} className="text-emerald-400" />
                        : <TrendingDown size={12} className="text-red-400" />}
                      <span className="capitalize">{t.type}</span>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono font-medium">{t.coin ?? "—"}</TableCell>
                  <TableCell className={cn("text-right font-mono font-semibold",
                    parseFloat(t.amount) >= 0 ? "text-emerald-400" : "text-red-400")}>
                    {parseFloat(t.amount) >= 0 ? "+" : ""}{fmtNum(t.amount)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="text-[10px] text-emerald-400 bg-emerald-400/10">Completed</Badge>
                  </TableCell>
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
            <TabsTrigger value="trades" className="text-xs">Trade History</TabsTrigger>
            <TabsTrigger value="transactions" className="text-xs">Transactions</TabsTrigger>
          </TabsList>
          <TabsContent value="orders"><OrdersTab /></TabsContent>
          <TabsContent value="trades"><TradesTab /></TabsContent>
          <TabsContent value="transactions"><TransactionsTab /></TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
