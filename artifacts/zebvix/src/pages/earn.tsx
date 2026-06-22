import { useState } from "react";
import { Link } from "wouter";
import { AppLayout } from "@/components/layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Coins, Lock, Zap, TrendingUp, ArrowRight, Shield, Clock, Star } from "lucide-react";
import { cn } from "@/lib/utils";

type EarnTab = "flexible" | "locked" | "launchpool";

const FLEXIBLE_PRODUCTS = [
  { coin: "USDT", name: "Tether", apy: "5.20", minAmount: "1", icon: "🟢", tvl: "$2.4B", hot: true },
  { coin: "USDC", name: "USD Coin", apy: "4.80", minAmount: "1", icon: "🔵", tvl: "$1.1B" },
  { coin: "BTC", name: "Bitcoin", apy: "1.50", minAmount: "0.001", icon: "🟡", tvl: "$890M", hot: true },
  { coin: "ETH", name: "Ethereum", apy: "2.80", minAmount: "0.01", icon: "🔷", tvl: "$650M" },
  { coin: "BNB", name: "BNB", apy: "3.20", minAmount: "0.1", icon: "🟠", tvl: "$320M" },
  { coin: "SOL", name: "Solana", apy: "6.10", minAmount: "0.5", icon: "🟣", tvl: "$240M", hot: true },
];

const LOCKED_PRODUCTS = [
  { coin: "BTC", name: "Bitcoin", apy: "4.50", duration: "30", minAmount: "0.001", icon: "🟡", tvl: "$1.2B" },
  { coin: "ETH", name: "Ethereum", apy: "5.80", duration: "60", minAmount: "0.01", icon: "🔷", tvl: "$780M", hot: true },
  { coin: "BNB", name: "BNB", apy: "7.20", duration: "90", minAmount: "0.1", icon: "🟠", tvl: "$430M" },
  { coin: "USDT", name: "Tether", apy: "8.50", duration: "30", minAmount: "100", icon: "🟢", tvl: "$3.1B", hot: true },
  { coin: "USDC", name: "USD Coin", apy: "7.90", duration: "60", minAmount: "100", icon: "🔵", tvl: "$1.6B" },
  { coin: "SOL", name: "Solana", apy: "9.20", duration: "90", minAmount: "1", icon: "🟣", tvl: "$180M" },
];

const LAUNCHPOOL = [
  { coin: "NEW", name: "New Protocol", apy: "120–240", stakeWith: "BNB", end: "7 days left", icon: "🆕", tvl: "$45M", hot: true },
  { coin: "DEFI", name: "DeFi Token", apy: "80–160", stakeWith: "BNB", end: "14 days left", icon: "💎", tvl: "$72M" },
  { coin: "META", name: "MetaVerse", apy: "40–90", stakeWith: "USDT", end: "21 days left", icon: "🌐", tvl: "$38M" },
];

function ProductCard({ coin, name, apy, duration, minAmount, icon, tvl, hot, mode }: any) {
  const { toast } = { toast: (x: any) => {} };
  return (
    <div className={cn("border border-border rounded-xl p-5 bg-card/20 hover:bg-card/40 transition-all hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 flex flex-col gap-4 relative overflow-hidden")}>
      {hot && (
        <div className="absolute top-3 right-3">
          <Badge className="bg-red-500/10 text-red-400 border-red-500/20 border text-[10px] gap-1"><Star size={9} fill="currentColor" />HOT</Badge>
        </div>
      )}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-muted/50 flex items-center justify-center text-xl">{icon}</div>
        <div>
          <div className="font-semibold">{coin}</div>
          <div className="text-xs text-muted-foreground">{name}</div>
        </div>
      </div>
      <div>
        <div className="text-2xl font-bold text-emerald-400">{apy}%</div>
        <div className="text-xs text-muted-foreground">Est. APY</div>
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="bg-muted/20 rounded-md p-2">
          <div className="text-muted-foreground">Min. Amount</div>
          <div className="font-medium mt-0.5">{minAmount} {coin}</div>
        </div>
        {duration && (
          <div className="bg-muted/20 rounded-md p-2">
            <div className="text-muted-foreground">Duration</div>
            <div className="font-medium mt-0.5">{duration} Days</div>
          </div>
        )}
        {tvl && (
          <div className="bg-muted/20 rounded-md p-2 col-span-1">
            <div className="text-muted-foreground">TVL</div>
            <div className="font-medium mt-0.5">{tvl}</div>
          </div>
        )}
      </div>
      <Button className="w-full mt-auto" size="sm">
        Subscribe <ArrowRight size={13} className="ml-1" />
      </Button>
    </div>
  );
}

export default function EarnPage() {
  const [tab, setTab] = useState<EarnTab>("flexible");

  return (
    <AppLayout>
      <div className="px-4 md:px-6 py-6 max-w-[1400px] mx-auto space-y-8">
        {/* Hero */}
        <div className="relative rounded-2xl overflow-hidden border border-border bg-gradient-to-br from-emerald-500/5 via-background to-background p-8 md:p-12">
          <div className="relative z-10">
            <Badge variant="secondary" className="mb-4 bg-emerald-500/10 text-emerald-400 border-emerald-500/20">Crypto Earn</Badge>
            <h1 className="text-3xl md:text-4xl font-extrabold mb-3 tracking-tight">
              Make Your Crypto<br />Work for You
            </h1>
            <p className="text-muted-foreground max-w-lg mb-6">
              Earn passive income on your idle crypto. Flexible savings, locked staking, and exclusive Launchpool rewards with industry-leading APYs.
            </p>
            <div className="flex gap-4 flex-wrap">
              <div className="text-center">
                <div className="text-2xl font-bold text-emerald-400">9.2%</div>
                <div className="text-xs text-muted-foreground">Max APY</div>
              </div>
              <div className="w-px bg-border" />
              <div className="text-center">
                <div className="text-2xl font-bold">$8.5B+</div>
                <div className="text-xs text-muted-foreground">Total Value Locked</div>
              </div>
              <div className="w-px bg-border" />
              <div className="text-center">
                <div className="text-2xl font-bold">50+</div>
                <div className="text-xs text-muted-foreground">Supported Assets</div>
              </div>
            </div>
          </div>
          <div className="absolute right-8 top-8 hidden lg:block opacity-10">
            <Coins size={160} className="text-emerald-400" />
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { icon: Zap, title: "Flexible Savings", body: "Deposit and withdraw anytime. Earn daily interest on your idle assets.", color: "text-yellow-400 bg-yellow-400/10" },
            { icon: Lock, title: "Locked Staking", body: "Lock assets for 30–90 days to earn higher APY with guaranteed returns.", color: "text-blue-400 bg-blue-400/10" },
            { icon: TrendingUp, title: "Launchpool", body: "Stake BNB or USDT to earn free tokens from new project launches.", color: "text-primary bg-primary/10" },
          ].map(({ icon: Icon, title, body, color }) => (
            <div key={title} className="border border-border rounded-xl p-5 bg-card/20 flex gap-4">
              <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0", color)}>
                <Icon size={18} />
              </div>
              <div>
                <h3 className="font-semibold mb-1">{title}</h3>
                <p className="text-sm text-muted-foreground">{body}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Products */}
        <div>
          <div className="flex items-center justify-between mb-5">
            <div className="flex gap-1 bg-muted/30 rounded-lg p-1">
              {(["flexible", "locked", "launchpool"] as EarnTab[]).map(t => (
                <button key={t} onClick={() => setTab(t)} className={cn("px-4 py-2 text-sm rounded-md capitalize font-medium transition-colors", tab === t ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
                  {t === "launchpool" ? "🚀 Launchpool" : t === "flexible" ? "⚡ Flexible" : "🔒 Locked"}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Shield size={12} />
              <span>Protected by Insurance Fund</span>
            </div>
          </div>

          {tab === "flexible" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {FLEXIBLE_PRODUCTS.map(p => <ProductCard key={p.coin} {...p} mode="flexible" />)}
            </div>
          )}
          {tab === "locked" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {LOCKED_PRODUCTS.map(p => <ProductCard key={p.coin} {...p} mode="locked" />)}
            </div>
          )}
          {tab === "launchpool" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {LAUNCHPOOL.map(p => (
                <div key={p.coin} className="border border-border rounded-xl p-5 bg-card/20 hover:bg-card/40 transition-all hover:border-primary/30 relative overflow-hidden flex flex-col gap-4">
                  <div className="absolute top-3 right-3">
                    <Badge className="bg-primary/10 text-primary border-primary/20 border text-[10px]">🚀 LIVE</Badge>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-muted/50 flex items-center justify-center text-xl">{p.icon}</div>
                    <div>
                      <div className="font-semibold">{p.coin}</div>
                      <div className="text-xs text-muted-foreground">{p.name}</div>
                    </div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-primary">{p.apy}%</div>
                    <div className="text-xs text-muted-foreground">Est. APY Range</div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-muted/20 rounded-md p-2">
                      <div className="text-muted-foreground">Stake With</div>
                      <div className="font-medium mt-0.5">{p.stakeWith}</div>
                    </div>
                    <div className="bg-muted/20 rounded-md p-2">
                      <div className="text-muted-foreground">Ends In</div>
                      <div className="font-medium mt-0.5 text-yellow-400">{p.end}</div>
                    </div>
                    <div className="bg-muted/20 rounded-md p-2 col-span-2">
                      <div className="text-muted-foreground">Total Staked</div>
                      <div className="font-medium mt-0.5">{p.tvl}</div>
                    </div>
                  </div>
                  <Button className="w-full mt-auto" size="sm">
                    Stake Now <ArrowRight size={13} className="ml-1" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bottom CTA */}
        <div className="border border-border rounded-xl p-6 bg-card/20 flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-lg mb-1">Start Earning Today</h3>
            <p className="text-sm text-muted-foreground">Log in or create an account to access all earn products.</p>
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <Link href="/login"><Button variant="outline">Log In</Button></Link>
            <Link href="/register"><Button className="gap-1.5"><Coins size={14} /> Sign Up Free</Button></Link>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
