import { ReactNode } from "react";
import { Link, useLocation, Redirect } from "wouter";
import {
  LayoutDashboard, Users, Activity, Server, ListTodo,
  ScrollText, Megaphone, Settings, Wallet, Shield, LogOut, ChevronRight,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const ADMIN_NAV = [
  { href: "/admin/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/admin/users", icon: Users, label: "Users" },
  { href: "/admin/wallets", icon: Wallet, label: "Wallets" },
  { href: "/admin/health", icon: Server, label: "System Health" },
  { href: "/admin/queues", icon: ListTodo, label: "Queues" },
  { href: "/admin/logs", icon: ScrollText, label: "Audit Logs" },
  { href: "/admin/announcements", icon: Megaphone, label: "Announcements" },
  { href: "/admin/settings", icon: Settings, label: "Settings" },
];

function AdminNavItem({ href, icon: Icon, label }: { href: string; icon: typeof LayoutDashboard; label: string }) {
  const [location] = useLocation();
  const active = location === href || location.startsWith(href + "/");
  return (
    <Link href={href}>
      <div className={cn(
        "flex items-center gap-2.5 px-3 py-2 rounded text-sm font-medium transition-colors cursor-pointer",
        active ? "bg-primary/15 text-primary border border-primary/25" : "text-muted-foreground hover:text-foreground hover:bg-accent",
      )}>
        <Icon size={15} className={active ? "text-primary" : ""} />
        <span className="flex-1">{label}</span>
        {active && <ChevronRight size={12} className="text-primary/50" />}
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
      <div className="flex flex-col w-56 flex-shrink-0 border-r border-border bg-card">
        <div className="flex items-center gap-2 px-4 py-4 border-b border-border">
          <Shield size={16} className="text-primary" />
          <span className="text-sm font-bold tracking-tight text-foreground">ZEBVIX ADMIN</span>
        </div>

        <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
          {ADMIN_NAV.map((item) => (
            <AdminNavItem key={item.href} {...item} />
          ))}
        </nav>

        <div className="p-2 border-t border-border">
          <Separator className="mb-2" />
          <div className="px-3 py-1 text-xs text-muted-foreground/60 truncate mb-1">{user.email}</div>
          <Link href="/dashboard">
            <div className="flex items-center gap-2 px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer rounded hover:bg-accent transition-colors mb-1">
              <Activity size={12} />
              User View
            </div>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2 text-muted-foreground hover:text-destructive text-xs"
            onClick={logout}
          >
            <LogOut size={12} />
            Sign out
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto min-w-0">
        {children}
      </div>
    </div>
  );
}
