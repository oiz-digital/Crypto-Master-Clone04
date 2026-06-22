import { ReactNode, useState } from "react";
import { Link, useLocation, Redirect } from "wouter";
import {
  LayoutDashboard, Users, Activity, Server, ListTodo,
  ScrollText, Megaphone, Settings, Wallet, Shield, LogOut, ChevronRight,
  BarChart2, DollarSign, Flag, Bell, FileText, TrendingUp, ArrowUpDown,
  Coins, ChevronDown,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

interface NavItem {
  href: string;
  icon: typeof LayoutDashboard;
  label: string;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const ADMIN_NAV_GROUPS: NavGroup[] = [
  {
    title: "Overview",
    items: [
      { href: "/admin/dashboard", icon: LayoutDashboard, label: "Dashboard" },
      { href: "/admin/analytics", icon: BarChart2, label: "Analytics" },
      { href: "/admin/finance", icon: DollarSign, label: "Finance" },
    ],
  },
  {
    title: "Exchange",
    items: [
      { href: "/admin/users", icon: Users, label: "Users" },
      { href: "/admin/markets", icon: Coins, label: "Markets" },
      { href: "/admin/wallets", icon: Wallet, label: "Wallets" },
      { href: "/admin/orders", icon: ArrowUpDown, label: "Orders" },
      { href: "/admin/trades", icon: TrendingUp, label: "Trades" },
    ],
  },
  {
    title: "Content",
    items: [
      { href: "/admin/announcements", icon: Megaphone, label: "Announcements" },
      { href: "/admin/notifications", icon: Bell, label: "Notifications" },
      { href: "/admin/cms", icon: FileText, label: "CMS" },
    ],
  },
  {
    title: "System",
    items: [
      { href: "/admin/feature-flags", icon: Flag, label: "Feature Flags" },
      { href: "/admin/health", icon: Server, label: "System Health" },
      { href: "/admin/queues", icon: ListTodo, label: "Queues" },
      { href: "/admin/logs", icon: ScrollText, label: "Audit Logs" },
      { href: "/admin/settings", icon: Settings, label: "Settings" },
    ],
  },
];

function AdminNavItem({ href, icon: Icon, label }: NavItem) {
  const [location] = useLocation();
  const active = location === href || (href !== "/admin/dashboard" && location.startsWith(href + "/"));
  return (
    <Link href={href}>
      <div className={cn(
        "flex items-center gap-2.5 px-3 py-1.5 rounded text-sm font-medium transition-colors cursor-pointer",
        active
          ? "bg-primary/15 text-primary border border-primary/25"
          : "text-muted-foreground hover:text-foreground hover:bg-accent",
      )}>
        <Icon size={13} className={active ? "text-primary" : ""} />
        <span className="flex-1 text-xs">{label}</span>
        {active && <ChevronRight size={11} className="text-primary/50" />}
      </div>
    </Link>
  );
}

export function AdminLayout({ children }: { children: ReactNode }) {
  const { user, logout, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return <Redirect to="/login" />;
  if (user.role !== "admin") return <Redirect to="/dashboard" />;

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <div className="flex flex-col w-52 flex-shrink-0 border-r border-border bg-card">
        {/* Logo */}
        <div className="flex items-center gap-2 px-4 py-3.5 border-b border-border">
          <Shield size={14} className="text-primary" />
          <span className="text-xs font-bold tracking-tight text-foreground uppercase">Zebvix Admin</span>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-2 overflow-y-auto space-y-4">
          {ADMIN_NAV_GROUPS.map((group) => (
            <div key={group.title}>
              <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/50 mb-1">
                {group.title}
              </div>
              <div className="space-y-0.5">
                {group.items.map((item) => (
                  <AdminNavItem key={item.href} {...item} />
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-2 border-t border-border">
          <div className="px-3 py-1 text-[10px] text-muted-foreground/60 truncate mb-1">{user.email}</div>
          <Link href="/dashboard">
            <div className="flex items-center gap-2 px-3 py-1.5 text-[11px] text-muted-foreground hover:text-foreground cursor-pointer rounded hover:bg-accent transition-colors mb-0.5">
              <Activity size={11} />
              User View
            </div>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2 text-muted-foreground hover:text-destructive text-[11px] h-7"
            onClick={logout}
          >
            <LogOut size={11} />
            Sign out
          </Button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-y-auto min-w-0">
        {children}
      </div>
    </div>
  );
}
