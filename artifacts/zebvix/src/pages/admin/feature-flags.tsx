import { useState } from "react";
import { AdminLayout } from "./layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Flag, Search, Save, AlertTriangle, Zap, Shield, Users, BarChart2, Globe, Bell } from "lucide-react";
import { cn } from "@/lib/utils";

const FEATURE_GROUPS = [
  {
    group: "Trading",
    icon: BarChart2,
    color: "text-emerald-400 bg-emerald-400/10",
    features: [
      { key: "spot_trading", label: "Spot Trading", desc: "Enable spot buy/sell orders for all users.", enabled: true, critical: true },
      { key: "futures_trading", label: "Futures Trading", desc: "Enable futures/perpetual contract trading.", enabled: false, critical: true },
      { key: "limit_orders", label: "Limit Orders", desc: "Allow users to place limit orders.", enabled: true },
      { key: "market_orders", label: "Market Orders", desc: "Allow users to place market orders.", enabled: true },
      { key: "order_cancellation", label: "Order Cancellation", desc: "Allow users to cancel open orders.", enabled: true },
    ],
  },
  {
    group: "Wallet",
    icon: Zap,
    color: "text-blue-400 bg-blue-400/10",
    features: [
      { key: "deposits", label: "Deposits", desc: "Enable deposit of funds to wallets.", enabled: false, critical: true },
      { key: "withdrawals", label: "Withdrawals", desc: "Enable withdrawal of funds from wallets.", enabled: false, critical: true },
      { key: "internal_transfers", label: "Internal Transfers", desc: "Allow transfers between user wallets.", enabled: true },
      { key: "earn_staking", label: "Earn & Staking", desc: "Enable the Earn/Staking module.", enabled: false },
    ],
  },
  {
    group: "Users",
    icon: Users,
    color: "text-purple-400 bg-purple-400/10",
    features: [
      { key: "user_registration", label: "User Registration", desc: "Allow new user registrations.", enabled: true, critical: true },
      { key: "kyc_verification", label: "KYC Verification", desc: "Enable KYC document submission.", enabled: false },
      { key: "referral_program", label: "Referral Program", desc: "Enable the referral reward system.", enabled: true },
      { key: "2fa_enforcement", label: "2FA Enforcement", desc: "Require 2FA for all withdrawals.", enabled: false },
    ],
  },
  {
    group: "Platform",
    icon: Globe,
    color: "text-yellow-400 bg-yellow-400/10",
    features: [
      { key: "maintenance_mode", label: "Maintenance Mode", desc: "Show maintenance page to all users.", enabled: false, critical: true },
      { key: "api_access", label: "API Access", desc: "Enable public REST API access.", enabled: true },
      { key: "websocket", label: "WebSocket", desc: "Enable real-time WebSocket feeds.", enabled: true },
      { key: "p2p_trading", label: "P2P Trading", desc: "Enable P2P trading module.", enabled: false },
    ],
  },
  {
    group: "Notifications",
    icon: Bell,
    color: "text-orange-400 bg-orange-400/10",
    features: [
      { key: "email_notifications", label: "Email Notifications", desc: "Send email alerts to users.", enabled: true },
      { key: "sms_notifications", label: "SMS Notifications", desc: "Send SMS OTP and alerts.", enabled: false },
      { key: "push_notifications", label: "Push Notifications", desc: "Mobile push notifications.", enabled: false },
    ],
  },
];

export default function AdminFeatureFlagsPage() {
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [flags, setFlags] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    FEATURE_GROUPS.forEach(g => g.features.forEach(f => { initial[f.key] = f.enabled; }));
    return initial;
  });

  function toggle(key: string, critical?: boolean) {
    if (critical && flags[key]) {
      toast({ title: "Critical flag", description: "Are you sure? This affects core functionality.", variant: "destructive" });
    }
    setFlags(f => ({ ...f, [key]: !f[key] }));
  }

  function saveAll() {
    toast({ title: "Feature flags saved", description: "All changes have been applied." });
  }

  const allFeatures = FEATURE_GROUPS.flatMap(g => g.features);
  const filteredGroups = search
    ? [{ group: "Search Results", icon: Flag, color: "text-primary bg-primary/10", features: allFeatures.filter(f => f.label.toLowerCase().includes(search.toLowerCase()) || f.desc.toLowerCase().includes(search.toLowerCase())) }]
    : FEATURE_GROUPS;

  const enabled = Object.values(flags).filter(Boolean).length;
  const total = Object.keys(flags).length;

  return (
    <AdminLayout>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold mb-1">Feature Flags</h1>
            <p className="text-sm text-muted-foreground">
              Toggle platform features on/off without code changes. {enabled}/{total} features enabled.
            </p>
          </div>
          <div className="flex gap-2">
            <div className="relative">
              <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search feature..." className="pl-8 h-8 text-xs w-48" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <Button size="sm" className="gap-1.5 text-xs h-8" onClick={saveAll}>
              <Save size={12} /> Save Changes
            </Button>
          </div>
        </div>

        {/* Warning for maintenance mode */}
        {flags["maintenance_mode"] && (
          <div className="mb-4 p-3 rounded-xl border border-red-400/30 bg-red-400/10 flex items-center gap-2 text-sm text-red-400">
            <AlertTriangle size={15} />
            <span>Maintenance mode is <strong>ON</strong> — the platform is showing a maintenance page to all users.</span>
          </div>
        )}

        <div className="space-y-5">
          {filteredGroups.map((group) => (
            <div key={group.group} className="border border-border rounded-xl overflow-hidden">
              {/* Group header */}
              <div className="flex items-center gap-2.5 px-4 py-3 bg-muted/20 border-b border-border">
                <div className={cn("w-7 h-7 rounded-lg flex items-center justify-center", group.color)}>
                  <group.icon size={13} />
                </div>
                <span className="text-sm font-semibold">{group.group}</span>
                <Badge variant="secondary" className="text-[10px] text-muted-foreground ml-auto">
                  {group.features.filter(f => flags[f.key]).length}/{group.features.length} on
                </Badge>
              </div>

              {/* Features */}
              <div className="divide-y divide-border">
                {group.features.map((feature, i) => (
                  <div key={feature.key} className="flex items-center justify-between px-4 py-3.5 hover:bg-muted/10 transition-colors">
                    <div className="flex items-center gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{feature.label}</span>
                          {feature.critical && (
                            <Badge variant="secondary" className="text-[9px] text-red-400 bg-red-400/10 border-red-400/20 h-4 px-1">Critical</Badge>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">{feature.desc}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className={cn("text-xs font-medium", flags[feature.key] ? "text-emerald-400" : "text-muted-foreground")}>
                        {flags[feature.key] ? "ON" : "OFF"}
                      </span>
                      <Switch
                        checked={flags[feature.key] ?? false}
                        onCheckedChange={() => toggle(feature.key, feature.critical)}
                        className={feature.critical && flags[feature.key] ? "data-[state=checked]:bg-red-500" : ""}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
