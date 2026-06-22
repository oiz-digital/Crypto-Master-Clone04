import {
  useGetMarketOverview, useGetTopGainers, useGetTopLosers,
  useGetNotifications, useGetAnnouncements, useGetTrendingCoins,
  getGetNotificationsQueryKey, useMarkAllNotificationsRead,
} from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout";
import { useAuth } from "@/hooks/use-auth";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  TrendingUp, TrendingDown, Bell, Megaphone, ArrowRight,
  Wallet, Zap, Coins, BarChart2, Activity,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";

function PriceChange({ value }: { value: string }) {
  const num = parseFloat(value);
  const positive = num >= 0;
  return (
    <span className={cn("font-mono text-xs font-medium", positive ? "text-emerald-400" : "text-red-400")}>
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

function MiniBar({ value, max }: { value: number; max: number }) {
  const pct = Math.min(100, (value / max) * 100);
  return <div className="h-1 rounded-full bg-muted/40 overflow-hidden w-16"><div className="h-full rounded-full bg-primary/60" style={{ width: `${pct}%` }} /></div>;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: overview, isLoading: overviewLoading } = useGetMarketOverview();
  const { data: gainers, isLoading: gainersLoading } = useGetTopGainers({ limit: 6 });
  const { data: losers, isLoading: losersLoading } = useGetTopLosers({ limit: 6 });
  const { data: trending } = useGetTrendingCoins();
  const { data: notifications } = useGetNotifications({ limit: 5 });
  const { data: announcements } = useGetAnnouncements();
  const markAllRead = useMarkAllNotificationsRead();

  const unreadNotifs = notifications?.filter((n) => !n.read) ?? [];
  const activeAnnouncements = announcements?.filter((a) => a.active) ?? [];
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";


  function handleMarkAllRead() {
    markAllRead.mutate(undefined, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetNotificationsQueryKey() }),
    });
  }

  return (
    <AppLayout>
      <div className="px-4 md:px-6 py-6 max-w-[1400px] mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold" data-testid="text-dashboard-title">
              {greeting}, {user?.firstName || "Trader"} 👋
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">Here's what's happening in the markets.</p>
          </div>
          <div className="hidden md:flex gap-2">
            <Link href="/trade/BTCUSDT">
              <Button size="sm" className="gap-1.5"><Zap size={13} /> Trade Now</Button>
            </Link>
            <Link href="/wallet">
              <Button size="sm" variant="outline" className="gap-1.5"><Wallet size={13} /> Wallet</Button>
            </Link>
          </div>
        </div>

        {/* Quick Access */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { href: "/trade/BTCUSDT", icon: BarChart2, label: "Spot Trade", sub: "196 pairs", color: "text-primary bg-primary/10" },
            { href: "/futures", icon: Zap, label: "Futures", sub: "Up to 125×", color: "text-yellow-400 bg-yellow-400/10" },
            { href: "/earn", icon: Coins, label: "Earn", sub: "Up to 9.2% APY", color: "text-emerald-400 bg-emerald-400/10" },
            { href: "/wallet", icon: Wallet, label: "Wallet", sub: "Manage funds", color: "text-blue-400 bg-blue-400/10" },
          ].map(({ href, icon: Icon, label, sub, color }) => (
            <Link key={href} href={href}>
              <div className="border border-border rounded-xl p-4 bg-card/20 hover:bg-card/40 hover:border-primary/20 transition-all cursor-pointer group">
                <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center mb-2.5", color)}>
                  <Icon size={16} />
                </div>
                <div className="text-sm font-semibold group-hover:text-primary transition-colors">{label}</div>
                <div className="text-xs text-muted-foreground">{sub}</div>
              </div>
            </Link>
          ))}
        </div>

        {/* Market Stats */}
        <div className="border border-border rounded-xl overflow-hidden bg-card/10">
          <div className="px-4 py-3 border-b border-border flex items-center gap-2">
            <Activity size={13} className="text-primary" />
            <span className="text-sm font-semibold">Market Overview</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-border">
            {overviewLoading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="p-4"><Skeleton className="h-3 w-20 mb-2" /><Skeleton className="h-6 w-16" /></div>
                ))
              : [
                  { label: "Total Markets", value: overview?.totalMarkets?.toString() ?? "--", sub: "Trading pairs" },
                  { label: "24h Volume", value: overview ? "$" + parseFloat(overview.totalVolume24h).toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 1 }) : "--", sub: "Global volume" },
                  { label: "BTC Dominance", value: overview ? parseFloat(overview.btcDominance).toFixed(1) + "%" : "--", sub: "Market share" },
                  { label: "Sentiment", value: overview?.marketSentiment ?? "--", sub: "Market mood", cls: cn("capitalize", overview?.marketSentiment === "bullish" ? "text-emerald-400" : overview?.marketSentiment === "bearish" ? "text-red-400" : "text-yellow-400") },
                ].map(({ label, value, sub, cls }) => (
                  <div key={label} className="p-4">
                    <div className="text-xs text-muted-foreground mb-1">{label}</div>
                    <div className={cn("text-xl font-bold font-mono", cls)}>{value}</div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">{sub}</div>
                  </div>
                ))}
          </div>
        </div>

        {/* Trending Ticker */}
        {trending && trending.length > 0 && (
          <div className="border border-border rounded-xl bg-card/10 overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border">
              <TrendingUp size={13} className="text-primary" />
              <span className="text-xs font-semibold">Trending</span>
            </div>
            <div className="flex overflow-x-auto divide-x divide-border">
              {trending.slice(0, 10).map((t) => {
                const positive = parseFloat(t.priceChangePercent) >= 0;
                return (
                  <Link key={t.symbol} href={`/trade/${t.symbol}`}>
                    <div className="flex-shrink-0 px-5 py-3 hover:bg-accent/30 cursor-pointer transition-colors group" data-testid={`card-trending-${t.symbol}`}>
                      <div className="text-xs font-semibold group-hover:text-primary transition-colors">{t.baseAsset}<span className="text-muted-foreground font-normal">/USDT</span></div>
                      <div className="font-mono text-sm font-medium mt-0.5">{formatPrice(t.lastPrice)}</div>
                      <PriceChange value={t.priceChangePercent} />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Gainers & Losers */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="border border-border rounded-xl bg-card/10 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <TrendingUp size={13} className="text-emerald-400" />Top Gainers
              </div>
              <Link href="/market"><span className="text-xs text-muted-foreground hover:text-primary cursor-pointer flex items-center gap-1">All <ArrowRight size={11} /></span></Link>
            </div>
            <div className="divide-y divide-border">
              {gainersLoading
                ? Array.from({ length: 5 }).map((_, i) => <div key={i} className="px-4 py-3 flex items-center justify-between"><Skeleton className="h-4 w-20" /><Skeleton className="h-4 w-16" /></div>)
                : gainers?.slice(0, 6).map((t) => (
                    <Link key={t.symbol} href={`/trade/${t.symbol}`}>
                      <div className="px-4 py-2.5 flex items-center justify-between hover:bg-accent/30 cursor-pointer transition-colors group">
                        <div className="flex items-center gap-3">
                          <div className="w-7 h-7 rounded-full bg-emerald-400/10 flex items-center justify-center text-[10px] font-bold text-emerald-400">
                            {t.baseAsset?.slice(0, 2)}
                          </div>
                          <div>
                            <span className="text-sm font-medium group-hover:text-primary transition-colors">{t.baseAsset}</span>
                            <span className="text-xs text-muted-foreground ml-1">/{t.quoteAsset}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-mono text-sm">{formatPrice(t.lastPrice)}</div>
                          <PriceChange value={t.priceChangePercent} />
                        </div>
                      </div>
                    </Link>
                  ))}
            </div>
          </div>

          <div className="border border-border rounded-xl bg-card/10 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <TrendingDown size={13} className="text-red-400" />Top Losers
              </div>
              <Link href="/market"><span className="text-xs text-muted-foreground hover:text-primary cursor-pointer flex items-center gap-1">All <ArrowRight size={11} /></span></Link>
            </div>
            <div className="divide-y divide-border">
              {losersLoading
                ? Array.from({ length: 5 }).map((_, i) => <div key={i} className="px-4 py-3 flex items-center justify-between"><Skeleton className="h-4 w-20" /><Skeleton className="h-4 w-16" /></div>)
                : losers?.slice(0, 6).map((t) => (
                    <Link key={t.symbol} href={`/trade/${t.symbol}`}>
                      <div className="px-4 py-2.5 flex items-center justify-between hover:bg-accent/30 cursor-pointer transition-colors group">
                        <div className="flex items-center gap-3">
                          <div className="w-7 h-7 rounded-full bg-red-400/10 flex items-center justify-center text-[10px] font-bold text-red-400">
                            {t.baseAsset?.slice(0, 2)}
                          </div>
                          <div>
                            <span className="text-sm font-medium group-hover:text-primary transition-colors">{t.baseAsset}</span>
                            <span className="text-xs text-muted-foreground ml-1">/{t.quoteAsset}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-mono text-sm">{formatPrice(t.lastPrice)}</div>
                          <PriceChange value={t.priceChangePercent} />
                        </div>
                      </div>
                    </Link>
                  ))}
            </div>
          </div>
        </div>

        {/* Notifications + Announcements */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="border border-border rounded-xl bg-card/10 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Bell size={13} className="text-primary" />
                Notifications
                {unreadNotifs.length > 0 && <Badge className="h-4 min-w-4 px-1 text-[10px] bg-primary text-primary-foreground">{unreadNotifs.length}</Badge>}
              </div>
              <div className="flex items-center gap-2">
                {unreadNotifs.length > 0 && (
                  <Button variant="ghost" size="sm" className="text-xs h-6 px-2" onClick={handleMarkAllRead} disabled={markAllRead.isPending}>
                    Mark all read
                  </Button>
                )}
                <Link href="/notifications"><span className="text-xs text-muted-foreground hover:text-primary cursor-pointer flex items-center gap-1">All <ArrowRight size={11} /></span></Link>
              </div>
            </div>
            <div className="divide-y divide-border">
              {notifications && notifications.length > 0 ? (
                notifications.slice(0, 5).map((n) => (
                  <div key={n.id} className={cn("px-4 py-3", !n.read && "bg-primary/5")}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {!n.read && <div className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0 mt-0.5" />}
                        <span className="text-xs font-medium">{n.title}</span>
                      </div>
                      <span className="text-[10px] text-muted-foreground flex-shrink-0">{formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 ml-3">{n.message}</p>
                  </div>
                ))
              ) : (
                <div className="px-4 py-10 text-center text-xs text-muted-foreground">No notifications yet</div>
              )}
            </div>
          </div>

          <div className="border border-border rounded-xl bg-card/10 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Megaphone size={13} className="text-yellow-400" />Announcements
              </div>
              <Link href="/announcements"><span className="text-xs text-muted-foreground hover:text-primary cursor-pointer flex items-center gap-1">All <ArrowRight size={11} /></span></Link>
            </div>
            <div className="divide-y divide-border">
              {activeAnnouncements.length > 0 ? (
                activeAnnouncements.slice(0, 4).map((a) => (
                  <div key={a.id} className="px-4 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium">{a.title}</span>
                      <Badge variant="secondary" className="text-[10px] h-4 px-1.5 capitalize">{a.type}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{a.content}</p>
                  </div>
                ))
              ) : (
                <div className="px-4 py-10 text-center text-xs text-muted-foreground">No active announcements</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
