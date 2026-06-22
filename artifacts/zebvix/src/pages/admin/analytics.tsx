import { AdminLayout } from "./layout";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";
import { TrendingUp, Users, DollarSign, ArrowUpDown, Activity, Globe, BarChart2 } from "lucide-react";

function genDays(n: number, base: number, noise: number) {
  return Array.from({ length: n }, (_, i) => ({
    date: new Date(Date.now() - (n - i) * 86400000).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    value: Math.max(0, base + (Math.random() - 0.5) * noise),
  }));
}

const VOLUME_DATA = genDays(30, 1_200_000, 800_000).map(d => ({ ...d, value: Math.round(d.value) }));
const USERS_DATA = genDays(30, 150, 40).map((d, i) => ({ ...d, total: 1200 + i * 8 + Math.round(d.value / 10), new: Math.round(d.value / 10) }));
const TRADES_DATA = genDays(30, 80, 60).map(d => ({ ...d, value: Math.round(d.value) }));

const PAIR_DISTRIBUTION = [
  { name: "BTC/USDT", value: 38 },
  { name: "ETH/USDT", value: 22 },
  { name: "BNB/USDT", value: 12 },
  { name: "SOL/USDT", value: 8 },
  { name: "Others", value: 20 },
];

const PIE_COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#8b5cf6", "#6b7280"];

function StatCard({ icon: Icon, label, value, change, color }: { icon: any; label: string; value: string; change?: string; color?: string }) {
  const pos = change && !change.startsWith("-");
  return (
    <div className="p-5 rounded-xl border border-border bg-card/50">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${color ?? "bg-primary/10"}`}>
          <Icon size={16} className="text-primary" />
        </div>
        {change && (
          <span className={`text-xs font-medium ${pos ? "text-emerald-400" : "text-red-400"}`}>
            {pos ? "+" : ""}{change}
          </span>
        )}
      </div>
      <div className="text-2xl font-bold mb-0.5">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-lg px-3 py-2 text-xs shadow-xl">
      <div className="text-muted-foreground mb-1">{label}</div>
      {payload.map((p: any) => (
        <div key={p.name} style={{ color: p.color }} className="font-medium">
          {p.name}: {typeof p.value === "number" && p.value > 10000 ? `$${(p.value / 1000).toFixed(1)}K` : p.value}
        </div>
      ))}
    </div>
  );
};

export default function AdminAnalyticsPage() {
  const [period, setPeriod] = useState("30d");

  return (
    <AdminLayout>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold mb-1">Analytics</h1>
            <p className="text-sm text-muted-foreground">Platform performance metrics and growth overview.</p>
          </div>
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-28 h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <StatCard icon={DollarSign} label="Total Volume (30d)" value="$38.4M" change="12.5%" />
          <StatCard icon={Users} label="Total Users" value="2,847" change="8.2%" />
          <StatCard icon={ArrowUpDown} label="Total Trades (30d)" value="14,320" change="18.7%" />
          <StatCard icon={TrendingUp} label="Fees Collected" value="$11,520" change="15.3%" />
        </div>

        {/* Charts row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
          {/* Volume chart */}
          <div className="lg:col-span-2 p-5 rounded-xl border border-border bg-card/50">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-sm font-semibold">Trading Volume</div>
                <div className="text-xs text-muted-foreground">Daily volume in USDT</div>
              </div>
              <Badge variant="secondary" className="text-emerald-400 bg-emerald-400/10 text-[10px]">+12.5%</Badge>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={VOLUME_DATA}>
                <defs>
                  <linearGradient id="volGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
                <XAxis dataKey="date" tick={{ fontSize: 9, fill: "#666" }} tickLine={false} interval={4} />
                <YAxis tick={{ fontSize: 9, fill: "#666" }} tickLine={false} tickFormatter={v => `$${(v / 1000).toFixed(0)}K`} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="value" name="Volume" stroke="#10b981" strokeWidth={1.5} fill="url(#volGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Pair distribution */}
          <div className="p-5 rounded-xl border border-border bg-card/50">
            <div className="text-sm font-semibold mb-1">Pair Distribution</div>
            <div className="text-xs text-muted-foreground mb-4">By trading volume</div>
            <ResponsiveContainer width="100%" height={140}>
              <PieChart>
                <Pie data={PAIR_DISTRIBUTION} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value" paddingAngle={2}>
                  {PAIR_DISTRIBUTION.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                </Pie>
                <Tooltip formatter={(v) => `${v}%`} contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-1.5 mt-2">
              {PAIR_DISTRIBUTION.map((item, i) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full" style={{ background: PIE_COLORS[i] }} />
                    <span className="text-muted-foreground">{item.name}</span>
                  </div>
                  <span className="font-medium">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Charts row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Users chart */}
          <div className="p-5 rounded-xl border border-border bg-card/50">
            <div className="text-sm font-semibold mb-1">User Growth</div>
            <div className="text-xs text-muted-foreground mb-4">Total & new users per day</div>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={USERS_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
                <XAxis dataKey="date" tick={{ fontSize: 9, fill: "#666" }} tickLine={false} interval={4} />
                <YAxis tick={{ fontSize: 9, fill: "#666" }} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="total" name="Total" stroke="#10b981" strokeWidth={1.5} dot={false} />
                <Line type="monotone" dataKey="new" name="New" stroke="#3b82f6" strokeWidth={1.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Trades chart */}
          <div className="p-5 rounded-xl border border-border bg-card/50">
            <div className="text-sm font-semibold mb-1">Daily Trades</div>
            <div className="text-xs text-muted-foreground mb-4">Executed trades per day</div>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={TRADES_DATA} barSize={6}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
                <XAxis dataKey="date" tick={{ fontSize: 9, fill: "#666" }} tickLine={false} interval={4} />
                <YAxis tick={{ fontSize: 9, fill: "#666" }} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" name="Trades" fill="#10b981" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
