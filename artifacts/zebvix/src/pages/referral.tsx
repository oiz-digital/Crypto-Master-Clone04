import { useState } from "react";
import { AppLayout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useGetMe } from "@workspace/api-client-react";
import { Users, Gift, Copy, Check, TrendingUp, Award, Share2, DollarSign, ChevronRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const MOCK_REFERRALS = [
  { user: "user_***@gmail.com", date: "Jun 18, 2025", status: "active", reward: "$5.00" },
  { user: "trade_***@hotmail.com", date: "Jun 15, 2025", status: "active", reward: "$5.00" },
  { user: "crypto_***@yahoo.com", date: "Jun 10, 2025", status: "pending", reward: "$0.00" },
  { user: "inv_***@gmail.com", date: "Jun 05, 2025", status: "active", reward: "$5.00" },
];

function StatCard({ icon: Icon, label, value, sub }: { icon: any; label: string; value: string; sub?: string }) {
  return (
    <div className="p-5 rounded-xl border border-border bg-card/50 flex items-center gap-4">
      <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
        <Icon size={18} className="text-primary" />
      </div>
      <div>
        <div className="text-xs text-muted-foreground mb-0.5">{label}</div>
        <div className="text-xl font-bold">{value}</div>
        {sub && <div className="text-[11px] text-muted-foreground mt-0.5">{sub}</div>}
      </div>
    </div>
  );
}

export default function ReferralPage() {
  const { data: user } = useGetMe();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const referralCode = user ? `ZBV${user.id.slice(0, 8).toUpperCase()}` : "ZBV--------";
  const referralLink = `${window.location.origin}/register?ref=${referralCode}`;

  function copyCode() {
    navigator.clipboard.writeText(referralCode);
    setCopied(true);
    toast({ title: "Copied!", description: "Referral code copied to clipboard." });
    setTimeout(() => setCopied(false), 2000);
  }

  function copyLink() {
    navigator.clipboard.writeText(referralLink);
    toast({ title: "Copied!", description: "Referral link copied to clipboard." });
  }

  return (
    <AppLayout>
      <div className="px-4 md:px-6 py-6 max-w-3xl mx-auto">
        <div className="mb-6">
          <h1 className="text-xl font-bold mb-1">Referral Program</h1>
          <p className="text-sm text-muted-foreground">Invite friends and earn rewards for every successful referral.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <StatCard icon={Users} label="Total Referrals" value="4" sub="2 active" />
          <StatCard icon={DollarSign} label="Total Earned" value="$15.00" sub="USDT rewards" />
          <StatCard icon={Gift} label="Pending Rewards" value="$0.00" sub="Awaiting" />
          <StatCard icon={TrendingUp} label="Conversion Rate" value="75%" sub="3/4 active" />
        </div>

        {/* Referral Code */}
        <Card className="mb-4">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Gift size={15} className="text-primary" /> Your Referral Code
            </CardTitle>
            <CardDescription>Share this code with friends to earn rewards when they register and trade.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <div className="flex-1 bg-muted/50 border border-border rounded-lg px-4 py-3 font-mono text-lg font-bold tracking-widest text-primary text-center">
                {referralCode}
              </div>
              <Button onClick={copyCode} variant="outline" className="px-4">
                {copied ? <Check size={15} className="text-emerald-400" /> : <Copy size={15} />}
              </Button>
            </div>

            <div className="space-y-2">
              <div className="text-xs text-muted-foreground font-medium">Referral Link</div>
              <div className="flex gap-2">
                <Input readOnly value={referralLink} className="text-xs font-mono bg-muted/30 flex-1" />
                <Button onClick={copyLink} variant="outline" size="sm" className="gap-1 text-xs shrink-0">
                  <Share2 size={12} /> Share
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* How it works */}
        <Card className="mb-4">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Award size={15} className="text-primary" /> How It Works
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { step: "1", title: "Share your code", desc: "Send your unique referral code or link to friends." },
                { step: "2", title: "Friend registers", desc: "They sign up using your code and complete verification." },
                { step: "3", title: "You both earn", desc: "Get $5 USDT reward when your friend makes their first trade." },
              ].map((item) => (
                <div key={item.step} className="text-center">
                  <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold text-sm mx-auto mb-3">
                    {item.step}
                  </div>
                  <h3 className="text-sm font-semibold mb-1">{item.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 rounded-lg bg-primary/5 border border-primary/20 text-xs text-muted-foreground text-center">
              💡 You earn <span className="text-primary font-semibold">$5 USDT</span> per successful referral. Your friend gets a <span className="text-primary font-semibold">10% fee discount</span> for 30 days.
            </div>
          </CardContent>
        </Card>

        {/* Referral History */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Users size={15} className="text-primary" /> Referral History
            </CardTitle>
            <CardDescription>List of users you have referred to Zebvix.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {MOCK_REFERRALS.map((ref, i) => (
                <div key={i} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-xs font-bold text-primary">
                      {ref.user[0].toUpperCase()}
                    </div>
                    <div>
                      <div className="text-sm font-medium">{ref.user}</div>
                      <div className="text-xs text-muted-foreground">{ref.date}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="secondary" className={cn("text-[10px]",
                      ref.status === "active" ? "text-emerald-400 bg-emerald-400/10 border-emerald-400/20" : "text-yellow-400 bg-yellow-400/10 border-yellow-400/20")}>
                      {ref.status}
                    </Badge>
                    <span className="text-sm font-medium text-primary">{ref.reward}</span>
                  </div>
                </div>
              ))}
            </div>
            {MOCK_REFERRALS.length === 0 && (
              <div className="text-center py-8 text-muted-foreground text-sm">
                No referrals yet. Share your code to start earning!
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
