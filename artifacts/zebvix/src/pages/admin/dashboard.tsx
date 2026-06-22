import {
  useAdminGetDashboard, useAdminGetSystemHealth,
  getAdminGetSystemHealthQueryKey,
} from "@workspace/api-client-react";
import { AdminLayout } from "./layout";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Users, UserX, Activity, TrendingUp, Clock, Database, Server } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

function StatCard({ icon: Icon, label, value, sub }: {
  icon: typeof Users; label: string; value: string | number; sub?: string;
}) {
  return (
    <div className="border border-border rounded-lg p-4 bg-card">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{label}</span>
        <div className="w-7 h-7 rounded-md bg-primary/10 flex items-center justify-center">
          <Icon size={14} className="text-primary" />
        </div>
      </div>
      <div className="text-2xl font-bold font-mono">{value}</div>
      {sub && <div className="text-xs text-muted-foreground mt-1">{sub}</div>}
    </div>
  );
}

export default function AdminDashboardPage() {
  const { data: dashboard, isLoading } = useAdminGetDashboard();
  const { data: health } = useAdminGetSystemHealth({
    query: {
      queryKey: getAdminGetSystemHealthQueryKey(),
      refetchInterval: 15000,
    },
  });

  const apiStatus = health?.api ?? "unknown";
  const dbStatus = health?.database ?? "unknown";
  const healthy = apiStatus === "up" && dbStatus === "up";
  const uptime = health?.uptime ?? 0;

  return (
    <AdminLayout>
      <div className="p-6 space-y-6 max-w-6xl mx-auto">
        <div>
          <h1 className="text-xl font-bold">Admin Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Platform overview and system status</p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-lg" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard icon={Users} label="Total Users" value={dashboard?.totalUsers ?? 0} />
            <StatCard icon={Activity} label="Active Users" value={dashboard?.activeUsers ?? 0} sub="Currently active" />
            <StatCard icon={UserX} label="Banned" value={dashboard?.bannedUsers ?? 0} />
            <StatCard icon={TrendingUp} label="New Today" value={dashboard?.newUsersToday ?? 0} sub={`${dashboard?.newUsersThisWeek ?? 0} this week`} />
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-4">
          <div className="md:col-span-1 border border-border rounded-lg bg-card overflow-hidden">
            <div className="px-4 py-3 border-b border-border flex items-center gap-2">
              <Activity size={13} className="text-primary" />
              <span className="text-sm font-medium">System Health</span>
              {health && (
                <Badge variant="secondary" className={cn("ml-auto text-[10px] h-4 px-1.5",
                  healthy ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 border" : "bg-yellow-500/10 text-yellow-400"
                )}>
                  {healthy ? "healthy" : "degraded"}
                </Badge>
              )}
            </div>
            <div className="p-4 space-y-3">
              {health ? (
                <>
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 text-muted-foreground"><Database size={12} /> Database</div>
                    <span className={cn("font-mono capitalize", dbStatus === "up" ? "text-emerald-400" : "text-red-400")}>{dbStatus}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 text-muted-foreground"><Server size={12} /> API</div>
                    <span className={cn("font-mono capitalize", apiStatus === "up" ? "text-emerald-400" : "text-red-400")}>{apiStatus}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 text-muted-foreground"><Clock size={12} /> Uptime</div>
                    <span className="font-mono text-foreground">{Math.floor(uptime / 3600)}h {Math.floor((uptime % 3600) / 60)}m</span>
                  </div>
                  {health.version && (
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 text-muted-foreground"><Activity size={12} /> Version</div>
                      <span className="font-mono text-foreground">{health.version}</span>
                    </div>
                  )}
                </>
              ) : (
                <div className="space-y-2">
                  {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-4 rounded" />)}
                </div>
              )}
            </div>
          </div>

          <div className="md:col-span-2 border border-border rounded-lg bg-card overflow-hidden">
            <div className="px-4 py-3 border-b border-border flex items-center gap-2">
              <Activity size={13} className="text-primary" />
              <span className="text-sm font-medium">Recent Activity</span>
            </div>
            <div className="divide-y divide-border">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="px-4 py-2.5 flex items-center gap-3">
                    <Skeleton className="h-7 w-7 rounded-full" />
                    <div className="flex-1"><Skeleton className="h-3 w-32 mb-1" /><Skeleton className="h-3 w-20" /></div>
                  </div>
                ))
              ) : dashboard?.recentActivity?.length ? (
                dashboard.recentActivity.slice(0, 6).map((log: any) => (
                  <div key={log.id} className="px-4 py-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary">
                        A
                      </div>
                      <div>
                        <div className="text-xs font-medium font-mono">{log.action}</div>
                        <div className="text-[10px] text-muted-foreground">
                          {log.targetId ? `Target: ${String(log.targetId).slice(0, 8)}…` : "System"}
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                      {log.createdAt ? formatDistanceToNow(new Date(log.createdAt), { addSuffix: true }) : ""}
                    </span>
                  </div>
                ))
              ) : (
                <div className="px-4 py-12 text-center text-sm text-muted-foreground">No recent activity</div>
              )}
            </div>

            <div className="p-4 border-t border-border grid grid-cols-3 gap-3">
              {[
                { label: "KYC Pending", value: dashboard?.pendingKyc ?? 0 },
                { label: "24h Volume", value: dashboard?.totalVolume24h ? `$${parseFloat(dashboard.totalVolume24h).toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 1 })}` : "$0" },
                { label: "New This Week", value: dashboard?.newUsersThisWeek ?? 0 },
              ].map(({ label, value }) => (
                <div key={label} className="text-center">
                  <div className="text-lg font-bold font-mono">{value}</div>
                  <div className="text-[10px] text-muted-foreground">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
