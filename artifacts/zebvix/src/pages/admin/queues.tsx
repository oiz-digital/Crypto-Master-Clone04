import { useState, useEffect, useCallback } from "react";
import { AdminLayout } from "./layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { getAccessToken } from "@/lib/auth";
import { RefreshCw, Trash2, RotateCcw, Play, CheckCircle, XCircle, Clock, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface QueueStat {
  name: string;
  waiting: number;
  active: number;
  completed: number;
  failed: number;
  delayed: number;
  paused: number;
}

interface QueueData {
  provider: string;
  connected: boolean;
  queues: QueueStat[];
}

async function adminFetch(path: string, options?: RequestInit) {
  const token = getAccessToken();
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options?.headers ?? {}),
    },
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export default function AdminQueuesPage() {
  const { toast } = useToast();
  const [data, setData] = useState<QueueData | null>(null);
  const [loading, setLoading] = useState(true);
  const [cleaning, setCleaning] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await adminFetch("/v1/admin/queues");
      setData(d);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const interval = setInterval(load, 10000);
    return () => clearInterval(interval);
  }, [load]);

  async function handleClean(name: string) {
    setCleaning(name);
    try {
      await adminFetch(`/v1/admin/queues/${name}/clean`, { method: "DELETE" });
      toast({ title: `Queue "${name}" cleaned` });
      load();
    } catch {
      toast({ title: "Clean failed", variant: "destructive" });
    } finally {
      setCleaning(null);
    }
  }

  async function handleTest() {
    setTesting(true);
    try {
      const me = await adminFetch("/v1/users/me");
      await adminFetch("/v1/admin/queues/test", {
        method: "POST",
        body: JSON.stringify({ userId: me.id }),
      });
      toast({ title: "Test notification dispatched" });
    } catch {
      toast({ title: "Test failed", variant: "destructive" });
    } finally {
      setTesting(false);
    }
  }

  return (
    <AdminLayout>
      <div className="p-6 space-y-5 max-w-5xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">Queue Monitoring</h1>
            <div className="flex items-center gap-2 mt-0.5">
              <p className="text-sm text-muted-foreground">BullMQ / Redis job queues</p>
              {data && (
                <Badge variant="secondary" className={cn("text-[10px] h-4 px-1.5",
                  data.connected ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 border" : "bg-red-500/10 text-red-400"
                )}>
                  {data.connected ? "connected" : "disconnected"}
                </Badge>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-1.5 h-8" onClick={handleTest} disabled={testing}>
              {testing ? <Loader2 size={12} className="animate-spin" /> : <Play size={12} />}
              Test Job
            </Button>
            <Button variant="outline" size="sm" className="gap-1.5 h-8" onClick={load}>
              <RefreshCw size={12} /> Refresh
            </Button>
          </div>
        </div>

        <div className="border border-border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                {["Queue", "Waiting", "Active", "Completed", "Failed", "Delayed", "Actions"].map((h) => (
                  <th key={h} className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                Array.from({ length: 7 }).map((_, i) => (
                  <tr key={i}>{Array.from({ length: 7 }).map((_, j) => <td key={j} className="px-4 py-3"><Skeleton className="h-3 w-full" /></td>)}</tr>
                ))
              ) : data?.queues?.length ? (
                data.queues.map((q) => (
                  <tr key={q.name} className="hover:bg-accent/20 transition-colors">
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs font-medium">{q.name}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <Clock size={11} className="text-yellow-400" />
                        <span className="font-mono text-xs">{q.waiting ?? 0}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <Loader2 size={11} className="text-blue-400" />
                        <span className="font-mono text-xs">{q.active ?? 0}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <CheckCircle size={11} className="text-emerald-400" />
                        <span className="font-mono text-xs">{q.completed ?? 0}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <XCircle size={11} className={q.failed > 0 ? "text-red-400" : "text-muted-foreground"} />
                        <span className={cn("font-mono text-xs", q.failed > 0 && "text-red-400 font-semibold")}>{q.failed ?? 0}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs text-muted-foreground">{q.delayed ?? 0}</span>
                    </td>
                    <td className="px-4 py-3">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 gap-1 text-xs text-muted-foreground hover:text-destructive"
                        onClick={() => handleClean(q.name)}
                        disabled={cleaning === q.name}
                      >
                        {cleaning === q.name ? <Loader2 size={10} className="animate-spin" /> : <Trash2 size={10} />}
                        Clean
                      </Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={7} className="px-4 py-12 text-center text-sm text-muted-foreground">No queue data available</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {data && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: "Total Waiting", value: data.queues.reduce((s, q) => s + (q.waiting ?? 0), 0), icon: Clock, color: "text-yellow-400" },
              { label: "Total Active", value: data.queues.reduce((s, q) => s + (q.active ?? 0), 0), icon: Loader2, color: "text-blue-400" },
              { label: "Total Completed", value: data.queues.reduce((s, q) => s + (q.completed ?? 0), 0), icon: CheckCircle, color: "text-emerald-400" },
              { label: "Total Failed", value: data.queues.reduce((s, q) => s + (q.failed ?? 0), 0), icon: XCircle, color: "text-red-400" },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="border border-border rounded-lg p-3 bg-card">
                <div className="flex items-center gap-2 mb-1.5">
                  <Icon size={13} className={color} />
                  <span className="text-xs text-muted-foreground">{label}</span>
                </div>
                <div className="text-xl font-bold font-mono">{value}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
