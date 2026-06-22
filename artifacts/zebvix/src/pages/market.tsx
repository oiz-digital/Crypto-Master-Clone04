import { useState } from "react";
import { useGetMarketTickers, useGetTopGainers, useGetTopLosers, useGetTrendingCoins, useGetMarketOverview } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link, useLocation } from "wouter";
import { TrendingUp, TrendingDown, Search, ArrowRight, Activity, BarChart2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MarketTicker } from "@workspace/api-client-react";

type Tab = "all" | "gainers" | "losers" | "trending";

function PriceChange({ value }: { value: string }) {
  const num = parseFloat(value);
  const positive = num >= 0;
  return (
    <span className={cn("font-mono text-xs font-medium flex items-center gap-0.5", positive ? "text-emerald-400" : "text-red-400")}>
      {positive ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
      {positive ? "+" : ""}{num.toFixed(2)}%
    </span>
  );
}

function formatPrice(price: string) {
  const num = parseFloat(price);
  if (num >= 1000) return num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (num >= 1) return num.toFixed(4);
  return num.toFixed(6);
}

function MiniSparkline({ positive }: { positive: boolean }) {
  const pts = Array.from({ length: 15 }, (_, i) => {
    const n = (Math.sin(i * 0.8) + Math.sin(i * 1.5)) * 0.3;
    return positive ? 0.4 + (i / 14) * 0.4 + n * 0.1 : 0.8 - (i / 14) * 0.4 + n * 0.1;
  });
  const mn = Math.min(...pts), mx = Math.max(...pts);
  const path = pts.map((v, i) => `${i === 0 ? "M" : "L"}${(i / 14) * 60},${20 - ((v - mn) / (mx - mn || 1)) * 18}`).join(" ");
  return (
    <svg width={60} height={22} viewBox="0 0 60 22">
      <path d={path} fill="none" stroke={positive ? "#10b981" : "#ef4444"} strokeWidth={1.5} />
    </svg>
  );
}

function TickerTable({ tickers, loading }: { tickers?: MarketTicker[]; loading: boolean }) {
  return (
    <table className="w-full text-sm" data-testid="table-tickers">
      <thead>
        <tr className="border-b border-border bg-muted/10">
          <th className="text-left px-4 py-3 text-xs text-muted-foreground font-medium">#</th>
          <th className="text-left px-4 py-3 text-xs text-muted-foreground font-medium">Pair</th>
          <th className="text-right px-4 py-3 text-xs text-muted-foreground font-medium">Price</th>
          <th className="text-right px-4 py-3 text-xs text-muted-foreground font-medium">24h Change</th>
          <th className="text-right px-4 py-3 text-xs text-muted-foreground font-medium hidden md:table-cell">24h High</th>
          <th className="text-right px-4 py-3 text-xs text-muted-foreground font-medium hidden md:table-cell">24h Low</th>
          <th className="text-right px-4 py-3 text-xs text-muted-foreground font-medium hidden lg:table-cell">Volume</th>
          <th className="text-right px-4 py-3 text-xs text-muted-foreground font-medium hidden lg:table-cell">7d</th>
          <th className="text-right px-4 py-3 text-xs text-muted-foreground font-medium">Action</th>
        </tr>
      </thead>
      <tbody>
        {loading
          ? Array.from({ length: 12 }).map((_, i) => (
              <tr key={i} className="border-b border-border">
                <td className="px-4 py-3.5"><Skeleton className="h-3 w-5" /></td>
                <td className="px-4 py-3.5"><Skeleton className="h-3 w-24" /></td>
                <td className="px-4 py-3.5 text-right"><Skeleton className="h-3 w-20 ml-auto" /></td>
                <td className="px-4 py-3.5 text-right"><Skeleton className="h-3 w-14 ml-auto" /></td>
                <td className="px-4 py-3.5 text-right hidden md:table-cell"><Skeleton className="h-3 w-16 ml-auto" /></td>
                <td className="px-4 py-3.5 text-right hidden md:table-cell"><Skeleton className="h-3 w-16 ml-auto" /></td>
                <td className="px-4 py-3.5 text-right hidden lg:table-cell"><Skeleton className="h-3 w-16 ml-auto" /></td>
                <td className="px-4 py-3.5 text-right hidden lg:table-cell"><Skeleton className="h-8 w-16 ml-auto" /></td>
                <td className="px-4 py-3.5 text-right"><Skeleton className="h-7 w-16 ml-auto" /></td>
              </tr>
            ))
          : tickers?.map((ticker, idx) => {
              const num = parseFloat(ticker.priceChangePercent);
              const positive = num >= 0;
              return (
                <tr key={ticker.symbol} className="border-b border-border hover:bg-muted/20 transition-colors group">
                  <td className="px-4 py-3.5 text-muted-foreground text-xs">{idx + 1}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0", positive ? "bg-emerald-400/10 text-emerald-400" : "bg-red-400/10 text-red-400")}>
                        {ticker.baseAsset?.slice(0, 2)}
                      </div>
                      <div>
                        <span className="font-semibold text-sm group-hover:text-primary transition-colors">{ticker.baseAsset}</span>
                        <span className="text-xs text-muted-foreground">/{ticker.quoteAsset}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono font-medium">{formatPrice(ticker.lastPrice)}</td>
                  <td className="px-4 py-3.5 text-right"><PriceChange value={ticker.priceChangePercent} /></td>
                  <td className="px-4 py-3.5 text-right font-mono text-muted-foreground text-xs hidden md:table-cell">{formatPrice(ticker.highPrice)}</td>
                  <td className="px-4 py-3.5 text-right font-mono text-muted-foreground text-xs hidden md:table-cell">{formatPrice(ticker.lowPrice)}</td>
                  <td className="px-4 py-3.5 text-right font-mono text-muted-foreground text-xs hidden lg:table-cell">
                    {parseFloat(ticker.volume).toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 1 })}
                  </td>
                  <td className="px-4 py-3.5 text-right hidden lg:table-cell">
                    <div className="flex justify-end"><MiniSparkline positive={positive} /></div>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <Link href={`/trade/${ticker.symbol}`}>
                      <Button size="sm" variant="outline" className="h-7 text-xs gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        Trade <ArrowRight size={11} />
                      </Button>
                    </Link>
                  </td>
                </tr>
              );
            })}
      </tbody>
    </table>
  );
}

export default function MarketPage() {
  const [tab, setTab] = useState<Tab>("all");
  const [search, setSearch] = useState("");

  const { data: allTickers, isLoading: allLoading } = useGetMarketTickers({ limit: 100 });
  const { data: gainers, isLoading: gainersLoading } = useGetTopGainers({ limit: 30 });
  const { data: losers, isLoading: losersLoading } = useGetTopLosers({ limit: 30 });
  const { data: trending, isLoading: trendingLoading } = useGetTrendingCoins();
  const { data: overview } = useGetMarketOverview();

  const filter = (tickers?: MarketTicker[]) =>
    search ? tickers?.filter((t) => t.symbol.includes(search.toUpperCase()) || t.baseAsset?.toLowerCase().includes(search.toLowerCase())) : tickers;

  const tabData: Record<Tab, { tickers?: MarketTicker[]; loading: boolean }> = {
    all: { tickers: filter(allTickers), loading: allLoading },
    gainers: { tickers: filter(gainers), loading: gainersLoading },
    losers: { tickers: filter(losers), loading: losersLoading },
    trending: { tickers: filter(trending), loading: trendingLoading },
  };

  return (
    <AppLayout>
      <div className="px-4 md:px-6 py-6 max-w-[1400px] mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold flex items-center gap-2">
              <BarChart2 size={20} className="text-primary" /> Markets
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">Live prices across {overview?.totalMarkets ?? "--"} trading pairs</p>
          </div>
        </div>

        {/* Overview stats */}
        {overview && (
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Total Markets", value: overview.totalMarkets?.toString() ?? "--" },
              { label: "24h Volume", value: "$" + parseFloat(overview.totalVolume24h).toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 1 }) },
              { label: "BTC Dominance", value: parseFloat(overview.btcDominance).toFixed(1) + "%" },
            ].map(({ label, value }) => (
              <div key={label} className="border border-border rounded-xl px-4 py-3 bg-card/10">
                <div className="text-xs text-muted-foreground">{label}</div>
                <div className="text-lg font-bold font-mono">{value}</div>
              </div>
            ))}
          </div>
        )}

        {/* Table */}
        <div className="border border-border rounded-xl overflow-hidden bg-card/10">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 px-4 py-3 border-b border-border">
            <div className="flex gap-1 bg-muted/30 rounded-md p-1">
              {(["all", "gainers", "losers", "trending"] as Tab[]).map((t) => (
                <button key={t} onClick={() => setTab(t)} className={cn("px-3 py-1 text-xs rounded capitalize font-medium transition-colors", tab === t ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
                  {t === "gainers" ? "🔥 " + t : t === "losers" ? "📉 " + t : t === "trending" ? "⚡ " + t : t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
            <div className="relative sm:ml-auto">
              <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="pl-8 h-8 text-xs w-full sm:w-48"
                placeholder="Search pair…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <TickerTable tickers={tabData[tab].tickers} loading={tabData[tab].loading} />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
