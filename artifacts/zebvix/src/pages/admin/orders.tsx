import { useState } from "react";
import { AdminLayout } from "./layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, RefreshCw, Download, ArrowUpDown, TrendingUp, TrendingDown, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

function fmtDate(d: string) {
  return new Date(d).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    open: "text-blue-400 bg-blue-400/10 border-blue-400/20",
    filled: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
    partially_filled: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
    cancelled: "text-muted-foreground bg-muted/30",
    rejected: "text-red-400 bg-red-400/10 border-red-400/20",
  };
  return (
    <Badge variant="secondary" className={cn("text-[10px] capitalize", styles[status] ?? "text-muted-foreground")}>
      {status.replace("_", " ")}
    </Badge>
  );
}

export default function AdminOrdersPage() {
  const orders: any[] = [];
  const isLoading = false;
  function refetch() {}
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sideFilter, setSideFilter] = useState("all");

  const filtered = (orders ?? []).filter((o: any) => {
    if (search && !o.symbol?.toLowerCase().includes(search.toLowerCase()) && !o.userId?.toLowerCase().includes(search.toLowerCase())) return false;
    if (statusFilter !== "all" && o.status !== statusFilter) return false;
    if (sideFilter !== "all" && o.side !== sideFilter) return false;
    return true;
  });

  const stats = {
    total: orders?.length ?? 0,
    open: (orders ?? []).filter((o: any) => o.status === "open").length,
    filled: (orders ?? []).filter((o: any) => o.status === "filled").length,
    cancelled: (orders ?? []).filter((o: any) => o.status === "cancelled").length,
  };

  return (
    <AdminLayout>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold mb-1">Orders</h1>
            <p className="text-sm text-muted-foreground">Monitor all platform orders across all users.</p>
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

        {/* Stats */}
        <div className="grid grid-cols-4 gap-3 mb-5">
          {[
            { label: "Total Orders", value: stats.total, icon: ArrowUpDown },
            { label: "Open", value: stats.open, icon: Clock, color: "text-blue-400" },
            { label: "Filled", value: stats.filled, icon: TrendingUp, color: "text-emerald-400" },
            { label: "Cancelled", value: stats.cancelled, icon: TrendingDown, color: "text-muted-foreground" },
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
            <Input placeholder="Search symbol or user..." className="pl-8 h-8 text-xs" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-32 h-8 text-xs"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="open">Open</SelectItem>
              <SelectItem value="filled">Filled</SelectItem>
              <SelectItem value="partially_filled">Partial</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sideFilter} onValueChange={setSideFilter}>
            <SelectTrigger className="w-24 h-8 text-xs"><SelectValue placeholder="Side" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Both sides</SelectItem>
              <SelectItem value="buy">Buy</SelectItem>
              <SelectItem value="sell">Sell</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <div className="border border-border rounded-xl overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="text-[11px] bg-muted/30">
                <TableHead>Order ID</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Symbol</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Side</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="text-right">Quantity</TableHead>
                <TableHead className="text-right">Filled</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Date</TableHead>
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
                      No orders found matching your filters.
                    </TableCell>
                  </TableRow>
                )
                : filtered.map((o: any) => (
                  <TableRow key={o.id} className="text-xs">
                    <TableCell className="font-mono text-[10px] text-muted-foreground">{o.id.slice(0, 8)}…</TableCell>
                    <TableCell className="font-mono text-[10px] text-muted-foreground">{(o.userId ?? "—").slice(0, 8)}…</TableCell>
                    <TableCell className="font-mono font-semibold">{o.symbol}</TableCell>
                    <TableCell className="capitalize">{o.type}</TableCell>
                    <TableCell>
                      <span className={cn("font-semibold capitalize", o.side === "buy" ? "text-emerald-400" : "text-red-400")}>
                        {o.side}
                      </span>
                    </TableCell>
                    <TableCell className="text-right font-mono">{parseFloat(o.price).toFixed(4)}</TableCell>
                    <TableCell className="text-right font-mono">{parseFloat(o.quantity).toFixed(6)}</TableCell>
                    <TableCell className="text-right font-mono text-muted-foreground">{parseFloat(o.filledQuantity ?? 0).toFixed(6)}</TableCell>
                    <TableCell><StatusBadge status={o.status} /></TableCell>
                    <TableCell className="text-right text-muted-foreground">{fmtDate(o.createdAt)}</TableCell>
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
