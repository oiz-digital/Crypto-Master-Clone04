import { useState } from "react";
import { AdminLayout } from "./layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Bell, Send, Users, User, History, AlertTriangle, CheckCircle, Info, Megaphone } from "lucide-react";
import { cn } from "@/lib/utils";

const MOCK_SENT = [
  { id: "1", title: "System maintenance scheduled", target: "All Users", type: "info", recipients: 2847, sentAt: "Jun 20, 2025 10:00", status: "delivered" },
  { id: "2", title: "New trading pair: DOGEUSDT", target: "All Users", type: "announcement", recipients: 2847, sentAt: "Jun 15, 2025 14:30", status: "delivered" },
  { id: "3", title: "Security alert: Unusual login", target: "usr***042", type: "security", recipients: 1, sentAt: "Jun 12, 2025 03:15", status: "delivered" },
  { id: "4", title: "KYC verification reminder", target: "Unverified Users", type: "info", recipients: 412, sentAt: "Jun 10, 2025 09:00", status: "delivered" },
];

const TYPE_ICONS: Record<string, any> = {
  info: Info,
  announcement: Megaphone,
  security: AlertTriangle,
  warning: AlertTriangle,
  success: CheckCircle,
};

const TYPE_COLORS: Record<string, string> = {
  info: "text-blue-400 bg-blue-400/10",
  announcement: "text-primary bg-primary/10",
  security: "text-red-400 bg-red-400/10",
  warning: "text-yellow-400 bg-yellow-400/10",
  success: "text-emerald-400 bg-emerald-400/10",
};

function ComposeTab() {
  const { toast } = useToast();
  const [form, setForm] = useState({
    target: "all",
    userId: "",
    title: "",
    message: "",
    type: "info",
    sendEmail: false,
    sendSms: false,
  });
  const [sending, setSending] = useState(false);

  async function handleSend() {
    if (!form.title.trim() || !form.message.trim()) {
      toast({ title: "Fill all required fields", variant: "destructive" });
      return;
    }
    if (form.target === "user" && !form.userId.trim()) {
      toast({ title: "Enter a user ID", variant: "destructive" });
      return;
    }

    setSending(true);
    await new Promise(r => setTimeout(r, 1000));
    toast({ title: "Notification sent!", description: `Dispatched to ${form.target === "all" ? "all users" : `user ${form.userId}`}.` });
    setForm(f => ({ ...f, title: "", message: "", userId: "" }));
    setSending(false);
  }

  return (
    <div className="max-w-xl space-y-4">
      {/* Target */}
      <div className="p-4 rounded-xl border border-border bg-card/50 space-y-3">
        <div className="text-sm font-medium flex items-center gap-2">
          <Users size={13} className="text-primary" /> Recipient
        </div>
        <div className="grid grid-cols-2 gap-2">
          {[
            { value: "all", label: "All Users", icon: Users, count: "2,847" },
            { value: "user", label: "Specific User", icon: User, count: "" },
          ].map((opt) => (
            <button
              key={opt.value}
              onClick={() => setForm(f => ({ ...f, target: opt.value }))}
              className={cn(
                "p-3 rounded-lg border text-left transition-colors",
                form.target === opt.value
                  ? "border-primary/50 bg-primary/10"
                  : "border-border bg-muted/20 hover:border-primary/20"
              )}
            >
              <div className="flex items-center gap-2 mb-1">
                <opt.icon size={13} className={form.target === opt.value ? "text-primary" : "text-muted-foreground"} />
                <span className="text-xs font-medium">{opt.label}</span>
              </div>
              {opt.count && <span className="text-[10px] text-muted-foreground">{opt.count} users</span>}
            </button>
          ))}
        </div>
        {form.target === "user" && (
          <div className="space-y-1.5">
            <Label className="text-xs">User ID or Email</Label>
            <Input
              placeholder="Enter user ID or email address"
              value={form.userId}
              onChange={e => setForm(f => ({ ...f, userId: e.target.value }))}
              className="h-8 text-sm"
            />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 rounded-xl border border-border bg-card/50 space-y-3">
        <div className="text-sm font-medium flex items-center gap-2">
          <Bell size={13} className="text-primary" /> Message
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Type</Label>
          <Select value={form.type} onValueChange={v => setForm(f => ({ ...f, type: v }))}>
            <SelectTrigger className="h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="info">ℹ️ Info</SelectItem>
              <SelectItem value="announcement">📢 Announcement</SelectItem>
              <SelectItem value="warning">⚠️ Warning</SelectItem>
              <SelectItem value="security">🔒 Security Alert</SelectItem>
              <SelectItem value="success">✅ Success</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Title *</Label>
          <Input
            placeholder="Notification title"
            value={form.title}
            onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            className="h-8 text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Message *</Label>
          <Textarea
            placeholder="Notification message body..."
            value={form.message}
            onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
            className="text-sm min-h-28 resize-none"
          />
        </div>
      </div>

      {/* Channels */}
      <div className="p-4 rounded-xl border border-border bg-card/50 space-y-3">
        <div className="text-sm font-medium">Additional Channels</div>
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm">Email</div>
              <div className="text-xs text-muted-foreground">Send via SMTP to user email</div>
            </div>
            <Switch checked={form.sendEmail} onCheckedChange={v => setForm(f => ({ ...f, sendEmail: v }))} />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm">SMS</div>
              <div className="text-xs text-muted-foreground">Send via configured SMS provider</div>
            </div>
            <Switch checked={form.sendSms} onCheckedChange={v => setForm(f => ({ ...f, sendSms: v }))} disabled />
          </div>
        </div>
      </div>

      <Button onClick={handleSend} disabled={sending} className="w-full gap-2">
        {sending ? <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" /> : <Send size={13} />}
        {sending ? "Sending..." : `Send to ${form.target === "all" ? "all 2,847 users" : "user"}`}
      </Button>
    </div>
  );
}

function HistoryTab() {
  return (
    <div className="space-y-2">
      {MOCK_SENT.map((notif) => {
        const Icon = TYPE_ICONS[notif.type] ?? Bell;
        return (
          <div key={notif.id} className="p-4 rounded-xl border border-border bg-card/50 flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center mt-0.5 flex-shrink-0", TYPE_COLORS[notif.type])}>
                <Icon size={14} />
              </div>
              <div>
                <div className="text-sm font-medium">{notif.title}</div>
                <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                  <Users size={10} /> {notif.target}
                  <span>·</span>
                  <span>{notif.recipients.toLocaleString()} recipients</span>
                  <span>·</span>
                  <span>{notif.sentAt}</span>
                </div>
              </div>
            </div>
            <Badge variant="secondary" className="text-[10px] text-emerald-400 bg-emerald-400/10 border-emerald-400/20 shrink-0">
              {notif.status}
            </Badge>
          </div>
        );
      })}
    </div>
  );
}

export default function AdminNotificationsPage() {
  return (
    <AdminLayout>
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-xl font-bold mb-1">Notifications</h1>
          <p className="text-sm text-muted-foreground">Broadcast notifications to all users or specific accounts.</p>
        </div>

        <Tabs defaultValue="compose">
          <TabsList className="mb-4">
            <TabsTrigger value="compose" className="text-xs gap-1"><Send size={11} /> Compose</TabsTrigger>
            <TabsTrigger value="history" className="text-xs gap-1"><History size={11} /> History</TabsTrigger>
          </TabsList>
          <TabsContent value="compose"><ComposeTab /></TabsContent>
          <TabsContent value="history"><HistoryTab /></TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}
