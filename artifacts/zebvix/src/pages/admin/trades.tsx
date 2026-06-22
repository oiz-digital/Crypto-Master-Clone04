import { useState } from "react";
import { AdminLayout } from "./layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, RefreshCw, Download, TrendingUp, ArrowUpDown, DollarSign, Activity } from "lucide-react";
import { cn } from "@/lib/utils";

const MOCK_TRADES = [
  { id: "t1", symbol: "BTCUSDT", price: "67432.10", quantity: "0.021400", side: "buy", takerUserId: "usr001", makerUserId: "usr002", total: "1443.05", fee: "1.443", createdAt: new Date(Date.now() - 120000).toISOString() },
  { id: "t2", symbol: "ETHUSDT", price: "3521.50", quantity: "0.155000", side: "sell", takerUserId: "usr003", makerUserId: "usr001", total: "545.83", fee: "0.545", createdAt: new Date(Date.now() - 300000).toISOString() },
  { id: "t3", symbol: "BNBUSDT", price: "612.30", quantity: "2.500000", side: "buy", takerUserId: "usr004", makerUserId: "usr005", total: "1530.75", fee: "1.530", createdAt: new Date(Date.now() - 600000).toISOString() },
  { id: "t4", symbol: "SOLUSDT", price: "178.45", quantity: "5.000000", side: "sell", takerUserId: "usr002", makerUserId: "usr006", total: "892.25", fee: "0.892", createdAt: new Date(Date.now() - 900000).toISOString() },
  { id: "t5", symbol: "BTCUSDT", price: "67398.20", quantity: "0.010000", side: "buy", takerUserId: "usr007", makerUserId: "usr003", total: "673.98", fee: "0.673", createdAt: new Date(Date.now() - 1200000).toISOString() },
];

function fmtDate(d: string) {
  return new Date(d).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default function AdminTradesPage() {
  const [search, setSearch] = useState("");
  const [sideFilter, setSideFilter] = useState("all");

  const filtered = MOCK_TRADES.filter(t => {
    if (search && !t.symbol.toLowerCase().includes(search.toLowerCase())) return false;
    if (sideFilter !== "all" && t.side !== sideFilter) return false;
    return true;
  });

  const totalVolume = MOCK_TRADES.reduce((s, t) => s + parseFloat(t.total), 0);
  const totalFees = MOCK_TRADES.reduce((s, t) => s + parseFloat(t.fee), 0);

  return (
    <AdminLayout>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold mb-1">Trades</h1>
            <p className="text-sm text-muted-foreground">All executed trades across the platform matching engine.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-1.5 text-xs h-8">
              <RefreshCw size={12} /> Refresh
            </Button>
            <Button variant="outline" size="sm" className="gap-1.5 text-xs h-8">
              <Download size={12} /> Export
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-3 mb-5">
          {[
            { label: "Total Trades", value: MOCK_TRADES.length, icon: ArrowUpDown },
            { label: "Buy Trades", value: MOCK_TRADES.filter(t => t.side === "buy").length, icon: TrendingUp, color: "text-emerald-400" },
            { label: "24h Volume", value: `$${totalVolume.toLocaleString("en-US", { maximumFractionDigits: 0 })}`, icon: Activity, color: "text-primary" },
            { label: "Total Fees", value: `$${totalFees.toFixed(2)}`, icon: DollarSign, color: "text-yellow-400" },
          ].map((item) => (
            <div key={item.label} className="p-4 rounded-xl border border-border bg-card/50 flex items-center gap-3">
              <item.icon size={16} className={item.color ?? "text-primary"} />
              <div>
                <div className="text-lg font-bold">{item.value}</div>
                <div className="text-xs text-muted-foreground">{item.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-4">
          <div className="relative flex-1 max-w-xs">
            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search symbol..." className="pl-8 h-8 text-xs" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Select value={sideFilter} onValueChange={setSideFilter}>
            <SelectTrigger className="w-28 h-8 text-xs"><SelectValue placeholder="Side" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All sides</SelectItem>
              <SelectItem value="buy">Buy only</SelectItem>
              <SelectItem value="sell">Sell only</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <div className="border border-border rounded-xl overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="text-[11px] bg-muted/30">
                <TableHead>Trade ID</TableHead>
                <TableHead>Symbol</TableHead>
                <TableHead>Side</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="text-right">Quantity</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="text-right">Fee</TableHead>
                <TableHead>Taker</TableHead>
                <TableHead>Maker</TableHead>
                <TableHead className="text-right">Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((t) => (
                <TableRow key={t.id} className="text-xs">
                  <TableCell className="font-mono text-[10px] text-muted-foreground">{t.id}</TableCell>
                  <TableCell className="font-mono font-semibold">{t.symbol}</TableCell>
                  <TableCell>
                    <span className={cn("font-semibold capitalize", t.side === "buy" ? "text-emerald-400" : "text-red-400")}>
                      {t.side}
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-mono">{parseFloat(t.price).toLocaleString()}</TableCell>
                  <TableCell className="text-right font-mono">{t.quantity}</TableCell>
                  <TableCell className="text-right font-mono font-medium">${parseFloat(t.total).toFixed(2)}</TableCell>
                  <TableCell className="text-right font-mono text-yellow-400">${t.fee}</TableCell>
                  <TableCell className="font-mono text-[10px] text-muted-foreground">{t.takerUserId}</TableCell>
                  <TableCell className="font-mono text-[10px] text-muted-foreground">{t.makerUserId}</TableCell>
                  <TableCell className="text-right text-muted-foreground">{fmtDate(t.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </AdminLayout>
  );
}
