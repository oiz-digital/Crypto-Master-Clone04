import { useAdminGetSystemHealth, getAdminGetSystemHealthQueryKey } from "@workspace/api-client-react";
import { AdminLayout } from "./layout";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RefreshCw, Database, Activity, Cpu, Server, Wifi, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

function MetricRow({ icon: Icon, label, value, sub, ok = true }: {
  icon: typeof Database; label: string; value: string; sub?: string; ok?: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-border/50 last:border-0">
      <div className="flex items-center gap-3">
        <div className="w-7 h-7 rounded-md bg-muted flex items-center justify-center">
          <Icon size={13} className="text-muted-foreground" />
        </div>
        <div>
          <div className="text-sm font-medium">{label}</div>
          {sub && <div className="text-[10px] text-muted-foreground">{sub}</div>}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className="font-mono text-sm">{value}</span>
        <div className={cn("w-1.5 h-1.5 rounded-full", ok ? "bg-emerald-400" : "bg-red-400")} />
      </div>
    </div>
  );
}

export default function AdminHealthPage() {
  const { data: rawHealth, isLoading, refetch, dataUpdatedAt } = useAdminGetSystemHealth({
    query: {
      queryKey: getAdminGetSystemHealthQueryKey(),
      refetchInterval: 10000,
    },
  });

  const health = rawHealth as any;
  const apiStatus = health?.api ?? "unknown";
  const dbStatus = health?.database ?? "unknown";
  const cacheStatus = health?.cache ?? "unknown";
  const marketStatus = health?.marketData ?? "unknown";
  const uptime = health?.uptime ?? 0;
  const overallStatus = [apiStatus, dbStatus].every(s => s === "up") ? "healthy" : "degraded";
  const healthy = overallStatus === "healthy";

  return (
    <AdminLayout>
      <div className="p-6 space-y-5 max-w-3xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">System Health</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Real-time platform diagnostics</p>
          </div>
          <div className="flex items-center gap-2">
            {dataUpdatedAt > 0 && (
              <span className="text-[10px] text-muted-foreground">
                Updated {new Date(dataUpdatedAt).toLocaleTimeString()}
              </span>
            )}
            <Button variant="outline" size="sm" className="gap-1.5 h-8" onClick={() => refetch()}>
              <RefreshCw size={12} /> Refresh
            </Button>
          </div>
        </div>

        <div className="border border-border rounded-lg p-5 bg-card">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center",
                healthy ? "bg-emerald-500/10" : "bg-red-500/10"
              )}>
                <Server size={18} className={healthy ? "text-emerald-400" : "text-red-400"} />
              </div>
              <div>
                <div className="text-base font-semibold">Overall Status</div>
                <div className="text-xs text-muted-foreground">All platform services</div>
              </div>
            </div>
            <Badge className={cn("text-sm px-3 py-1",
              healthy ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
            )}>
              {overallStatus.toUpperCase()}
            </Badge>
          </div>

          {isLoading ? (
            <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12 rounded" />)}</div>
          ) : health ? (
            <div>
              <MetricRow
                icon={Database}
                label="PostgreSQL Database"
                value={dbStatus}
                sub="Connection status"
                ok={dbStatus === "up"}
              />
              <MetricRow
                icon={Activity}
                label="API Server"
                value={apiStatus}
                sub={`Uptime: ${Math.floor(uptime / 3600)}h ${Math.floor((uptime % 3600) / 60)}m`}
                ok={apiStatus === "up"}
              />
              <MetricRow
                icon={Cpu}
                label="Cache (Redis)"
                value={cacheStatus}
                sub="BullMQ job queue backing store"
                ok={cacheStatus === "up"}
              />
              <MetricRow
                icon={Clock}
                label="Server Uptime"
                value={`${Math.floor(uptime / 3600)}h ${Math.floor((uptime % 3600) / 60)}m ${uptime % 60}s`}
                sub="Time since last restart"
                ok
              />
              <MetricRow
                icon={Wifi}
                label="Market Data (Binance)"
                value={marketStatus}
                sub="Live price feed proxy — 30s cache"
                ok={marketStatus === "up"}
              />
              {health.version && (
                <MetricRow
                  icon={Server}
                  label="Version"
                  value={health.version}
                  sub="API server build"
                  ok
                />
              )}
            </div>
          ) : (
            <div className="py-8 text-center text-sm text-muted-foreground">Failed to load health data</div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          {[
            { label: "Node.js", value: "24.x", icon: Activity, ok: true },
            { label: "PostgreSQL", value: "16+", icon: Database, ok: dbStatus === "up" },
            { label: "Redis", value: "7.x", icon: Server, ok: cacheStatus === "up" },
            { label: "BullMQ", value: "5.x", icon: Cpu, ok: true },
          ].map(({ label, value, icon: Icon, ok }) => (
            <div key={label} className="border border-border rounded-lg p-4 bg-card flex items-center gap-3">
              <div className="w-8 h-8 rounded-md bg-muted flex items-center justify-center">
                <Icon size={14} className="text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-medium">{label}</div>
                <div className="text-[10px] text-muted-foreground font-mono">{value}</div>
              </div>
              <div className={cn("w-1.5 h-1.5 rounded-full flex-shrink-0", ok ? "bg-emerald-400" : "bg-red-400")} />
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
