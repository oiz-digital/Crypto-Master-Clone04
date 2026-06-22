import { ReactNode, useState, useRef, useEffect } from "react";
import { Link, useLocation } from "wouter";
import {
  Activity, Bell, ChevronDown, LayoutDashboard, LogOut, Menu,
  Shield, TrendingUp, User, Wallet, X, Zap, Coins, Megaphone,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useGetNotifications } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

const TRADE_LINKS = [
  { href: "/trade/BTCUSDT", label: "BTC/USDT" },
  { href: "/trade/ETHUSDT", label: "ETH/USDT" },
  { href: "/trade/BNBUSDT", label: "BNB/USDT" },
  { href: "/market", label: "All Markets →" },
];

function NavLink({ href, label, exact }: { href: string; label: string; exact?: boolean }) {
  const [location] = useLocation();
  const active = exact ? location === href : location.startsWith(href);
  return (
    <Link href={href}>
      <span className={cn(
        "text-sm font-medium transition-colors cursor-pointer px-1",
        active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
      )}>{label}</span>
    </Link>
  );
}

function TradeDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const [location] = useLocation();
  const active = location.startsWith("/trade");

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        className={cn("flex items-center gap-0.5 text-sm font-medium transition-colors",
          active ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
        onClick={() => setOpen(v => !v)}
      >
        Trade <ChevronDown size={12} className={cn("transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-2 w-40 bg-card border border-border rounded-lg shadow-xl py-1 z-50">
          {TRADE_LINKS.map(l => (
            <Link key={l.href} href={l.href}>
              <div className="px-3 py-2 text-sm hover:bg-accent cursor-pointer" onClick={() => setOpen(false)}>
                {l.label}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function UserMenu({ user, logout, unread }: { user: any; logout: () => void; unread: number }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const initials = ((user?.firstName?.[0] ?? "") + (user?.lastName?.[0] ?? "")).toUpperCase() || user?.email?.[0]?.toUpperCase() || "U";

  return (
    <div className="relative" ref={ref}>
      <button
        className="flex items-center gap-2 hover:bg-accent rounded-md px-2 py-1.5 transition-colors"
        onClick={() => setOpen(v => !v)}
      >
        <div className="w-7 h-7 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-xs font-bold text-primary">
          {initials}
        </div>
        <ChevronDown size={12} className="text-muted-foreground" />
      </button>
      {open && (
        <div className="absolute top-full right-0 mt-2 w-52 bg-card border border-border rounded-lg shadow-xl py-1 z-50">
          <div className="px-3 py-2.5 border-b border-border">
            <div className="text-sm font-medium">{user?.firstName} {user?.lastName}</div>
            <div className="text-xs text-muted-foreground truncate">{user?.email}</div>
          </div>
          {[
            { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
            { href: "/wallet", icon: Wallet, label: "Wallet" },
            { href: "/notifications", icon: Bell, label: "Notifications", badge: unread },
            { href: "/profile", icon: User, label: "Profile" },
          ].map(({ href, icon: Icon, label, badge }) => (
            <Link key={href} href={href}>
              <div className="flex items-center justify-between px-3 py-2 text-sm hover:bg-accent cursor-pointer" onClick={() => setOpen(false)}>
                <div className="flex items-center gap-2"><Icon size={14} className="text-muted-foreground" />{label}</div>
                {badge != null && badge > 0 && <Badge className="h-4 px-1 text-[10px] bg-primary text-primary-foreground">{badge > 99 ? "99+" : badge}</Badge>}
              </div>
            </Link>
          ))}
          {user?.role === "admin" && (
            <Link href="/admin">
              <div className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent cursor-pointer text-primary" onClick={() => setOpen(false)}>
                <Shield size={14} /> Admin Panel
              </div>
            </Link>
          )}
          <div className="border-t border-border mt-1">
            <button
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-400 hover:bg-accent cursor-pointer"
              onClick={() => { setOpen(false); logout(); }}
            >
              <LogOut size={14} /> Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function AppLayout({ children, fullWidth = false }: { children: ReactNode; fullWidth?: boolean }) {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: notifications } = useGetNotifications({ limit: 50 });
  const unreadCount = notifications?.filter((n: any) => !n.read).length ?? 0;
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="flex items-center h-14 px-4 gap-6 max-w-[1600px] mx-auto w-full">
          <Link href="/">
            <div className="flex items-center gap-1.5 cursor-pointer flex-shrink-0">
              <Activity size={18} className="text-primary" />
              <span className="text-base font-bold tracking-tight">ZEBVIX</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-5 flex-1">
            <TradeDropdown />
            <NavLink href="/futures" label="Futures" />
            <NavLink href="/earn" label="Earn" />
            <NavLink href="/market" label="Markets" />
            <NavLink href="/announcements" label="News" />
          </nav>

          <div className="hidden md:flex items-center gap-2 ml-auto">
            {isAuthenticated ? (
              <>
                <Link href="/notifications">
                  <button className="relative p-2 rounded-md hover:bg-accent text-muted-foreground hover:text-foreground transition-colors">
                    <Bell size={16} />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 w-4 h-4 bg-primary text-[9px] text-primary-foreground rounded-full flex items-center justify-center font-bold">
                        {unreadCount > 9 ? "9+" : unreadCount}
                      </span>
                    )}
                  </button>
                </Link>
                <UserMenu user={user} logout={logout} unread={unreadCount} />
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm" className="h-8 text-sm">Log In</Button>
                </Link>
                <Link href="/register">
                  <Button size="sm" className="h-8 text-sm">Sign Up</Button>
                </Link>
              </>
            )}
          </div>

          <button className="md:hidden ml-auto p-2" onClick={() => setMobileOpen(v => !v)}>
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-background pt-14">
          <nav className="p-4 space-y-1">
            {[
              { href: "/trade/BTCUSDT", icon: TrendingUp, label: "Trade" },
              { href: "/futures", icon: Zap, label: "Futures" },
              { href: "/earn", icon: Coins, label: "Earn" },
              { href: "/market", icon: Activity, label: "Markets" },
              { href: "/announcements", icon: Megaphone, label: "News" },
              ...(isAuthenticated ? [
                { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
                { href: "/wallet", icon: Wallet, label: "Wallet" },
                { href: "/notifications", icon: Bell, label: "Notifications" },
                { href: "/profile", icon: User, label: "Profile" },
              ] : []),
            ].map(({ href, icon: Icon, label }) => (
              <Link key={href} href={href}>
                <div className={cn("flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium cursor-pointer",
                  location === href ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-accent"
                )} onClick={() => setMobileOpen(false)}>
                  <Icon size={16} />{label}
                </div>
              </Link>
            ))}
            <div className="pt-4 border-t border-border">
              {isAuthenticated ? (
                <button className="flex items-center gap-3 px-3 py-2.5 text-sm text-red-400 w-full" onClick={() => { setMobileOpen(false); logout(); }}>
                  <LogOut size={16} /> Sign out
                </button>
              ) : (
                <div className="flex gap-2">
                  <Link href="/login"><Button variant="outline" className="flex-1" onClick={() => setMobileOpen(false)}>Log In</Button></Link>
                  <Link href="/register"><Button className="flex-1" onClick={() => setMobileOpen(false)}>Sign Up</Button></Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}

      <main className={cn("flex-1", !fullWidth && "max-w-[1600px] mx-auto w-full")}>
        {children}
      </main>

      {!fullWidth && <Footer />}
    </div>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-border bg-card/30 mt-12">
      <div className="max-w-[1600px] mx-auto px-6 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-1.5 mb-4">
              <Activity size={16} className="text-primary" />
              <span className="font-bold">ZEBVIX</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed mb-3">Professional crypto exchange with 196 trading pairs, live market data, and institutional-grade security.</p>
            <div className="text-[10px] text-muted-foreground/50">© {new Date().getFullYear()} Zebvix Exchange</div>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Products</div>
            {[["Trade", "/trade/BTCUSDT"], ["Futures", "/futures"], ["Earn", "/earn"], ["Markets", "/market"]].map(([l, h]) => (
              <Link key={h} href={h}><div className="text-sm text-muted-foreground hover:text-foreground cursor-pointer py-1 transition-colors">{l}</div></Link>
            ))}
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Account</div>
            {[["Dashboard", "/dashboard"], ["Wallet", "/wallet"], ["Profile", "/profile"], ["Notifications", "/notifications"]].map(([l, h]) => (
              <Link key={h} href={h}><div className="text-sm text-muted-foreground hover:text-foreground cursor-pointer py-1 transition-colors">{l}</div></Link>
            ))}
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Support</div>
            {[["Announcements", "/announcements"], ["Security", "/profile"], ["Terms of Service", "#"], ["Privacy Policy", "#"]].map(([l, h]) => (
              <Link key={l} href={h}><div className="text-sm text-muted-foreground hover:text-foreground cursor-pointer py-1 transition-colors">{l}</div></Link>
            ))}
          </div>
        </div>
        <div className="border-t border-border pt-4 flex flex-col md:flex-row items-center justify-between gap-2">
          <div className="text-xs text-muted-foreground/50">Trading cryptocurrencies involves significant risk. Past performance is not indicative of future results.</div>
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
            <span className="text-xs text-muted-foreground">All systems operational</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background flex">
      <div className="hidden lg:flex flex-col w-96 bg-card border-r border-border p-8">
        <Link href="/">
          <div className="flex items-center gap-2 mb-12 cursor-pointer">
            <Activity size={22} className="text-primary" />
            <span className="text-xl font-bold tracking-tight">ZEBVIX</span>
          </div>
        </Link>
        <div className="flex-1 flex flex-col justify-center">
          <h2 className="text-2xl font-bold text-foreground mb-3">Professional crypto trading</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-8">
            Access 196 trading pairs with live market data, portfolio tracking, and institutional-grade security.
          </p>
          <div className="space-y-3">
            {["Live prices from 100+ markets", "Secure JWT authentication", "Portfolio wallet management", "Real-time notifications"].map((f) => (
              <div key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="w-1 h-1 rounded-full bg-primary flex-shrink-0" />{f}
              </div>
            ))}
          </div>
        </div>
        <p className="text-xs text-muted-foreground/50">© {new Date().getFullYear()} Zebvix Exchange</p>
      </div>
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <Link href="/">
            <div className="flex items-center gap-2 mb-8 lg:hidden cursor-pointer">
              <Activity size={20} className="text-primary" />
              <span className="text-lg font-bold tracking-tight">ZEBVIX</span>
            </div>
          </Link>
          {children}
        </div>
      </div>
    </div>
  );
}
