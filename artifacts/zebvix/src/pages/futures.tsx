import { useState, useEffect } from "react";
import { Link } from "wouter";
import { AppLayout } from "@/components/layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, TrendingDown, Zap, Shield, Clock, ArrowRight, Activity } from "lucide-react";
import { cn } from "@/lib/utils";

const FUTURES_PAIRS = [
  { symbol: "BTCUSDT", name: "Bitcoin", base: "BTC", funding: "0.0100", leverage: "125x" },
  { symbol: "ETHUSDT", name: "Ethereum", base: "ETH", funding: "0.0100", leverage: "100x" },
  { symbol: "BNBUSDT", name: "BNB", base: "BNB", funding: "0.0100", leverage: "75x" },
  { symbol: "SOLUSDT", name: "Solana", base: "SOL", funding: "0.0100", leverage: "50x" },
  { symbol: "XRPUSDT", name: "XRP", base: "XRP", funding: "0.0100", leverage: "75x" },
  { symbol: "DOGEUSDT", name: "Dogecoin", base: "DOGE", funding: "0.0100", leverage: "50x" },
  { symbol: "ADAUSDT", name: "Cardano", base: "ADA", funding: "0.0100", leverage: "75x" },
  { symbol: "AVAXUSDT", name: "Avalanche", base: "AVAX", funding: "0.0100", leverage: "50x" },
];

interface Ticker24h { lastPrice: string; priceChangePercent: string; volume: string; highPrice: string; openInterest?: string; }

function useFuturesTickers(symbols: string[]) {
  const [data, setData] = useState<Record<string, Ticker24h>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const results = await Promise.all(
          symbols.map(s => fetch(`https://api.binance.com/api/v3/ticker/24hr?symbol=${s}`).then(r => r.json()))
        );
        const map: Record<string, Ticker24h> = {};
        results.forEach((r, i) => { map[symbols[i]] = r; });
        setData(map);
      } catch {}
      finally { setLoading(false); }
    }
    load();
    const t = setInterval(load, 10000);
    return () => clearInterval(t);
  }, []);

  return { data, loading };
}

function fmtPrice(p: string) {
  const n = parseFloat(p);
  if (n >= 1000) return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (n >= 1) return n.toFixed(4);
  return n.toFixed(6);
}

function MiniSparkline({ positive }: { positive: boolean }) {
  const pts = Array.from({ length: 20 }, (_, i) => {
    const noise = (Math.sin(i * 0.7) + Math.sin(i * 1.3)) * 0.3;
    return positive ? 0.4 + (i / 20) * 0.4 + noise * 0.15 : 0.8 - (i / 20) * 0.4 + noise * 0.15;
  });
  const mn = Math.min(...pts), mx = Math.max(...pts);
  const path = pts.map((v, i) => `${i === 0 ? "M" : "L"}${(i / 19) * 80},${30 - ((v - mn) / (mx - mn || 1)) * 28}`).join(" ");
  return (
    <svg width={80} height={32} viewBox="0 0 80 32">
      <path d={path} fill="none" stroke={positive ? "#10b981" : "#ef4444"} strokeWidth={1.5} />
    </svg>
  );
}

export default function FuturesPage() {
  const symbols = FUTURES_PAIRS.map(p => p.symbol);
  const { data, loading } = useFuturesTickers(symbols);
  const [filterTab, setFilterTab] = useState<"all" | "hot" | "gainers">("all");

  const pairs = FUTURES_PAIRS.map(p => ({
    ...p,
    ticker: data[p.symbol],
    change: data[p.symbol] ? parseFloat(data[p.symbol].priceChangePercent) : 0,
  }));

  const filtered = filterTab === "gainers"
    ? [...pairs].sort((a, b) => b.change - a.change)
    : filterTab === "hot"
    ? pairs.slice(0, 4)
    : pairs;

  return (
    <AppLayout>
      <div className="px-4 md:px-6 py-6 max-w-[1400px] mx-auto space-y-8">
        {/* Hero */}
        <div className="relative rounded-2xl overflow-hidden border border-border bg-gradient-to-br from-primary/5 via-background to-background p-8 md:p-12">
          <div className="relative z-10">
            <Badge variant="secondary" className="mb-4 bg-primary/10 text-primary border-primary/20">Perpetual Futures</Badge>
            <h1 className="text-3xl md:text-4xl font-extrabold mb-3 tracking-tight">
              Trade Perpetual<br />Futures Contracts
            </h1>
            <p className="text-muted-foreground max-w-lg mb-6">
              Access up to 125× leverage on major crypto pairs with deep liquidity, tight spreads, and advanced risk management tools.
            </p>
            <div className="flex gap-3">
              <Link href="/trade/BTCUSDT">
                <Button className="gap-2"><Zap size={15} /> Start Trading</Button>
              </Link>
              <Button variant="outline" className="gap-2">
                <Shield size={15} /> Learn More
              </Button>
            </div>
          </div>
          <div className="absolute right-0 top-0 bottom-0 w-1/3 hidden lg:flex items-center justify-center opacity-10">
            <Activity size={200} className="text-primary" />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "24h Volume", value: "$42.7B", sub: "+12.4% vs yesterday" },
            { label: "Open Interest", value: "$18.3B", sub: "Across all pairs" },
            { label: "Funding Rate", value: "0.0100%", sub: "BTC/USDT (8h)" },
            { label: "Max Leverage", value: "125×", sub: "BTC/USDT perp" },
          ].map(({ label, value, sub }) => (
            <div key={label} className="border border-border rounded-xl p-4 bg-card/30">
              <div className="text-xs text-muted-foreground mb-1">{label}</div>
              <div className="text-2xl font-bold font-mono">{value}</div>
              <div className="text-[10px] text-muted-foreground mt-1">{sub}</div>
            </div>
          ))}
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { icon: Zap, title: "Up to 125× Leverage", body: "Amplify your positions with high leverage while keeping risk under control with advanced order types." },
            { icon: Shield, title: "Insurance Fund", body: "A dedicated insurance fund protects traders from auto-deleveraging during extreme market conditions." },
            { icon: Clock, title: "Perpetual Contracts", body: "No expiry dates — hold positions as long as you want. Funding rates balance long/short sentiment." },
          ].map(({ icon: Icon, title, body }) => (
            <div key={title} className="border border-border rounded-xl p-5 bg-card/20">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
                <Icon size={18} className="text-primary" />
              </div>
              <h3 className="font-semibold mb-1.5">{title}</h3>
              <p className="text-sm text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>

        {/* Pairs Table */}
        <div className="border border-border rounded-xl overflow-hidden bg-card/10">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <h2 className="font-semibold">Perpetual Contracts</h2>
            <div className="flex gap-1 bg-muted/30 rounded-md p-1">
              {(["all", "hot", "gainers"] as const).map(t => (
                <button key={t} onClick={() => setFilterTab(t)} className={cn("px-3 py-1 text-xs rounded capitalize font-medium transition-colors", filterTab === t ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/10">
                  <th className="text-left px-5 py-3 text-xs text-muted-foreground font-medium">Contract</th>
                  <th className="text-right px-4 py-3 text-xs text-muted-foreground font-medium">Last Price</th>
                  <th className="text-right px-4 py-3 text-xs text-muted-foreground font-medium">24h Change</th>
                  <th className="text-right px-4 py-3 text-xs text-muted-foreground font-medium hidden md:table-cell">High</th>
                  <th className="text-right px-4 py-3 text-xs text-muted-foreground font-medium hidden md:table-cell">Volume</th>
                  <th className="text-right px-4 py-3 text-xs text-muted-foreground font-medium hidden lg:table-cell">Funding</th>
                  <th className="text-right px-4 py-3 text-xs text-muted-foreground font-medium hidden lg:table-cell">Max Lev.</th>
                  <th className="text-right px-4 py-3 text-xs text-muted-foreground font-medium">Chart</th>
                  <th className="text-right px-5 py-3 text-xs text-muted-foreground font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} className="border-b border-border">
                    {Array.from({ length: 9 }).map((_, j) => <td key={j} className="px-4 py-4"><Skeleton className="h-4 w-full" /></td>)}
                  </tr>
                )) : filtered.map(p => {
                  const positive = p.change >= 0;
                  return (
                    <tr key={p.symbol} className="border-b border-border hover:bg-muted/20 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">{p.base.slice(0, 2)}</div>
                          <div>
                            <div className="font-semibold text-sm">{p.base}/USDT</div>
                            <div className="text-[10px] text-muted-foreground">Perpetual · {p.name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono font-medium">{p.ticker ? fmtPrice(p.ticker.lastPrice) : <Skeleton className="h-4 w-20 ml-auto" />}</td>
                      <td className="px-4 py-3.5 text-right">
                        {p.ticker ? (
                          <span className={cn("font-mono text-sm font-medium flex items-center justify-end gap-1", positive ? "text-emerald-400" : "text-red-400")}>
                            {positive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                            {positive ? "+" : ""}{p.change.toFixed(2)}%
                          </span>
                        ) : <Skeleton className="h-4 w-14 ml-auto" />}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-muted-foreground hidden md:table-cell">{p.ticker ? fmtPrice(p.ticker.highPrice) : "—"}</td>
                      <td className="px-4 py-3.5 text-right font-mono text-muted-foreground hidden md:table-cell">{p.ticker ? `$${parseFloat(p.ticker.volume).toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 1 })}` : "—"}</td>
                      <td className="px-4 py-3.5 text-right hidden lg:table-cell"><Badge variant="secondary" className="text-[10px]">{p.funding}%</Badge></td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs font-bold text-primary hidden lg:table-cell">{p.leverage}</td>
                      <td className="px-4 py-3.5 text-right hidden lg:table-cell"><MiniSparkline positive={positive} /></td>
                      <td className="px-5 py-3.5 text-right">
                        <Link href={`/trade/${p.symbol}`}>
                          <Button size="sm" variant="outline" className="h-7 text-xs gap-1">Trade <ArrowRight size={11} /></Button>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
