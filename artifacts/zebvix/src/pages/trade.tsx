import { useState, useEffect, useRef, useCallback } from "react";
import { useRoute, Link, useLocation } from "wouter";
import { useGetTicker, useGetMarketTickers, getGetTickerQueryKey } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, ChevronDown, ArrowUpDown } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

/* ── helpers ── */
function fmtPrice(p: string | number, dp = 2) {
  const n = typeof p === "string" ? parseFloat(p) : p;
  if (n >= 1000) return n.toLocaleString("en-US", { minimumFractionDigits: dp, maximumFractionDigits: dp });
  if (n >= 1) return n.toFixed(Math.max(dp, 4));
  return n.toFixed(6);
}

/* ── Kline / Chart ── */
interface Kline { time: number; open: number; high: number; low: number; close: number; volume: number; }
const INTERVALS = ["1m", "5m", "15m", "1h", "4h", "1d", "1w"] as const;

function useBinanceKlines(symbol: string, interval: string) {
  const [klines, setKlines] = useState<Kline[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!symbol) return;
    setLoading(true);
    try {
      const r = await fetch(`https://api.binance.com/api/v3/klines?symbol=${symbol}&interval=${interval}&limit=150`);
      const d: any[][] = await r.json();
      setKlines(d.map(k => ({ time: k[0], open: +k[1], high: +k[2], low: +k[3], close: +k[4], volume: +k[5] })));
    } catch {}
    finally { setLoading(false); }
  }, [symbol, interval]);

  useEffect(() => { load(); const t = setInterval(load, 30000); return () => clearInterval(t); }, [load]);
  return { klines, loading };
}

function CandlestickChart({ klines }: { klines: Kline[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(600);

  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);

  const H = 280, padX = 2, padY = 20;
  const cW = w - padX * 2, cH = H - padY * 2;
  if (!klines.length) return <div ref={ref} style={{ height: H }} className="animate-pulse bg-muted/20 rounded" />;

  const highs = klines.map(k => k.high), lows = klines.map(k => k.low);
  const mx = Math.max(...highs), mn = Math.min(...lows), range = mx - mn || 1;
  const py = (v: number) => padY + cH * (1 - (v - mn) / range);
  const n = klines.length;
  const cw = Math.max(2, Math.floor(cW / n) - 1), gap = cW / n;
  const vols = klines.map(k => k.volume), mvol = Math.max(...vols) || 1;
  const gridPrices = Array.from({ length: 5 }, (_, i) => mn + (range / 4) * i);

  return (
    <div ref={ref} style={{ height: H }}>
      <svg width="100%" height={H} style={{ display: "block" }}>
        {gridPrices.map((p, i) => (
          <g key={i}>
            <line x1={padX} x2={padX + cW} y1={py(p)} y2={py(p)} stroke="#ffffff08" strokeWidth={1} />
            <text x={padX + cW - 2} y={py(p) - 3} fontSize={9} fill="#666" textAnchor="end">{fmtPrice(p)}</text>
          </g>
        ))}
        {klines.map((k, i) => {
          const bull = k.close >= k.open;
          const x = padX + gap * i + (gap - cw) / 2;
          const cx = x + cw / 2;
          const bodyTop = py(Math.max(k.open, k.close));
          const bodyBot = py(Math.min(k.open, k.close));
          const bodyH = Math.max(1, bodyBot - bodyTop);
          const volH = (k.volume / mvol) * 40;
          return (
            <g key={i}>
              <rect x={x} y={bodyTop} width={cw} height={bodyH} fill={bull ? "#10b981" : "#ef4444"} rx={0.5} />
              <line x1={cx} x2={cx} y1={py(k.high)} y2={bodyTop} stroke={bull ? "#10b981" : "#ef4444"} strokeWidth={1} />
              <line x1={cx} x2={cx} y1={bodyBot} y2={py(k.low)} stroke={bull ? "#10b981" : "#ef4444"} strokeWidth={1} />
              <rect x={x} y={H - volH - 2} width={cw} height={volH} fill={bull ? "#10b98130" : "#ef444430"} />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ── Order Book ── */
interface BookEntry { price: string; qty: string; }
interface Book { bids: BookEntry[]; asks: BookEntry[]; }

function useOrderBook(symbol: string) {
  const [book, setBook] = useState<Book>({ bids: [], asks: [] });

  useEffect(() => {
    let alive = true;
    async function load() {
      try {
        const r = await fetch(`https://api.binance.com/api/v3/depth?symbol=${symbol}&limit=20`);
        const d = await r.json();
        if (alive) setBook({ bids: d.bids.map(([p, q]: string[]) => ({ price: p, qty: q })), asks: d.asks.map(([p, q]: string[]) => ({ price: p, qty: q })) });
      } catch {}
    }
    load();
    const t = setInterval(load, 2000);
    return () => { alive = false; clearInterval(t); };
  }, [symbol]);

  return book;
}

function OrderBook({ symbol, currentPrice }: { symbol: string; currentPrice: string }) {
  const book = useOrderBook(symbol);
  const maxAskQty = Math.max(...book.asks.map(a => parseFloat(a.qty)), 0.001);
  const maxBidQty = Math.max(...book.bids.map(b => parseFloat(b.qty)), 0.001);
  const slicedAsks = book.asks.slice(0, 14).reverse();
  const slicedBids = book.bids.slice(0, 14);
  const totalBidQty = book.bids.slice(0, 14).reduce((s, b) => s + parseFloat(b.qty), 0);
  const totalAskQty = book.asks.slice(0, 14).reduce((s, a) => s + parseFloat(a.qty), 0);
  const bidPct = totalBidQty / (totalBidQty + totalAskQty + 0.001) * 100;

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2 border-b border-border flex items-center justify-between">
        <span className="text-xs font-semibold">Order Book</span>
        <div className="flex gap-1">
          <ArrowUpDown size={12} className="text-muted-foreground" />
        </div>
      </div>
      <div className="px-2 py-1 grid grid-cols-3 text-[10px] text-muted-foreground border-b border-border">
        <span>Price (USDT)</span><span className="text-right">Qty</span><span className="text-right">Total</span>
      </div>
      <div className="flex-1 overflow-hidden flex flex-col">
        <div className="flex-1">
          {slicedAsks.map((a, i) => {
            const pct = parseFloat(a.qty) / maxAskQty * 100;
            const total = slicedAsks.slice(i).reduce((s, x) => s + parseFloat(x.qty), 0);
            return (
              <div key={a.price} className="relative grid grid-cols-3 px-2 py-[3px] text-[11px] hover:bg-muted/30 cursor-pointer group">
                <div className="absolute right-0 top-0 bottom-0 bg-red-500/10" style={{ width: `${pct}%` }} />
                <span className="text-red-400 font-mono relative z-10">{fmtPrice(a.price)}</span>
                <span className="text-right font-mono relative z-10 text-foreground/80">{parseFloat(a.qty).toFixed(4)}</span>
                <span className="text-right font-mono relative z-10 text-muted-foreground">{total.toFixed(3)}</span>
              </div>
            );
          })}
        </div>
        <div className="py-1.5 px-2 border-y border-border bg-muted/10 flex items-center justify-between">
          <span className="font-mono font-bold text-sm text-foreground">{fmtPrice(currentPrice)}</span>
          <span className="text-[10px] text-muted-foreground">Spread</span>
        </div>
        <div className="flex-1">
          {slicedBids.map((b, i) => {
            const pct = parseFloat(b.qty) / maxBidQty * 100;
            const total = slicedBids.slice(0, i + 1).reduce((s, x) => s + parseFloat(x.qty), 0);
            return (
              <div key={b.price} className="relative grid grid-cols-3 px-2 py-[3px] text-[11px] hover:bg-muted/30 cursor-pointer group">
                <div className="absolute right-0 top-0 bottom-0 bg-emerald-500/10" style={{ width: `${pct}%` }} />
                <span className="text-emerald-400 font-mono relative z-10">{fmtPrice(b.price)}</span>
                <span className="text-right font-mono relative z-10 text-foreground/80">{parseFloat(b.qty).toFixed(4)}</span>
                <span className="text-right font-mono relative z-10 text-muted-foreground">{total.toFixed(3)}</span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="px-2 py-1.5 border-t border-border">
        <div className="flex items-center gap-1 mb-1">
          <div className="h-1.5 rounded-full bg-emerald-400" style={{ width: `${bidPct}%`, flex: "none" }} />
          <div className="h-1.5 rounded-full bg-red-400 flex-1" />
        </div>
        <div className="flex justify-between text-[10px]">
          <span className="text-emerald-400">B {bidPct.toFixed(1)}%</span>
          <span className="text-red-400">A {(100 - bidPct).toFixed(1)}%</span>
        </div>
      </div>
    </div>
  );
}

/* ── Recent Trades ── */
interface Trade { id: number; price: string; qty: string; time: number; isBuyerMaker: boolean; }

function RecentTrades({ symbol }: { symbol: string }) {
  const [trades, setTrades] = useState<Trade[]>([]);

  useEffect(() => {
    let alive = true;
    async function load() {
      try {
        const r = await fetch(`https://api.binance.com/api/v3/trades?symbol=${symbol}&limit=40`);
        const d: Trade[] = await r.json();
        if (alive) setTrades(d.reverse());
      } catch {}
    }
    load();
    const t = setInterval(load, 2000);
    return () => { alive = false; clearInterval(t); };
  }, [symbol]);

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2 border-b border-border">
        <span className="text-xs font-semibold">Recent Trades</span>
      </div>
      <div className="px-2 py-1 grid grid-cols-3 text-[10px] text-muted-foreground border-b border-border">
        <span>Price (USDT)</span><span className="text-right">Qty</span><span className="text-right">Time</span>
      </div>
      <div className="flex-1 overflow-y-auto">
        {trades.map(t => (
          <div key={t.id} className="grid grid-cols-3 px-2 py-[3px] text-[11px] hover:bg-muted/30">
            <span className={cn("font-mono", t.isBuyerMaker ? "text-red-400" : "text-emerald-400")}>{fmtPrice(t.price)}</span>
            <span className="text-right font-mono text-foreground/80">{parseFloat(t.qty).toFixed(4)}</span>
            <span className="text-right font-mono text-muted-foreground">{new Date(t.time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Order Form ── */
function OrderForm({ symbol, ticker }: { symbol: string; ticker: any }) {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [type, setType] = useState<"limit" | "market">("limit");
  const [price, setPrice] = useState("");
  const [amount, setAmount] = useState("");
  const [pctSlider, setPctSlider] = useState(0);
  const currentPrice = ticker ? parseFloat(ticker.lastPrice) : 0;
  const baseAsset = symbol.replace("USDT", "").replace("BTC", symbol.endsWith("BTC") ? "BTC" : "");
  const quoteAsset = "USDT";

  const total = type === "limit"
    ? (parseFloat(price || "0") * parseFloat(amount || "0"))
    : (currentPrice * parseFloat(amount || "0"));

  function pct(p: number) {
    setPctSlider(p);
    if (type === "limit" && parseFloat(price) > 0) {
      setAmount(((p / 100) * 1000 / parseFloat(price)).toFixed(6));
    }
  }

  function place() {
    if (!isAuthenticated) { toast({ title: "Please log in to trade" }); return; }
    if (!amount || parseFloat(amount) <= 0) { toast({ title: "Enter a valid amount" }); return; }
    toast({
      title: `${side === "buy" ? "Buy" : "Sell"} order placed`,
      description: `${type === "limit" ? "Limit" : "Market"} · ${amount} ${baseAsset} · $${total.toFixed(2)}`,
    });
    setAmount(""); setPrice(""); setPctSlider(0);
  }

  return (
    <div className="flex flex-col h-full p-3 gap-3">
      <div className="grid grid-cols-2 gap-1 p-1 bg-muted/30 rounded-lg">
        <button onClick={() => setSide("buy")} className={cn("py-2 text-sm font-semibold rounded-md transition-all", side === "buy" ? "bg-emerald-500 text-white shadow-sm" : "text-muted-foreground hover:text-foreground")}>Buy</button>
        <button onClick={() => setSide("sell")} className={cn("py-2 text-sm font-semibold rounded-md transition-all", side === "sell" ? "bg-red-500 text-white shadow-sm" : "text-muted-foreground hover:text-foreground")}>Sell</button>
      </div>

      <div className="grid grid-cols-3 gap-1 bg-muted/20 rounded-md p-1">
        {(["limit", "market"] as const).map(t => (
          <button key={t} onClick={() => setType(t)} className={cn("px-2 py-1 text-xs font-medium rounded capitalize transition-all col-span-1", type === t ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
            {t}
          </button>
        ))}
        <button className="px-2 py-1 text-xs text-muted-foreground hover:text-foreground rounded col-span-1">Stop</button>
      </div>

      <div className="text-xs text-muted-foreground flex justify-between">
        <span>Available</span>
        <span className="font-mono text-foreground">{side === "buy" ? "1,000.00 USDT" : `0.0000 ${baseAsset}`}</span>
      </div>

      {type === "limit" && (
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Price (USDT)</label>
          <div className="relative">
            <Input
              className="font-mono text-sm pr-14 h-9"
              placeholder={fmtPrice(currentPrice)}
              value={price}
              onChange={e => setPrice(e.target.value)}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">USDT</span>
          </div>
        </div>
      )}

      <div>
        <label className="text-xs text-muted-foreground mb-1 block">Amount ({baseAsset})</label>
        <div className="relative">
          <Input
            className="font-mono text-sm pr-14 h-9"
            placeholder="0.00"
            value={amount}
            onChange={e => setAmount(e.target.value)}
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">{baseAsset}</span>
        </div>
      </div>

      <div className="space-y-1.5">
        <input type="range" min={0} max={100} step={25} value={pctSlider} onChange={e => pct(+e.target.value)} className="w-full h-1 accent-primary cursor-pointer" />
        <div className="flex justify-between">
          {[0, 25, 50, 75, 100].map(p => (
            <button key={p} onClick={() => pct(p)} className={cn("text-[10px] font-medium transition-colors", pctSlider === p ? "text-primary" : "text-muted-foreground hover:text-foreground")}>{p}%</button>
          ))}
        </div>
      </div>

      <div className="border border-border rounded-md px-3 py-2 space-y-1.5">
        <div className="flex justify-between text-xs">
          <span className="text-muted-foreground">Total</span>
          <span className="font-mono font-medium">{total > 0 ? total.toFixed(2) : "0.00"} USDT</span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-muted-foreground">Fee (0.1%)</span>
          <span className="font-mono">{(total * 0.001).toFixed(4)} USDT</span>
        </div>
      </div>

      <button
        onClick={place}
        className={cn("w-full py-2.5 rounded-lg text-sm font-bold transition-all mt-auto",
          side === "buy" ? "bg-emerald-500 hover:bg-emerald-400 text-white" : "bg-red-500 hover:bg-red-400 text-white"
        )}
      >
        {side === "buy" ? `Buy ${baseAsset}` : `Sell ${baseAsset}`}
      </button>

      {!isAuthenticated && (
        <div className="text-center text-xs text-muted-foreground">
          <Link href="/login"><span className="text-primary hover:underline cursor-pointer">Log in</span></Link>
          {" or "}
          <Link href="/register"><span className="text-primary hover:underline cursor-pointer">Register</span></Link>
          {" to trade"}
        </div>
      )}
    </div>
  );
}

/* ── Symbol Selector Popup ── */
function SymbolBar({ symbol, ticker }: { symbol: string; ticker: any }) {
  const [, navigate] = useLocation();
  const { data: tickers } = useGetMarketTickers({ limit: 20 });
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function h(e: MouseEvent) { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); }
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const baseAsset = symbol.replace(/USDT$/, "").replace(/BTC$/, "");
  const filtered = tickers?.filter((t: any) => t.symbol.includes(search.toUpperCase()) || t.baseAsset?.includes(search.toUpperCase())) ?? [];
  const priceChange = ticker ? parseFloat(ticker.priceChangePercent) : 0;
  const positive = priceChange >= 0;

  return (
    <div className="flex items-center gap-3 px-4 h-14 border-b border-border bg-card/30 overflow-x-auto">
      <div className="relative flex-shrink-0" ref={ref}>
        <button
          className="flex items-center gap-2 hover:bg-accent px-2 py-1.5 rounded-md transition-colors"
          onClick={() => setOpen(v => !v)}
        >
          <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
            {baseAsset.slice(0, 2)}
          </div>
          <span className="font-bold text-base">{baseAsset}</span>
          <span className="text-muted-foreground text-sm">/USDT</span>
          <ChevronDown size={14} className={cn("text-muted-foreground transition-transform", open && "rotate-180")} />
        </button>
        {open && (
          <div className="absolute top-full left-0 mt-1 w-64 bg-card border border-border rounded-lg shadow-xl z-50">
            <div className="p-2 border-b border-border">
              <Input placeholder="Search pair…" className="h-7 text-xs" value={search} onChange={e => setSearch(e.target.value)} autoFocus />
            </div>
            <div className="max-h-64 overflow-y-auto divide-y divide-border">
              {filtered.slice(0, 30).map((t: any) => (
                <div key={t.symbol} className="flex items-center justify-between px-3 py-2 hover:bg-accent cursor-pointer" onClick={() => { navigate(`/trade/${t.symbol}`); setOpen(false); setSearch(""); }}>
                  <span className="text-sm font-medium">{t.symbol}</span>
                  <div className="text-right">
                    <div className="text-xs font-mono">{fmtPrice(t.lastPrice)}</div>
                    <div className={cn("text-[10px]", parseFloat(t.priceChangePercent) >= 0 ? "text-emerald-400" : "text-red-400")}>
                      {parseFloat(t.priceChangePercent).toFixed(2)}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-1 flex-shrink-0">
        {ticker ? (
          <>
            <span className={cn("font-mono font-bold text-xl", positive ? "text-emerald-400" : "text-red-400")}>
              {fmtPrice(ticker.lastPrice)}
            </span>
            {positive ? <TrendingUp size={14} className="text-emerald-400" /> : <TrendingDown size={14} className="text-red-400" />}
          </>
        ) : <Skeleton className="h-7 w-28" />}
      </div>

      <div className="flex items-center gap-6 ml-2 overflow-x-auto">
        {ticker ? [
          { label: "24h Change", value: `${positive ? "+" : ""}${priceChange.toFixed(2)}%`, cls: positive ? "text-emerald-400" : "text-red-400" },
          { label: "24h High", value: fmtPrice(ticker.highPrice) },
          { label: "24h Low", value: fmtPrice(ticker.lowPrice) },
          { label: "Volume", value: `${parseFloat(ticker.volume).toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 1 })} ${baseAsset}` },
          { label: "Trades", value: ticker.count?.toLocaleString() ?? "--" },
        ].map(({ label, value, cls }) => (
          <div key={label} className="flex-shrink-0">
            <div className="text-[10px] text-muted-foreground">{label}</div>
            <div className={cn("text-xs font-mono font-medium", cls)}>{value}</div>
          </div>
        )) : Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-8 w-20 flex-shrink-0" />)}
      </div>
    </div>
  );
}

/* ── Open Orders Panel ── */
type OrdersTab = "open" | "history" | "trades";
function OpenOrdersPanel() {
  const { isAuthenticated } = useAuth();
  const [tab, setTab] = useState<OrdersTab>("open");
  return (
    <div className="border-t border-border bg-card/10">
      <div className="flex items-center gap-0 border-b border-border px-2">
        {(["open", "history", "trades"] as OrdersTab[]).map(t => (
          <button key={t} onClick={() => setTab(t)} className={cn("px-4 py-2.5 text-xs font-medium capitalize border-b-2 transition-colors -mb-px", tab === t ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}>
            {t === "open" ? "Open Orders (0)" : t === "history" ? "Order History" : "Trade History"}
          </button>
        ))}
      </div>
      <div className="flex items-center justify-center py-8 text-xs text-muted-foreground">
        {isAuthenticated ? "No orders yet" : (
          <span><Link href="/login"><span className="text-primary cursor-pointer hover:underline">Log in</span></Link> to view your orders</span>
        )}
      </div>
    </div>
  );
}

/* ── Main Page ── */
export default function TradePage() {
  const [match, params] = useRoute("/trade/:symbol");
  const symbol = (params?.symbol ?? "BTCUSDT").toUpperCase();
  const [interval, setInterval] = useState("1h");
  const [rightTab, setRightTab] = useState<"chart" | "trades">("chart");

  const { data: ticker } = useGetTicker(symbol, {
    query: { queryKey: getGetTickerQueryKey(symbol), refetchInterval: 5000 },
  });

  const { klines, loading: klinesLoading } = useBinanceKlines(symbol, interval);

  return (
    <AppLayout fullWidth>
      <div className="flex flex-col h-[calc(100vh-56px)]">
        <SymbolBar symbol={symbol} ticker={ticker} />

        <div className="flex flex-1 overflow-hidden">
          {/* Order Book */}
          <div className="w-[220px] flex-shrink-0 border-r border-border overflow-hidden flex flex-col bg-card/5">
            <OrderBook symbol={symbol} currentPrice={ticker?.lastPrice ?? "0"} />
          </div>

          {/* Chart + Trades */}
          <div className="flex-1 flex flex-col overflow-hidden min-w-0">
            <div className="flex items-center gap-1 px-3 py-2 border-b border-border bg-card/10">
              <button onClick={() => setRightTab("chart")} className={cn("px-3 py-1 text-xs rounded font-medium transition-colors", rightTab === "chart" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground")}>Chart</button>
              <button onClick={() => setRightTab("trades")} className={cn("px-3 py-1 text-xs rounded font-medium transition-colors", rightTab === "trades" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground")}>Trades</button>
              {rightTab === "chart" && (
                <div className="ml-auto flex items-center gap-0.5">
                  {INTERVALS.map(iv => (
                    <button key={iv} onClick={() => setInterval(iv)} className={cn("px-2 py-1 text-xs rounded transition-colors", interval === iv ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
                      {iv}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="flex-1 overflow-hidden p-2">
              {rightTab === "chart" ? (
                klinesLoading ? <div className="h-full animate-pulse bg-muted/10 rounded" /> : <CandlestickChart klines={klines} />
              ) : (
                <RecentTrades symbol={symbol} />
              )}
            </div>
            <OpenOrdersPanel />
          </div>

          {/* Order Form */}
          <div className="w-[280px] flex-shrink-0 border-l border-border overflow-y-auto bg-card/5">
            <OrderForm symbol={symbol} ticker={ticker} />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
