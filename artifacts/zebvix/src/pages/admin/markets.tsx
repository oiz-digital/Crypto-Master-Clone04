import { useState } from "react";
import { AdminLayout } from "./layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetMarketTickers } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Search, Plus, Coins, TrendingUp, TrendingDown, RefreshCw, Filter } from "lucide-react";
import { cn } from "@/lib/utils";

function fmtPrice(p: string) {
  const n = parseFloat(p);
  if (n >= 1000) return n.toLocaleString("en-US", { maximumFractionDigits: 2 });
  if (n >= 1) return n.toFixed(4);
  return n.toFixed(6);
}

export default function AdminMarketsPage() {
  const { data: tickers, isLoading, refetch } = useGetMarketTickers({ limit: 100 });
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [quoteFilter, setQuoteFilter] = useState("all");
  const [enabledMap, setEnabledMap] = useState<Record<string, boolean>>({});

  const filtered = (tickers ?? []).filter((t: any) => {
    const sym = t.symbol as string;
    if (search && !sym.toLowerCase().includes(search.toLowerCase())) return false;
    if (quoteFilter === "usdt" && !sym.endsWith("USDT")) return false;
    return true;
  });

  function togglePair(symbol: string) {
    setEnabledMap(m => ({ ...m, [symbol]: !(m[symbol] ?? true) }));
    toast({ title: "Pair updated", description: `${symbol} trading has been toggled.` });
  }

  return (
    <AdminLayout>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold mb-1">Markets</h1>
            <p className="text-sm text-muted-foreground">
              Manage trading pairs and coin listings. {tickers?.length ?? 0} pairs active.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-1.5 text-xs h-8" onClick={() => refetch()}>
              <RefreshCw size={12} /> Refresh
            </Button>
            <Button size="sm" className="gap-1.5 text-xs h-8">
              <Plus size={12} /> Add Coin
            </Button>
          </div>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-4 gap-3 mb-5">
          {[
            { label: "Total Pairs", value: tickers?.length ?? 0, icon: Coins },
            { label: "Active Pairs", value: tickers?.length ?? 0, icon: TrendingUp, color: "text-emerald-400" },
            { label: "Suspended", value: 0, icon: TrendingDown, color: "text-red-400" },
            { label: "Pending", value: 0, icon: Filter },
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
            <Input
              placeholder="Search pair..."
              className="pl-8 h-8 text-xs"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <Select value={quoteFilter} onValueChange={setQuoteFilter}>
            <SelectTrigger className="w-32 h-8 text-xs">
              <SelectValue placeholder="Quote" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All quotes</SelectItem>
              <SelectItem value="usdt">USDT only</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <div className="border border-border rounded-xl overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="text-[11px] bg-muted/30">
                <TableHead>Symbol</TableHead>
                <TableHead>Base / Quote</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="text-right">24h Change</TableHead>
                <TableHead className="text-right">24h Volume</TableHead>
                <TableHead className="text-right">High</TableHead>
                <TableHead className="text-right">Low</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-center">Enabled</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading
                ? Array(10).fill(0).map((_, i) => (
                  <TableRow key={i}>
                    {Array(9).fill(0).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-5 rounded" /></TableCell>
                    ))}
                  </TableRow>
                ))
                : filtered.slice(0, 50).map((t: any) => {
                  const sym = t.symbol as string;
                  const base = sym.endsWith("USDT") ? sym.slice(0, -4) : sym.slice(0, -3);
                  const quote = sym.endsWith("USDT") ? "USDT" : sym.slice(-3);
                  const change = parseFloat(t.change24h);
                  const enabled = enabledMap[sym] ?? true;

                  return (
                    <TableRow key={sym} className="text-xs">
                      <TableCell className="font-mono font-semibold">{sym}</TableCell>
                      <TableCell>
                        <span className="text-foreground">{base}</span>
                        <span className="text-muted-foreground">/{quote}</span>
                      </TableCell>
                      <TableCell className="text-right font-mono">${fmtPrice(t.price)}</TableCell>
                      <TableCell className={cn("text-right font-mono font-medium", change >= 0 ? "text-emerald-400" : "text-red-400")}>
                        {change >= 0 ? "+" : ""}{change.toFixed(2)}%
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground font-mono">
                        {(parseFloat(t.volume) / 1_000_000).toFixed(2)}M
                      </TableCell>
                      <TableCell className="text-right font-mono text-muted-foreground">${fmtPrice(t.high24h ?? t.price)}</TableCell>
                      <TableCell className="text-right font-mono text-muted-foreground">${fmtPrice(t.low24h ?? t.price)}</TableCell>
                      <TableCell className="text-center">
                        <Badge variant="secondary" className={cn("text-[10px]", enabled ? "text-emerald-400 bg-emerald-400/10" : "text-muted-foreground bg-muted/30")}>
                          {enabled ? "Active" : "Suspended"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Switch checked={enabled} onCheckedChange={() => togglePair(sym)} className="scale-75" />
                      </TableCell>
                    </TableRow>
                  );
                })
              }
            </TableBody>
          </Table>
          {!isLoading && filtered.length === 0 && (
            <div className="text-center py-10 text-muted-foreground text-sm">No pairs found matching your filters.</div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
