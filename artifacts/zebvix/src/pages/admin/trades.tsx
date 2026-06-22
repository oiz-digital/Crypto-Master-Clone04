import { useState } from "react";
import { AdminLayout } from "./layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, RefreshCw, Download, TrendingUp, ArrowUpDown, DollarSign, Activity } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAdminGetTrades } from "@workspace/api-client-react";

function fmtDate(d: string) {
  return new Date(d).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default function AdminTradesPage() {
  const [search, setSearch] = useState("");
  const [sideFilter, setSideFilter] = useState("all");

  const { data: trades, isLoading, refetch } = useAdminGetTrades(
    sideFilter !== "all" ? { side: sideFilter as any } : {}
  );

  const list = trades?.trades ?? [];

  const filtered = list.filter((t) => {
    if (search && !t.symbol.toLowerCase().includes(search.toLowerCase())) return false;
    if (sideFilter !== "all" && t.side !== sideFilter) return false;
    return true;
  });

  const totalVolume = list.reduce((s: number, t) => s + parseFloat(String(t.total ?? 0)), 0);
  const totalFees = list.reduce((s: number, t) => s + parseFloat(String(t.fee ?? 0)), 0);

  return (
    <AdminLayout>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold mb-1">Trades</h1>
            <p className="text-sm text-muted-foreground">All executed trades across the platform matching engine.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-1.5 text-xs h-8" onClick={() => refetch()}>
              <RefreshCw size={12} /> Refresh
            </Button>
            <Button variant="outline" size="sm" className="gap-1.5 text-xs h-8">
              <Download size={12} /> Export
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-3 mb-5">
          {[
            { label: "Total Trades", value: trades?.total ?? 0, icon: ArrowUpDown },
            { label: "Buy Trades", value: list.filter((t) => t.side === "buy").length, icon: TrendingUp, color: "text-emerald-400" },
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
              {isLoading
                ? Array(8).fill(0).map((_, i) => (
                  <TableRow key={i}>{Array(10).fill(0).map((_, j) => <TableCell key={j}><Skeleton className="h-4 rounded" /></TableCell>)}</TableRow>
                ))
                : filtered.length === 0
                ? (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-12 text-muted-foreground text-sm">
                      No trades found.
                    </TableCell>
                  </TableRow>
                )
                : filtered.map((t) => (
                  <TableRow key={t.id} className="text-xs">
                    <TableCell className="font-mono text-[10px] text-muted-foreground">{t.id.slice(0, 8)}…</TableCell>
                    <TableCell className="font-mono font-semibold">{t.symbol}</TableCell>
                    <TableCell>
                      <span className={cn("font-semibold capitalize", t.side === "buy" ? "text-emerald-400" : "text-red-400")}>
                        {t.side}
                      </span>
                    </TableCell>
                    <TableCell className="text-right font-mono">{parseFloat(String(t.price)).toLocaleString()}</TableCell>
                    <TableCell className="text-right font-mono">{parseFloat(String(t.quantity)).toFixed(6)}</TableCell>
                    <TableCell className="text-right font-mono font-medium">${parseFloat(String(t.total ?? 0)).toFixed(2)}</TableCell>
                    <TableCell className="text-right font-mono text-yellow-400">${parseFloat(String(t.fee ?? 0)).toFixed(3)}</TableCell>
                    <TableCell className="font-mono text-[10px] text-muted-foreground">{(t.takerUserId ?? "—").slice(0, 8)}…</TableCell>
                    <TableCell className="font-mono text-[10px] text-muted-foreground">{(t.makerUserId ?? "—").slice(0, 8)}…</TableCell>
                    <TableCell className="text-right text-muted-foreground">{fmtDate(t.createdAt)}</TableCell>
                  </TableRow>
                ))
              }
            </TableBody>
          </Table>
        </div>
      </div>
    </AdminLayout>
  );
}
