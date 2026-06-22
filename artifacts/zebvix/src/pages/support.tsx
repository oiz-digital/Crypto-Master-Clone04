import { useState } from "react";
import { AppLayout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { MessageCircle, Plus, Clock, CheckCircle, AlertCircle, HelpCircle, Link as LinkIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "wouter";

const MOCK_TICKETS = [
  { id: "TKT-001", subject: "Withdrawal not received", category: "Wallet", status: "open", priority: "high", date: "Jun 21, 2025", lastReply: "2 hours ago" },
  { id: "TKT-002", subject: "KYC verification query", category: "Account", status: "in_progress", priority: "medium", date: "Jun 18, 2025", lastReply: "1 day ago" },
  { id: "TKT-003", subject: "Trade execution issue", category: "Trading", status: "resolved", priority: "low", date: "Jun 10, 2025", lastReply: "5 days ago" },
];

const STATUS_STYLES: Record<string, string> = {
  open: "text-blue-400 bg-blue-400/10 border-blue-400/20",
  in_progress: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
  resolved: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
  closed: "text-muted-foreground bg-muted/30",
};

const PRIORITY_STYLES: Record<string, string> = {
  high: "text-red-400 bg-red-400/10",
  medium: "text-yellow-400 bg-yellow-400/10",
  low: "text-emerald-400 bg-emerald-400/10",
};

export default function SupportPage() {
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ subject: "", category: "general", priority: "medium", message: "" });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.subject.trim() || !form.message.trim()) {
      toast({ title: "Please fill all fields", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    await new Promise(r => setTimeout(r, 1000));
    setSubmitting(false);
    setForm({ subject: "", category: "general", priority: "medium", message: "" });
    toast({ title: "Ticket submitted!", description: "We'll respond within 24 hours." });
  }

  return (
    <AppLayout>
      <div className="px-4 md:px-6 py-6 max-w-3xl mx-auto">
        <div className="mb-6">
          <h1 className="text-xl font-bold mb-1">Support</h1>
          <p className="text-sm text-muted-foreground">Get help with your account, trades, or any platform issues.</p>
        </div>

        {/* Quick links */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
          {[
            { icon: HelpCircle, title: "Help Center", desc: "Browse articles and guides", href: "/help-center" },
            { icon: MessageCircle, title: "Live Chat", desc: "Chat with our support team", href: "#" },
            { icon: LinkIcon, title: "Status Page", desc: "Check platform status", href: "#" },
          ].map((item) => (
            <Link key={item.title} href={item.href}>
              <div className="p-4 rounded-xl border border-border bg-card/50 hover:border-primary/30 cursor-pointer transition-colors flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <item.icon size={16} className="text-primary" />
                </div>
                <div>
                  <div className="text-sm font-medium">{item.title}</div>
                  <div className="text-xs text-muted-foreground">{item.desc}</div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <Tabs defaultValue="new">
          <TabsList className="mb-4">
            <TabsTrigger value="new" className="text-xs gap-1"><Plus size={11} /> New Ticket</TabsTrigger>
            <TabsTrigger value="tickets" className="text-xs gap-1"><MessageCircle size={11} /> My Tickets ({MOCK_TICKETS.length})</TabsTrigger>
          </TabsList>

          {/* New Ticket */}
          <TabsContent value="new">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Submit a Support Ticket</CardTitle>
                <CardDescription>We typically respond within 24 hours on business days.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Subject *</Label>
                    <Input
                      placeholder="Briefly describe your issue"
                      value={form.subject}
                      onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}
                      className="h-9 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label className="text-xs">Category</Label>
                      <Select value={form.category} onValueChange={v => setForm(f => ({ ...f, category: v }))}>
                        <SelectTrigger className="h-9 text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="general">General</SelectItem>
                          <SelectItem value="account">Account</SelectItem>
                          <SelectItem value="trading">Trading</SelectItem>
                          <SelectItem value="wallet">Wallet</SelectItem>
                          <SelectItem value="security">Security</SelectItem>
                          <SelectItem value="kyc">KYC</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Priority</Label>
                      <Select value={form.priority} onValueChange={v => setForm(f => ({ ...f, priority: v }))}>
                        <SelectTrigger className="h-9 text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Message *</Label>
                    <Textarea
                      placeholder="Please describe your issue in detail. Include any relevant order IDs, transaction hashes, or screenshots."
                      value={form.message}
                      onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                      className="min-h-32 text-sm resize-none"
                    />
                  </div>
                  <Button type="submit" disabled={submitting} className="w-full gap-2">
                    {submitting ? <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" /> : <Plus size={14} />}
                    {submitting ? "Submitting..." : "Submit Ticket"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* My Tickets */}
          <TabsContent value="tickets">
            <div className="space-y-3">
              {MOCK_TICKETS.map((ticket) => (
                <div key={ticket.id} className="p-4 rounded-xl border border-border bg-card/50 hover:border-primary/20 transition-colors cursor-pointer">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-start gap-2">
                      <div>
                        <div className="text-sm font-medium">{ticket.subject}</div>
                        <div className="text-xs text-muted-foreground mt-0.5 flex items-center gap-2">
                          <span className="font-mono">{ticket.id}</span>
                          <span>·</span>
                          <span>{ticket.category}</span>
                          <span>·</span>
                          <span>{ticket.date}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant="secondary" className={cn("text-[10px]", PRIORITY_STYLES[ticket.priority])}>
                        {ticket.priority}
                      </Badge>
                      <Badge variant="secondary" className={cn("text-[10px]", STATUS_STYLES[ticket.status])}>
                        {ticket.status.replace("_", " ")}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock size={10} />
                    Last reply: {ticket.lastReply}
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
