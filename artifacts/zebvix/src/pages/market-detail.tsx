import { useState, useEffect, useRef, useCallback } from "react";
import { useRoute, Link } from "wouter";
import { useGetTicker, getGetTickerQueryKey } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ArrowLeft, TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface Kline {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

const INTERVALS = [
  { label: "15m", value: "15m" },
  { label: "1h", value: "1h" },
  { label: "4h", value: "4h" },
  { label: "1d", value: "1d" },
  { label: "1w", value: "1w" },
];

function useBinanceKlines(symbol: string, interval: string) {
  const [klines, setKlines] = useState<Kline[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetch_ = useCallback(async () => {
    if (!symbol) return;
    setLoading(true);
    setError(false);
    try {
      const url = `https://api.binance.com/api/v3/klines?symbol=${symbol}&interval=${interval}&limit=120`;
      const res = await fetch(url);
      const data: any[][] = await res.json();
      setKlines(data.map((d) => ({
        time: d[0] as number,
        open: parseFloat(d[1]),
        high: parseFloat(d[2]),
        low: parseFloat(d[3]),
        close: parseFloat(d[4]),
        volume: parseFloat(d[5]),
      })));
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [symbol, interval]);

  useEffect(() => { fetch_(); }, [fetch_]);

  return { klines, loading, error };
}

function CandlestickChart({ klines, positive }: { klines: Kline[]; positive: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(800);

  useEffect(() => {
    if (!containerRef.current) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  const height = 220;
  const paddingX = 4;
  const paddingY = 16;
  const chartH = height - paddingY * 2;
  const chartW = width - paddingX * 2;

  if (!klines.length) return null;

  const highs = klines.map((k) => k.high);
  const lows = klines.map((k) => k.low);
  const minP = Math.min(...lows);
  const maxP = Math.max(...highs);
  const range = maxP - minP || 1;

  const toY = (p: number) => paddingY + chartH - ((p - minP) / range) * chartH;
  const barW = Math.max(1, (chartW / klines.length) * 0.7);
  const barGap = chartW / klines.length;

  const primaryColor = positive ? "#34d399" : "#f87171";
  const bearColor = "#f87171";
  const bullColor = "#34d399";

  const formatPrice = (p: number) => {
    if (p >= 1000) return p.toLocaleString("en-US", { maximumFractionDigits: 0 });
    if (p >= 1) return p.toFixed(2);
    return p.toFixed(6);
  };

  const gridLevels = 4;

  return (
    <div ref={containerRef} className="w-full">
      <svg width={width} height={height} className="overflow-visible">
        {Array.from({ length: gridLevels + 1 }).map((_, i) => {
          const y = paddingY + (chartH / gridLevels) * i;
          const price = maxP - (range / gridLevels) * i;
          return (
            <g key={i}>
              <line x1={paddingX} x2={paddingX + chartW} y1={y} y2={y} stroke="hsl(var(--border))" strokeWidth={0.5} strokeDasharray="3,3" />
              <text x={paddingX} y={y - 3} fontSize={9} fill="hsl(var(--muted-foreground))" textAnchor="start">
                {formatPrice(price)}
              </text>
            </g>
          );
        })}

        {klines.map((k, i) => {
          const x = paddingX + i * barGap + barGap / 2;
          const isBull = k.close >= k.open;
          const color = isBull ? bullColor : bearColor;
          const bodyTop = toY(Math.max(k.open, k.close));
          const bodyBot = toY(Math.min(k.open, k.close));
          const bodyH = Math.max(1, bodyBot - bodyTop);
          return (
            <g key={k.time}>
              <line x1={x} x2={x} y1={toY(k.high)} y2={toY(k.low)} stroke={color} strokeWidth={1} />
              <rect
                x={x - barW / 2}
                y={bodyTop}
                width={barW}
                height={bodyH}
                fill={isBull ? color : color}
                fillOpacity={isBull ? 0.85 : 0.9}
                rx={0.5}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function Stat({ label, value, mono = true }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="border border-border rounded p-3 bg-card" data-testid={`stat-${label.toLowerCase().replace(/\s+/g, "-")}`}>
      <div className="text-xs text-muted-foreground mb-1">{label}</div>
      <div className={cn("text-sm font-semibold", mono && "font-mono")}>{value}</div>
    </div>
  );
}

function formatPrice(price: string) {
  const num = parseFloat(price);
  if (num >= 1000) return num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (num >= 1) return num.toFixed(4);
  return num.toFixed(8);
}

function formatVolume(v: string) {
  return parseFloat(v).toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 2 });
}

export default function MarketDetailPage() {
  const [, params] = useRoute("/market/:symbol");
  const symbol = params?.symbol ?? "";
  const [chartInterval, setChartInterval] = useState("1h");

  const { data: ticker, isLoading } = useGetTicker(symbol, {
    query: {
      enabled: !!symbol,
      queryKey: getGetTickerQueryKey(symbol),
      refetchInterval: 10000,
    },
  });

  const { klines, loading: chartLoading } = useBinanceKlines(symbol, chartInterval);

  const changeNum = parseFloat(ticker?.priceChangePercent ?? "0");
  const positive = changeNum >= 0;

  return (
    <AppLayout>
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <Link href="/market">
            <Button variant="ghost" size="icon" className="h-8 w-8" data-testid="button-back">
              <ArrowLeft size={16} />
            </Button>
          </Link>
          {isLoading ? (
            <Skeleton className="h-6 w-32" />
          ) : (
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold" data-testid="text-symbol">{ticker?.baseAsset ?? symbol}</h1>
              <span className="text-muted-foreground text-sm">/{ticker?.quoteAsset}</span>
              {positive ? (
                <TrendingUp size={16} className="text-emerald-400" />
              ) : (
                <TrendingDown size={16} className="text-red-400" />
              )}
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-10 w-40" />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-16 rounded" />
              ))}
            </div>
          </div>
        ) : ticker ? (
          <>
            <div>
              <div className="text-3xl font-bold font-mono" data-testid="text-price">
                {formatPrice(ticker.lastPrice)}
              </div>
              <div className="flex items-center gap-3 mt-1">
                <span className={cn("font-mono text-sm font-medium", positive ? "text-emerald-400" : "text-red-400")} data-testid="text-change">
                  {positive ? "+" : ""}{changeNum.toFixed(2)}%
                </span>
                <span className={cn("font-mono text-sm", positive ? "text-emerald-400" : "text-red-400")} data-testid="text-price-change">
                  {positive ? "+" : ""}{parseFloat(ticker.priceChange).toFixed(6)}
                </span>
                <span className="text-xs text-muted-foreground">24h change</span>
              </div>
            </div>

            <div className="border border-border rounded bg-card overflow-hidden">
              <div className="flex items-center justify-between px-4 pt-3 pb-2">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Price Chart</span>
                <div className="flex gap-0.5">
                  {INTERVALS.map(({ label, value }) => (
                    <button
                      key={value}
                      onClick={() => setChartInterval(value)}
                      className={cn(
                        "px-2 py-0.5 text-[11px] rounded font-medium transition-colors",
                        chartInterval === value
                          ? "bg-primary/15 text-primary"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="px-3 pb-3">
                {chartLoading ? (
                  <div className="h-[220px] flex items-center justify-center">
                    <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : klines.length > 0 ? (
                  <CandlestickChart klines={klines} positive={positive} />
                ) : (
                  <div className="h-[220px] flex items-center justify-center text-xs text-muted-foreground">
                    Chart data unavailable for this pair
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <Stat label="24h High" value={formatPrice(ticker.highPrice)} />
              <Stat label="24h Low" value={formatPrice(ticker.lowPrice)} />
              <Stat label="Open Price" value={ticker.openPrice ? formatPrice(ticker.openPrice) : "--"} />
              <Stat label="Volume" value={formatVolume(ticker.volume) + " " + ticker.baseAsset} />
              <Stat label="Quote Volume" value={"$" + formatVolume(ticker.quoteVolume)} />
              {ticker.count != null && (
                <Stat label="Trades (24h)" value={ticker.count.toLocaleString()} mono={false} />
              )}
            </div>

            <div className="border border-border rounded p-4 bg-card/50">
              <div className="text-xs text-muted-foreground mb-2 font-medium uppercase tracking-wider">Trading Pair</div>
              <div className="font-mono text-sm" data-testid="text-trading-pair">
                {ticker.symbol}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                Base: <span className="text-foreground">{ticker.baseAsset}</span> &nbsp;&middot;&nbsp;
                Quote: <span className="text-foreground">{ticker.quoteAsset}</span>
              </div>
            </div>
          </>
        ) : (
          <div className="py-16 text-center text-muted-foreground text-sm" data-testid="text-not-found">
            Ticker not found for symbol: {symbol}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
