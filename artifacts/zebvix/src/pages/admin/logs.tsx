import { useState } from "react";
import { useAdminGetLogs } from "@workspace/api-client-react";
import { AdminLayout } from "./layout";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { RefreshCw, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 30;

const ACTION_COLORS: Record<string, string> = {
  ban: "text-red-400 border-red-400/30",
  unban: "text-emerald-400 border-emerald-400/30",
  update_user: "text-blue-400 border-blue-400/30",
  delete_user: "text-red-400 border-red-400/30",
  credit_wallet: "text-emerald-400 border-emerald-400/30",
  debit_wallet: "text-orange-400 border-orange-400/30",
  create_announcement: "text-yellow-400 border-yellow-400/30",
  delete_announcement: "text-red-400 border-red-400/30",
  update_settings: "text-primary border-primary/30",
};

export default function AdminLogsPage() {
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");

  const { data, isLoading, refetch } = useAdminGetLogs(
    { limit: PAGE_SIZE, offset: page * PAGE_SIZE, level: query || undefined },
    { query: { queryKey: ["admin-logs", page, query] } }
  );

  const logs = (data as any)?.logs ?? data ?? [];
  const total = (data as any)?.total ?? logs.length;
  const totalPages = Math.ceil(total / PAGE_SIZE);

  function handleSearch() {
    setQuery(search);
    setPage(0);
  }

  return (
    <AdminLayout>
      <div className="p-6 space-y-5 max-w-6xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">Audit Logs</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Immutable admin action history</p>
          </div>
          <Button variant="outline" size="sm" className="gap-1.5 h-8" onClick={() => refetch()}>
            <RefreshCw size={12} /> Refresh
          </Button>
        </div>

        <div className="flex gap-2">
          <div className="relative flex-1 max-w-sm">
            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Filter by action…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="pl-8 h-8 text-sm"
            />
          </div>
          <Button size="sm" onClick={handleSearch} className="h-8">Filter</Button>
          {query && (
            <Button size="sm" variant="ghost" className="h-8" onClick={() => { setQuery(""); setSearch(""); setPage(0); }}>
              Clear
            </Button>
          )}
        </div>

        <div className="border border-border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                {["Action", "Admin", "Target", "Details", "Time"].map((h) => (
                  <th key={h} className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                Array.from({ length: 10 }).map((_, i) => (
                  <tr key={i}>{Array.from({ length: 5 }).map((_, j) => <td key={j} className="px-4 py-3"><Skeleton className="h-3 w-full" /></td>)}</tr>
                ))
              ) : logs.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-12 text-center text-sm text-muted-foreground">No logs found</td></tr>
              ) : logs.map((log: any) => (
                <tr key={log.id} className="hover:bg-accent/20 transition-colors">
                  <td className="px-4 py-2.5">
                    <Badge variant="outline" className={cn("text-[10px] h-4 px-1.5 font-mono", ACTION_COLORS[log.action] ?? "text-muted-foreground")}>
                      {log.action}
                    </Badge>
                  </td>
                  <td className="px-4 py-2.5 text-xs">
                    <div className="font-medium">{log.admin?.email ?? log.adminId ?? "—"}</div>
                  </td>
                  <td className="px-4 py-2.5 text-xs text-muted-foreground font-mono">
                    {log.targetId ? log.targetId.slice(0, 8) + "…" : "—"}
                  </td>
                  <td className="px-4 py-2.5 text-xs text-muted-foreground max-w-xs truncate">
                    {log.details ? (typeof log.details === "object" ? JSON.stringify(log.details).slice(0, 60) : String(log.details).slice(0, 60)) : "—"}
                  </td>
                  <td className="px-4 py-2.5 text-[10px] text-muted-foreground whitespace-nowrap">
                    {log.createdAt ? formatDistanceToNow(new Date(log.createdAt), { addSuffix: true }) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Page {page + 1} of {totalPages}</span>
            <div className="flex gap-1">
              <Button variant="outline" size="icon" className="h-7 w-7" disabled={page === 0} onClick={() => setPage(p => p - 1)}>
                <ChevronLeft size={12} />
              </Button>
              <Button variant="outline" size="icon" className="h-7 w-7" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>
                <ChevronRight size={12} />
              </Button>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
