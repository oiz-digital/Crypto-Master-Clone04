import { Link } from "wouter";
import { motion, useInView, type Variants } from "framer-motion";
import { useRef } from "react";
import {
  useGetMarketOverview,
  useGetMarketTickers,
  useGetTopGainers,
  useGetTopLosers,
  useGetTrendingCoins,
  useGetAnnouncements,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import {
  Activity, TrendingUp, TrendingDown, ArrowRight, Shield, Zap, Globe,
  Lock, Layers, BarChart2, Users, CheckCircle, Smartphone, Download,
  Flame, RefreshCw, Eye, Star, ChevronRight, Mail, Twitter, Github,
  MessageCircle, DollarSign, Award, Cpu,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getAccessToken } from "@/lib/auth";

function PriceChange({ value }: { value: string }) {
  const num = parseFloat(value);
  const positive = num >= 0;
  return (
    <span className={cn("text-xs font-mono font-medium", positive ? "text-emerald-400" : "text-red-400")}>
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

function formatVolume(vol: string) {
  const n = parseFloat(vol);
  if (n >= 1_000_000_000) return `$${(n / 1_000_000_000).toFixed(2)}B`;
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  return `$${n.toLocaleString()}`;
}

function fadeUp(delay = 0): Variants {
  return {
    hidden: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.55, delay, ease: [0.25, 0.1, 0.25, 1] } },
  };
}

function fadeIn(delay = 0): Variants {
  return {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.5, delay } },
  };
}

function Section({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.div ref={ref} initial="hidden" animate={inView ? "visible" : "hidden"} className={className}>
      {children}
    </motion.div>
  );
}

/* ─── Ticker Strip ─── */
function TickerStrip({ tickers }: { tickers: any[] }) {
  const doubled = [...tickers, ...tickers];
  return (
    <div className="border-y border-border bg-card/40 overflow-hidden py-2">
      <div className="flex animate-[ticker_40s_linear_infinite] gap-8 w-max">
        {doubled.map((t, i) => (
          <Link key={i} href={`/trade/${t.symbol}`}>
            <div className="flex items-center gap-2 text-xs cursor-pointer hover:text-primary transition-colors shrink-0">
              <span className="font-semibold text-foreground">{t.symbol.replace("USDT", "")}</span>
              <span className="font-mono text-muted-foreground">${formatPrice(t.lastPrice)}</span>
              <PriceChange value={t.priceChangePercent} />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

/* ─── Coin Row ─── */
function CoinRow({ ticker, rank }: { ticker: any; rank: number }) {
  return (
    <Link href={`/trade/${ticker.symbol}`}>
      <div className="flex items-center gap-3 px-4 py-3 hover:bg-accent/50 cursor-pointer transition-colors group">
        <span className="w-6 text-xs text-muted-foreground/50 text-right">{rank}</span>
        <div className="w-7 h-7 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-[10px] font-bold text-primary">
          {ticker.symbol.replace("USDT", "").slice(0, 2)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium">{ticker.symbol.replace("USDT", "")}</div>
          <div className="text-[11px] text-muted-foreground">USDT</div>
        </div>
        <div className="text-right">
          <div className="text-sm font-mono">${formatPrice(ticker.lastPrice)}</div>
          <div className="text-[11px] text-muted-foreground">{formatVolume(ticker.quoteVolume)}</div>
        </div>
        <PriceChange value={ticker.priceChangePercent} />
        <ChevronRight size={13} className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
    </Link>
  );
}

const FEATURES = [
  { icon: Zap, title: "Lightning Execution", desc: "Order matching in under 1ms with our enterprise-grade matching engine designed for high-frequency trading." },
  { icon: Shield, title: "Bank-Level Security", desc: "Argon2 password hashing, JWT auth, 2FA, IP whitelisting, and real-time security monitoring." },
  { icon: BarChart2, title: "Advanced Trading", desc: "Professional charts, order book depth, limit/market orders, and real-time portfolio tracking." },
  { icon: Globe, title: "196 Trading Pairs", desc: "Trade top cryptocurrencies against USDT with live data sourced directly from Binance markets." },
  { icon: RefreshCw, title: "Real-time Data", desc: "WebSocket feeds deliver live price updates, order book changes, and portfolio events instantly." },
  { icon: Layers, title: "Multi-Module Platform", desc: "Spot, Futures (coming), Earn, P2P (coming) — all under one unified professional interface." },
];

const WHY = [
  "Zero fake liquidity — all data is real",
  "Enterprise JWT authentication with refresh tokens",
  "Production-ready matching engine",
  "Modular architecture designed for scale",
  "Full audit logs and security monitoring",
  "Admin-configurable exchange settings",
  "BullMQ job queues for async processing",
  "OpenAPI-first contract design",
];

const ROADMAP = [
  { q: "Q1 2025", title: "Foundation", done: true, items: ["Spot trading", "JWT auth", "196 pairs", "Admin panel"] },
  { q: "Q2 2025", title: "Growth", done: true, items: ["Futures trading", "Earn & staking", "Mobile apps", "P2P trading"] },
  { q: "Q3 2025", title: "Scale", done: false, items: ["KYC integration", "Fiat on-ramp", "Copy trading", "AI signals"] },
  { q: "Q4 2025", title: "Ecosystem", done: false, items: ["Launchpad", "NFT marketplace", "Zebvix token", "Global expansion"] },
];

const PARTNERS = ["Binance Data", "TradingView", "Chainalysis", "AWS", "Cloudflare", "Twilio"];

const FAQS = [
  { q: "Is Zebvix safe to use?", a: "Zebvix uses enterprise-grade security including Argon2 password hashing, JWT authentication, 2FA, and real-time security monitoring. All sensitive operations are logged in our audit trail." },
  { q: "How do I start trading?", a: "Register an account, complete email verification, fund your wallet, and navigate to the Trade section. You can trade 196 pairs with live market data." },
  { q: "What trading pairs are available?", a: "We offer 196 trading pairs — top 98 cryptocurrencies each paired with USDT and INR quote assets, with live prices sourced from Binance." },
  { q: "Are there trading fees?", a: "Zebvix charges competitive trading fees configured by the exchange administrator. Maker and taker fees can be customized per user tier." },
  { q: "How does the matching engine work?", a: "Our in-memory matching engine uses Price-Time Priority (FIFO) for fair order execution. Limit and market orders are supported with partial fills." },
  { q: "What currencies can I deposit?", a: "Deposit and withdrawal functionality is currently in development. Supported currencies will be announced upon launch." },
  { q: "Is there a mobile app?", a: "Mobile apps for iOS and Android are in development. You can download them from the Downloads page when available." },
  { q: "How do I contact support?", a: "Open a support ticket from the Support page or email us at support@zebvix.com. Our team responds within 24 hours." },
];

export default function LandingPage() {
  const isLoggedIn = !!getAccessToken();
  const { data: overview, isLoading: ovLoading } = useGetMarketOverview();
  const { data: tickers, isLoading: tkLoading } = useGetMarketTickers({ limit: 10 });
  const { data: gainers } = useGetTopGainers({ limit: 5 });
  const { data: losers } = useGetTopLosers({ limit: 5 });
  const { data: trending } = useGetTrendingCoins();
  const { data: announcements } = useGetAnnouncements();
  const activeAnn = announcements?.find((a) => a.active);

  return (
    <div className="min-h-screen bg-background">
      {/* Announcement bar */}
      {activeAnn && (
        <div className="bg-primary/10 border-b border-primary/20 px-4 py-1.5 text-center text-xs text-primary">
          📢 {activeAnn.title}: {activeAnn.content}
        </div>
      )}

      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity size={20} className="text-primary" />
            <span className="text-base font-bold tracking-tight">ZEBVIX</span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <Link href="/market"><span className="hover:text-foreground cursor-pointer transition-colors">Markets</span></Link>
            <Link href="/trade/BTCUSDT"><span className="hover:text-foreground cursor-pointer transition-colors">Trade</span></Link>
            <Link href="/futures"><span className="hover:text-foreground cursor-pointer transition-colors">Futures</span></Link>
            <Link href="/earn"><span className="hover:text-foreground cursor-pointer transition-colors">Earn</span></Link>
          </nav>
          <div className="flex items-center gap-2">
            {isLoggedIn ? (
              <Link href="/dashboard">
                <Button size="sm" className="h-8">Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link href="/login"><Button variant="ghost" size="sm" className="h-8">Sign in</Button></Link>
                <Link href="/register"><Button size="sm" className="h-8">Get started</Button></Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Ticker strip */}
      {tickers && tickers.length > 0 && <TickerStrip tickers={tickers} />}

      {/* ─── Hero ─── */}
      <section className="relative overflow-hidden bg-background">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-[600px] h-[400px] bg-primary/5 rounded-full blur-3xl -translate-y-1/2" />
          <div className="absolute bottom-0 right-1/4 w-[500px] h-[300px] bg-primary/3 rounded-full blur-3xl translate-y-1/2" />
        </div>
        <div className="max-w-7xl mx-auto px-4 py-20 md:py-32 relative">
          <motion.div initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.1 } } }} className="max-w-3xl">
            <motion.div variants={fadeUp(0)}>
              <Badge variant="secondary" className="mb-5 text-primary border-primary/20 bg-primary/10 text-xs">
                🔴 Live Market Data
              </Badge>
            </motion.div>
            <motion.h1 variants={fadeUp(0.05)} className="text-5xl md:text-7xl font-bold text-foreground leading-[1.1] mb-6">
              Professional crypto
              <br />
              <span className="text-primary">exchange platform</span>
            </motion.h1>
            <motion.p variants={fadeUp(0.1)} className="text-lg text-muted-foreground mb-8 max-w-xl leading-relaxed">
              Trade 196 pairs with live Binance data, institutional-grade security,
              and a matching engine built for serious traders.
            </motion.p>
            <motion.div variants={fadeUp(0.15)} className="flex flex-wrap gap-3">
              <Link href={isLoggedIn ? "/trade/BTCUSDT" : "/register"}>
                <Button size="lg" className="gap-2 h-11 px-6">
                  Start trading <ArrowRight size={15} />
                </Button>
              </Link>
              <Link href="/market">
                <Button size="lg" variant="outline" className="h-11 px-6">View markets</Button>
              </Link>
            </motion.div>
            <motion.div variants={fadeUp(0.2)} className="flex flex-wrap gap-6 mt-10 text-sm text-muted-foreground">
              {["Zero fake liquidity", "Real-time WebSocket feeds", "Enterprise matching engine"].map((f) => (
                <div key={f} className="flex items-center gap-1.5">
                  <CheckCircle size={13} className="text-primary flex-shrink-0" />
                  {f}
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ─── Stats ─── */}
      <section className="border-y border-border bg-card/40">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {ovLoading ? (
              Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-14 rounded-lg" />)
            ) : overview ? (
              [
                { label: "Total Markets", value: overview.totalMarkets?.toLocaleString() ?? "—", icon: Globe },
                { label: "24h Volume", value: `$${(parseFloat(overview.totalVolume24h ?? "0") / 1e9).toFixed(2)}B`, icon: BarChart2 },
                { label: "BTC Dominance", value: `${parseFloat(overview.btcDominance ?? "0").toFixed(1)}%`, icon: Activity },
                { label: "Market Sentiment", value: overview.marketSentiment ?? "—", icon: TrendingUp, color: (overview.marketSentiment as string) === "Bullish" ? "text-emerald-400" : "text-red-400" },
              ].map(({ label, value, icon: Icon, color }) => (
                <div key={label} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Icon size={16} className="text-primary" />
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">{label}</div>
                    <div className={cn("text-lg font-bold", color)}>{value}</div>
                  </div>
                </div>
              ))
            ) : null}
          </div>
        </div>
      </section>

      {/* ─── Live Prices + Gainers/Losers ─── */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <Section className="mb-10">
          <motion.div variants={fadeUp(0)} className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Live Markets</h2>
            <Link href="/market">
              <Button variant="ghost" size="sm" className="gap-1 text-primary">View all <ChevronRight size={13} /></Button>
            </Link>
          </motion.div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Main coin list */}
            <div className="lg:col-span-2 border border-border rounded-xl overflow-hidden bg-card/50">
              <div className="px-4 py-3 border-b border-border flex items-center gap-2 text-xs text-muted-foreground font-medium">
                <Flame size={13} className="text-orange-400" /> TRENDING
              </div>
              {tkLoading
                ? Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-14 mx-4 my-2 rounded" />)
                : tickers?.slice(0, 8).map((t: any, i: number) => <CoinRow key={t.symbol} ticker={t} rank={i + 1} />)
              }
            </div>

            {/* Gainers + Losers */}
            <div className="space-y-4">
              <div className="border border-border rounded-xl overflow-hidden bg-card/50">
                <div className="px-4 py-3 border-b border-border flex items-center gap-2 text-xs font-medium">
                  <TrendingUp size={13} className="text-emerald-400" />
                  <span className="text-emerald-400">Top Gainers</span>
                </div>
                {gainers?.slice(0, 5).map((t: any) => (
                  <Link key={t.symbol} href={`/trade/${t.symbol}`}>
                    <div className="flex items-center justify-between px-4 py-2.5 hover:bg-accent/50 cursor-pointer text-sm">
                      <span className="font-medium">{t.symbol.replace("USDT", "")}</span>
                      <PriceChange value={t.change24h} />
                    </div>
                  </Link>
                )) ?? Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-8 mx-3 my-1 rounded" />)}
              </div>
              <div className="border border-border rounded-xl overflow-hidden bg-card/50">
                <div className="px-4 py-3 border-b border-border flex items-center gap-2 text-xs font-medium">
                  <TrendingDown size={13} className="text-red-400" />
                  <span className="text-red-400">Top Losers</span>
                </div>
                {losers?.slice(0, 5).map((t: any) => (
                  <Link key={t.symbol} href={`/trade/${t.symbol}`}>
                    <div className="flex items-center justify-between px-4 py-2.5 hover:bg-accent/50 cursor-pointer text-sm">
                      <span className="font-medium">{t.symbol.replace("USDT", "")}</span>
                      <PriceChange value={t.change24h} />
                    </div>
                  </Link>
                )) ?? Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-8 mx-3 my-1 rounded" />)}
              </div>
            </div>
          </div>
        </Section>
      </section>

      {/* ─── Features ─── */}
      <section className="bg-card/30 border-y border-border py-20">
        <div className="max-w-7xl mx-auto px-4">
          <Section>
            <motion.div variants={fadeUp(0)} className="text-center mb-12">
              <Badge variant="secondary" className="mb-4 text-primary border-primary/20 bg-primary/10">Platform Features</Badge>
              <h2 className="text-3xl md:text-4xl font-bold mb-3">Built for professional traders</h2>
              <p className="text-muted-foreground max-w-xl mx-auto">Every feature designed to give you the edge in cryptocurrency markets.</p>
            </motion.div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {FEATURES.map((f, i) => (
                <motion.div key={f.title} variants={fadeUp(i * 0.05)} className="p-5 rounded-xl border border-border bg-card/80 hover:border-primary/30 transition-colors group">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                    <f.icon size={18} className="text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2">{f.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                </motion.div>
              ))}
            </div>
          </Section>
        </div>
      </section>

      {/* ─── Why Zebvix ─── */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <Section>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div variants={fadeUp(0)}>
              <Badge variant="secondary" className="mb-4 text-primary border-primary/20 bg-primary/10">Why Zebvix</Badge>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">An exchange built the right way</h2>
              <p className="text-muted-foreground leading-relaxed mb-8">
                Zebvix is designed with real enterprise architecture — no shortcuts, no fake data.
                Every system is production-grade, from the matching engine to the security layer.
              </p>
              <div className="space-y-3">
                {WHY.map((item) => (
                  <div key={item} className="flex items-start gap-2.5 text-sm">
                    <CheckCircle size={15} className="text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-muted-foreground">{item}</span>
                  </div>
                ))}
              </div>
            </motion.div>
            <motion.div variants={fadeUp(0.1)} className="grid grid-cols-2 gap-4">
              {[
                { icon: Shield, label: "Secure Auth", val: "JWT + Argon2" },
                { icon: Zap, label: "Order Speed", val: "< 1ms" },
                { icon: Globe, label: "Trading Pairs", val: "196 pairs" },
                { icon: Cpu, label: "Architecture", val: "Modular" },
                { icon: Eye, label: "Monitoring", val: "Real-time" },
                { icon: Award, label: "Code Quality", val: "Enterprise" },
              ].map(({ icon: Icon, label, val }) => (
                <div key={label} className="p-4 rounded-xl border border-border bg-card/50 text-center">
                  <Icon size={20} className="text-primary mx-auto mb-2" />
                  <div className="text-xs text-muted-foreground mb-0.5">{label}</div>
                  <div className="text-sm font-semibold">{val}</div>
                </div>
              ))}
            </motion.div>
          </div>
        </Section>
      </section>

      {/* ─── Security Section ─── */}
      <section className="bg-card/30 border-y border-border py-20">
        <div className="max-w-7xl mx-auto px-4">
          <Section>
            <motion.div variants={fadeUp(0)} className="text-center mb-12">
              <Badge variant="secondary" className="mb-4 text-primary border-primary/20 bg-primary/10">Security First</Badge>
              <h2 className="text-3xl md:text-4xl font-bold mb-3">Your assets, protected</h2>
              <p className="text-muted-foreground max-w-xl mx-auto">Multi-layer security architecture ensures your account and funds are always protected.</p>
            </motion.div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { icon: Lock, title: "Argon2 Hashing", desc: "Industry-leading password hashing resistant to brute force attacks." },
                { icon: Shield, title: "2FA Authentication", desc: "Google Authenticator and SMS OTP for double-layer account protection." },
                { icon: Eye, title: "Audit Logging", desc: "Every sensitive action logged with IP, timestamp, and user context." },
                { icon: Zap, title: "Rate Limiting", desc: "Intelligent rate limiting prevents automated attacks on API endpoints." },
              ].map((item, i) => (
                <motion.div key={item.title} variants={fadeUp(i * 0.05)} className="p-5 rounded-xl border border-border bg-card/80 text-center">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <item.icon size={20} className="text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2 text-sm">{item.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </Section>
        </div>
      </section>

      {/* ─── Roadmap ─── */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <Section>
          <motion.div variants={fadeUp(0)} className="text-center mb-12">
            <Badge variant="secondary" className="mb-4 text-primary border-primary/20 bg-primary/10">Roadmap</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-3">Our journey ahead</h2>
            <p className="text-muted-foreground">Building the future of decentralized finance, one milestone at a time.</p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {ROADMAP.map((stage, i) => (
              <motion.div key={stage.q} variants={fadeUp(i * 0.07)} className={cn(
                "p-5 rounded-xl border",
                stage.done ? "border-primary/40 bg-primary/5" : "border-border bg-card/50 opacity-70"
              )}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-primary font-mono">{stage.q}</span>
                  {stage.done && <CheckCircle size={14} className="text-primary" />}
                </div>
                <h3 className="font-semibold mb-3 text-sm">{stage.title}</h3>
                <ul className="space-y-1.5">
                  {stage.items.map((item) => (
                    <li key={item} className="flex items-center gap-2 text-xs text-muted-foreground">
                      <div className={cn("w-1 h-1 rounded-full flex-shrink-0", stage.done ? "bg-primary" : "bg-muted-foreground/30")} />
                      {item}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </Section>
      </section>

      {/* ─── Partners ─── */}
      <section className="border-y border-border bg-card/30 py-12">
        <div className="max-w-7xl mx-auto px-4">
          <Section>
            <motion.div variants={fadeIn(0)} className="text-center text-xs text-muted-foreground mb-8 uppercase tracking-widest">
              Powered by industry leaders
            </motion.div>
            <motion.div variants={fadeIn(0.05)} className="flex flex-wrap items-center justify-center gap-8">
              {PARTNERS.map((p) => (
                <div key={p} className="text-muted-foreground/50 text-sm font-semibold hover:text-muted-foreground transition-colors">{p}</div>
              ))}
            </motion.div>
          </Section>
        </div>
      </section>

      {/* ─── Download App ─── */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <Section>
          <div className="rounded-2xl border border-border bg-gradient-to-br from-primary/10 to-primary/5 p-8 md:p-12 flex flex-col md:flex-row items-center gap-8">
            <motion.div variants={fadeUp(0)} className="flex-1">
              <Badge variant="secondary" className="mb-4 text-primary border-primary/20 bg-primary/10">Mobile App</Badge>
              <h2 className="text-3xl font-bold mb-3">Trade anywhere, anytime</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">Download the Zebvix app and trade with the same professional tools on iOS and Android.</p>
              <div className="flex flex-wrap gap-3">
                <Link href="/downloads">
                  <Button className="gap-2 h-10">
                    <Smartphone size={15} /> Download Apps
                  </Button>
                </Link>
                <Link href="/register">
                  <Button variant="outline" className="gap-2 h-10">
                    <Download size={15} /> Get Started Free
                  </Button>
                </Link>
              </div>
            </motion.div>
            <motion.div variants={fadeUp(0.1)} className="flex gap-4">
              {[{ label: "iOS App", sub: "App Store" }, { label: "Android", sub: "Google Play" }, { label: "Desktop", sub: "Windows / Mac" }].map((p) => (
                <div key={p.label} className="text-center p-4 rounded-xl border border-primary/20 bg-card/50 min-w-[80px]">
                  <Smartphone size={20} className="text-primary mx-auto mb-2" />
                  <div className="text-xs font-semibold">{p.label}</div>
                  <div className="text-[10px] text-muted-foreground">{p.sub}</div>
                </div>
              ))}
            </motion.div>
          </div>
        </Section>
      </section>

      {/* ─── FAQ ─── */}
      <section className="bg-card/30 border-y border-border py-20">
        <div className="max-w-3xl mx-auto px-4">
          <Section>
            <motion.div variants={fadeUp(0)} className="text-center mb-10">
              <Badge variant="secondary" className="mb-4 text-primary border-primary/20 bg-primary/10">FAQ</Badge>
              <h2 className="text-3xl font-bold mb-2">Frequently asked questions</h2>
              <p className="text-muted-foreground text-sm">Everything you need to know about Zebvix Exchange.</p>
            </motion.div>
            <motion.div variants={fadeUp(0.05)}>
              <Accordion type="single" collapsible className="space-y-2">
                {FAQS.map((faq, i) => (
                  <AccordionItem key={i} value={`faq-${i}`} className="border border-border rounded-lg px-4 bg-card/50">
                    <AccordionTrigger className="text-sm font-medium py-4 hover:no-underline">{faq.q}</AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground pb-4 leading-relaxed">{faq.a}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </motion.div>
          </Section>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="max-w-7xl mx-auto px-4 py-20 text-center">
        <Section>
          <motion.div variants={fadeUp(0)}>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to start trading?</h2>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">Join thousands of traders on the most professional crypto exchange platform.</p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Link href="/register">
                <Button size="lg" className="gap-2 h-11 px-8">Create free account <ArrowRight size={15} /></Button>
              </Link>
              <Link href="/market">
                <Button size="lg" variant="outline" className="h-11 px-8">Explore markets</Button>
              </Link>
            </div>
          </motion.div>
        </Section>
      </section>

      {/* ─── Footer ─── */}
      <footer className="border-t border-border bg-card/50">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-10">
            <div className="col-span-2">
              <div className="flex items-center gap-2 mb-4">
                <Activity size={18} className="text-primary" />
                <span className="text-lg font-bold tracking-tight">ZEBVIX</span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4 max-w-xs">
                Professional cryptocurrency exchange platform with enterprise-grade security and real-time market data.
              </p>
              <div className="flex gap-3">
                {[Twitter, Github, MessageCircle, Mail].map((Icon, i) => (
                  <button key={i} className="w-8 h-8 rounded-lg border border-border bg-card/50 flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/40 transition-colors">
                    <Icon size={14} />
                  </button>
                ))}
              </div>
            </div>
            {[
              { title: "Products", links: [["Spot Trading", "/trade/BTCUSDT"], ["Futures", "/futures"], ["Earn", "/earn"], ["Markets", "/market"]] },
              { title: "Account", links: [["Dashboard", "/dashboard"], ["Wallet", "/wallet"], ["Profile", "/profile"], ["Security", "/security"]] },
              { title: "Support", links: [["Help Center", "/help-center"], ["Support", "/support"], ["Downloads", "/downloads"], ["Announcements", "/announcements"]] },
            ].map((col) => (
              <div key={col.title}>
                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">{col.title}</div>
                <div className="space-y-2.5">
                  {col.links.map(([label, href]) => (
                    <Link key={href} href={href}>
                      <div className="text-sm text-muted-foreground hover:text-foreground cursor-pointer transition-colors">{label}</div>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="border-t border-border pt-6 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-muted-foreground/60">
            <div>© {new Date().getFullYear()} Zebvix Exchange. All rights reserved.</div>
            <div className="flex gap-4">
              <Link href="/help-center"><span className="hover:text-foreground cursor-pointer transition-colors">Privacy Policy</span></Link>
              <Link href="/help-center"><span className="hover:text-foreground cursor-pointer transition-colors">Terms of Service</span></Link>
              <Link href="/help-center"><span className="hover:text-foreground cursor-pointer transition-colors">Risk Disclosure</span></Link>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
              All systems operational
            </div>
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes ticker {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}
