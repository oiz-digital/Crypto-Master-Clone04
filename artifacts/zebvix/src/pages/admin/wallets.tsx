import { useState, useEffect, useCallback } from "react";
import { AdminLayout } from "./layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { getAccessToken } from "@/lib/auth";
import { RefreshCw, Search, Plus, Minus, Loader2, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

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

interface WalletEntry {
  id: string;
  userId: string;
  symbol: string;
  walletType: string;
  balance: string;
  lockedBalance: string;
  user?: { email: string; firstName: string; lastName: string };
}

type ActionType = "credit" | "debit";

function AdjustDialog({
  wallet,
  action,
  onClose,
  onDone,
}: {
  wallet: WalletEntry;
  action: ActionType;
  onClose: () => void;
  onDone: () => void;
}) {
  const { toast } = useToast();
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit() {
    const num = parseFloat(amount);
    if (!num || num <= 0) { toast({ title: "Enter a valid amount", variant: "destructive" }); return; }
    setLoading(true);
    try {
      await adminFetch(`/v1/admin/wallets/${action}`, {
        method: "POST",
        body: JSON.stringify({ walletId: wallet.id, amount: num, reason }),
      });
      toast({ title: `Wallet ${action === "credit" ? "credited" : "debited"} successfully` });
      onDone();
      onClose();
    } catch (e: any) {
      toast({ title: "Failed", description: e.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <DialogContent className="max-w-sm">
      <DialogHeader>
        <DialogTitle>{action === "credit" ? "Credit" : "Debit"} Wallet</DialogTitle>
      </DialogHeader>
      <div className="space-y-4 text-sm">
        <div className="rounded-lg border border-border p-3 bg-muted/30 space-y-1">
          <div className="text-xs text-muted-foreground">{wallet.user?.email}</div>
          <div className="font-mono text-sm">{wallet.symbol} — {wallet.walletType}</div>
          <div className="text-xs text-muted-foreground">Current: <span className="font-mono text-foreground">{parseFloat(wallet.balance).toFixed(8)}</span></div>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Amount</Label>
          <Input type="number" min="0" step="any" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Reason (optional)</Label>
          <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Admin adjustment…" />
        </div>
        <div className="flex gap-2">
          <Button
            onClick={submit}
            disabled={loading}
            className={cn("flex-1 gap-1.5", action === "debit" ? "bg-red-500 hover:bg-red-600" : "")}
          >
            {loading ? <Loader2 size={12} className="animate-spin" /> : action === "credit" ? <Plus size={12} /> : <Minus size={12} />}
            {action === "credit" ? "Credit" : "Debit"}
          </Button>
          <Button variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
        </div>
      </div>
    </DialogContent>
  );
}

export default function AdminWalletsPage() {
  const { toast } = useToast();
  const [wallets, setWallets] = useState<WalletEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<{ wallet: WalletEntry; action: ActionType } | null>(null);
  const [typeFilter, setTypeFilter] = useState("all");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminFetch(`/v1/admin/wallets${query ? `?search=${encodeURIComponent(query)}` : ""}`);
      setWallets(Array.isArray(data) ? data : data.wallets ?? []);
    } catch {
      toast({ title: "Failed to load wallets", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => { load(); }, [load]);

  const filtered = wallets.filter(w =>
    (typeFilter === "all" || w.walletType === typeFilter) &&
    (!query || w.symbol.toLowerCase().includes(query.toLowerCase()) || w.user?.email?.toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <AdminLayout>
      <div className="p-6 space-y-5 max-w-6xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">Wallet Management</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Credit and debit user wallets</p>
          </div>
          <Button variant="outline" size="sm" className="gap-1.5 h-8" onClick={load}>
            <RefreshCw size={12} /> Refresh
          </Button>
        </div>

        <div className="flex gap-2">
          <div className="relative flex-1 max-w-sm">
            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by email or symbol…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && setQuery(search)}
              className="pl-8 h-8 text-sm"
            />
          </div>
          <Button size="sm" onClick={() => setQuery(search)} className="h-8">Search</Button>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="h-8 w-28 text-xs">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs">All types</SelectItem>
              {["spot", "futures", "earn", "fiat"].map(t => (
                <SelectItem key={t} value={t} className="text-xs capitalize">{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="border border-border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                {["User", "Symbol", "Type", "Balance", "Locked", "Actions"].map(h => (
                  <th key={h} className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}>{Array.from({ length: 6 }).map((_, j) => <td key={j} className="px-4 py-3"><Skeleton className="h-3 w-full" /></td>)}</tr>
                ))
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-12 text-center">
                  <Wallet size={28} className="text-muted-foreground/30 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No wallets found</p>
                </td></tr>
              ) : filtered.map((w) => (
                <tr key={w.id} className="hover:bg-accent/20 transition-colors">
                  <td className="px-4 py-2.5">
                    <div className="text-xs font-medium">{w.user?.firstName} {w.user?.lastName}</div>
                    <div className="text-[10px] text-muted-foreground">{w.user?.email ?? w.userId.slice(0, 8) + "…"}</div>
                  </td>
                  <td className="px-4 py-2.5 font-mono text-xs font-bold">{w.symbol}</td>
                  <td className="px-4 py-2.5">
                    <Badge variant="secondary" className="text-[10px] h-4 px-1.5 capitalize">{w.walletType}</Badge>
                  </td>
                  <td className="px-4 py-2.5 font-mono text-xs">{parseFloat(w.balance).toFixed(6)}</td>
                  <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground">{parseFloat(w.lockedBalance ?? "0").toFixed(6)}</td>
                  <td className="px-4 py-2.5">
                    <div className="flex gap-1">
                      <Button
                        variant="ghost" size="sm"
                        className="h-6 text-[10px] gap-1 text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10"
                        onClick={() => setSelected({ wallet: w, action: "credit" })}
                      >
                        <Plus size={10} /> Credit
                      </Button>
                      <Button
                        variant="ghost" size="sm"
                        className="h-6 text-[10px] gap-1 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                        onClick={() => setSelected({ wallet: w, action: "debit" })}
                      >
                        <Minus size={10} /> Debit
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        {selected && (
          <AdjustDialog
            wallet={selected.wallet}
            action={selected.action}
            onClose={() => setSelected(null)}
            onDone={load}
          />
        )}
      </Dialog>
    </AdminLayout>
  );
}
