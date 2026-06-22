import { useState } from "react";
import {
  useAdminGetUsers, useAdminGetUser, useAdminBanUser, useAdminUnbanUser, useAdminUpdateUser,
} from "@workspace/api-client-react";
import { AdminLayout } from "./layout";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Search, UserX, UserCheck, Eye, ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 20;

function statusBadge(status: string, verified: boolean) {
  if (status === "banned") return <Badge variant="outline" className="text-red-400 border-red-400/30 text-[10px] h-4 px-1">Banned</Badge>;
  if (!verified) return <Badge variant="outline" className="text-yellow-400 border-yellow-400/30 text-[10px] h-4 px-1">Unverified</Badge>;
  return <Badge variant="outline" className="text-emerald-400 border-emerald-400/30 text-[10px] h-4 px-1">Active</Badge>;
}

function UserDetailModal({ userId, onClose }: { userId: string; onClose: () => void }) {
  const { data: user, isLoading } = useAdminGetUser(userId);
  return (
    <DialogContent className="max-w-md">
      <DialogHeader>
        <DialogTitle>User Detail</DialogTitle>
      </DialogHeader>
      {isLoading ? (
        <div className="space-y-3"><Skeleton className="h-5 w-full" /><Skeleton className="h-5 w-2/3" /><Skeleton className="h-5 w-3/4" /></div>
      ) : user ? (
        <div className="space-y-3 text-sm">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-lg font-bold text-primary">
              {(user.firstName?.[0] ?? user.email[0]).toUpperCase()}
            </div>
            <div>
              <div className="font-semibold">{user.firstName} {user.lastName}</div>
              <div className="text-xs text-muted-foreground">{user.email}</div>
            </div>
          </div>
          {[
            ["Phone", user.phone ?? "—"],
            ["Role", user.role],
            ["Status", user.status],
            ["KYC", user.kycStatus],
            ["Email Verified", user.emailVerified ? "Yes" : "No"],
            ["Phone Verified", user.phoneVerified ? "Yes" : "No"],
            ["Member Since", user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"],
          ].map(([k, v]) => (
            <div key={String(k)} className="flex justify-between py-1.5 border-b border-border/50 last:border-0">
              <span className="text-muted-foreground text-xs">{k}</span>
              <span className="font-medium text-xs capitalize">{String(v)}</span>
            </div>
          ))}
          <Button variant="outline" className="w-full mt-2" onClick={onClose}>Close</Button>
        </div>
      ) : null}
    </DialogContent>
  );
}

export default function AdminUsersPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const { data, isLoading, refetch } = useAdminGetUsers(
    { limit: PAGE_SIZE, offset: page * PAGE_SIZE, search: query || undefined },
    { query: { queryKey: ["admin-users", page, query] } }
  );

  const banUser = useAdminBanUser();
  const unbanUser = useAdminUnbanUser();

  function handleSearch() {
    setQuery(search);
    setPage(0);
  }

  function handleBan(id: string, isBanned: boolean) {
    const action = isBanned ? unbanUser : banUser;
    action.mutate({ id }, {
      onSuccess: () => {
        toast({ title: isBanned ? "User unbanned" : "User banned" });
        refetch();
      },
      onError: () => toast({ title: "Error", variant: "destructive" }),
    });
  }

  const users = data?.users ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <AdminLayout>
      <div className="p-6 space-y-5 max-w-6xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">User Management</h1>
            <p className="text-sm text-muted-foreground mt-0.5">{total} total users</p>
          </div>
          <Button variant="outline" size="sm" className="gap-1.5" onClick={() => refetch()}>
            <RefreshCw size={13} /> Refresh
          </Button>
        </div>

        <div className="flex gap-2">
          <div className="relative flex-1 max-w-sm">
            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by name or email…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="pl-8 h-8 text-sm"
            />
          </div>
          <Button size="sm" onClick={handleSearch} className="h-8">Search</Button>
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
                {["User", "Role", "Status", "Joined", "Last Login", "Actions"].map((h) => (
                  <th key={h} className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 6 }).map((_, j) => (
                      <td key={j} className="px-4 py-3"><Skeleton className="h-3 w-full" /></td>
                    ))}
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-12 text-center text-sm text-muted-foreground">No users found</td></tr>
              ) : users.map((u: any) => (
                <tr key={u.id} className="hover:bg-accent/20 transition-colors">
                  <td className="px-4 py-2.5">
                    <div className="font-medium text-xs">{u.firstName} {u.lastName}</div>
                    <div className="text-[10px] text-muted-foreground">{u.email}</div>
                  </td>
                  <td className="px-4 py-2.5">
                    <Badge variant="secondary" className={cn("text-[10px] h-4 px-1.5", u.role === "admin" ? "bg-purple-500/10 text-purple-400" : "")}>
                      {u.role}
                    </Badge>
                  </td>
                  <td className="px-4 py-2.5">{statusBadge(u.status, u.isEmailVerified)}</td>
                  <td className="px-4 py-2.5 text-[10px] text-muted-foreground">
                    {u.createdAt ? formatDistanceToNow(new Date(u.createdAt), { addSuffix: true }) : "—"}
                  </td>
                  <td className="px-4 py-2.5 text-[10px] text-muted-foreground">
                    {u.lastLoginAt ? formatDistanceToNow(new Date(u.lastLoginAt), { addSuffix: true }) : "Never"}
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setSelectedUserId(u.id)}>
                        <Eye size={12} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className={cn("h-6 w-6", u.status === "banned" ? "text-emerald-400 hover:text-emerald-300" : "text-red-400 hover:text-red-300")}
                        onClick={() => handleBan(u.id, u.status === "banned")}
                        disabled={banUser.isPending || unbanUser.isPending}
                      >
                        {u.status === "banned" ? <UserCheck size={12} /> : <UserX size={12} />}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Page {page + 1} of {totalPages} ({total} total)</span>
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

      <Dialog open={!!selectedUserId} onOpenChange={() => setSelectedUserId(null)}>
        {selectedUserId && <UserDetailModal userId={selectedUserId} onClose={() => setSelectedUserId(null)} />}
      </Dialog>
    </AdminLayout>
  );
}
