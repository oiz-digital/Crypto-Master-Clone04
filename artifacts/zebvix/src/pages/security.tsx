import { useState } from "react";
import { AppLayout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/use-auth";
import { useGetMe } from "@workspace/api-client-react";
import { Link } from "wouter";
import {
  Shield, Lock, Smartphone, Mail, Key, Monitor, Globe, LogOut,
  AlertTriangle, CheckCircle, Clock, MapPin, Chrome, Apple,
} from "lucide-react";
import { cn } from "@/lib/utils";

const MOCK_SESSIONS = [
  { id: "1", device: "Chrome on Windows", location: "Mumbai, India", ip: "103.x.x.x", current: true, lastActive: "Just now" },
  { id: "2", device: "Safari on iPhone", location: "Delhi, India", ip: "49.x.x.x", current: false, lastActive: "2 hours ago" },
  { id: "3", device: "Firefox on macOS", location: "Bangalore, India", ip: "117.x.x.x", current: false, lastActive: "3 days ago" },
];

const MOCK_LOGIN_HISTORY = [
  { success: true, device: "Chrome on Windows", ip: "103.x.x.x", location: "Mumbai, IN", time: "Jun 22, 2025 14:30" },
  { success: true, device: "Safari on iPhone", ip: "49.x.x.x", location: "Delhi, IN", time: "Jun 21, 2025 09:15" },
  { success: false, device: "Unknown", ip: "185.x.x.x", location: "Moscow, RU", time: "Jun 20, 2025 03:42" },
  { success: true, device: "Chrome on Windows", ip: "103.x.x.x", location: "Mumbai, IN", time: "Jun 19, 2025 11:05" },
  { success: true, device: "Firefox on macOS", ip: "117.x.x.x", location: "Bangalore, IN", time: "Jun 18, 2025 16:22" },
];

function SecurityScore({ score }: { score: number }) {
  const label = score >= 80 ? "Strong" : score >= 50 ? "Medium" : "Weak";
  const color = score >= 80 ? "text-emerald-400" : score >= 50 ? "text-yellow-400" : "text-red-400";
  return (
    <div className="p-5 rounded-xl border border-border bg-card/50">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium">Security Score</span>
        <span className={cn("text-lg font-bold", color)}>{label}</span>
      </div>
      <Progress value={score} className="h-2 mb-2" />
      <div className="text-xs text-muted-foreground">{score}/100 — Complete all security steps to reach 100</div>
    </div>
  );
}

export default function SecurityPage() {
  const { data: user } = useGetMe();
  const [emailOtp, setEmailOtp] = useState(user?.emailVerified ?? false);
  const [smsOtp, setSmsOtp] = useState(user?.phoneVerified ?? false);
  const [twoFa, setTwoFa] = useState(false);

  const score = Math.min(100,
    (emailOtp ? 25 : 0) +
    (smsOtp ? 20 : 0) +
    (twoFa ? 30 : 0) +
    25 // base score for having account
  );

  return (
    <AppLayout>
      <div className="px-4 md:px-6 py-6 max-w-3xl mx-auto">
        <div className="mb-6">
          <h1 className="text-xl font-bold mb-1">Security Center</h1>
          <p className="text-sm text-muted-foreground">Manage your account security and active sessions.</p>
        </div>

        <SecurityScore score={score} />

        <div className="mt-6 space-y-4">
          {/* Authentication */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Shield size={15} className="text-primary" /> Authentication
              </CardTitle>
              <CardDescription>Manage how you sign in to your account.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Password */}
              <div className="flex items-center justify-between py-3 border-b border-border">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Lock size={15} className="text-primary" />
                  </div>
                  <div>
                    <div className="text-sm font-medium">Password</div>
                    <div className="text-xs text-muted-foreground">Last changed: Never</div>
                  </div>
                </div>
                <Link href="/profile">
                  <Button variant="outline" size="sm" className="h-7 text-xs">Change</Button>
                </Link>
              </div>

              {/* Email OTP */}
              <div className="flex items-center justify-between py-3 border-b border-border">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Mail size={15} className="text-primary" />
                  </div>
                  <div>
                    <div className="text-sm font-medium">Email OTP</div>
                    <div className="text-xs text-muted-foreground">
                      {user?.emailVerified ? `Verified: ${user.email}` : "Email not verified"}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {user?.emailVerified
                    ? <Badge variant="secondary" className="text-emerald-400 border-emerald-400/20 bg-emerald-400/10 text-[10px]">Verified</Badge>
                    : <Badge variant="secondary" className="text-yellow-400 border-yellow-400/20 bg-yellow-400/10 text-[10px]">Unverified</Badge>
                  }
                  <Switch checked={emailOtp} onCheckedChange={setEmailOtp} />
                </div>
              </div>

              {/* SMS OTP */}
              <div className="flex items-center justify-between py-3 border-b border-border">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Smartphone size={15} className="text-primary" />
                  </div>
                  <div>
                    <div className="text-sm font-medium">SMS OTP</div>
                    <div className="text-xs text-muted-foreground">
                      {user?.phone ? `Phone: ${user.phone}` : "No phone number added"}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {user?.phone
                    ? <Badge variant="secondary" className="text-emerald-400 border-emerald-400/20 bg-emerald-400/10 text-[10px]">Added</Badge>
                    : <Badge variant="secondary" className="text-muted-foreground text-[10px]">Not set</Badge>
                  }
                  <Switch checked={smsOtp} onCheckedChange={setSmsOtp} />
                </div>
              </div>

              {/* 2FA */}
              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Key size={15} className="text-primary" />
                  </div>
                  <div>
                    <div className="text-sm font-medium">Google Authenticator (2FA)</div>
                    <div className="text-xs text-muted-foreground">TOTP-based two-factor authentication</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-[10px] text-muted-foreground">Coming soon</Badge>
                  <Switch checked={twoFa} onCheckedChange={setTwoFa} disabled />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Active Sessions */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Monitor size={15} className="text-primary" /> Active Sessions
              </CardTitle>
              <CardDescription>Devices currently logged in to your account.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {MOCK_SESSIONS.map((session) => (
                <div key={session.id} className="flex items-center justify-between p-3 rounded-lg border border-border bg-muted/20">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-card border border-border flex items-center justify-center">
                      {session.device.includes("iPhone") || session.device.includes("Safari") ? <Apple size={14} /> : <Chrome size={14} />}
                    </div>
                    <div>
                      <div className="text-sm font-medium flex items-center gap-2">
                        {session.device}
                        {session.current && <Badge variant="secondary" className="text-[9px] text-emerald-400 bg-emerald-400/10 border-emerald-400/20 h-4 px-1">Current</Badge>}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                        <span className="flex items-center gap-1"><MapPin size={10} />{session.location}</span>
                        <span className="flex items-center gap-1"><Clock size={10} />{session.lastActive}</span>
                      </div>
                    </div>
                  </div>
                  {!session.current && (
                    <Button variant="ghost" size="sm" className="h-7 text-xs text-red-400 hover:text-red-400 hover:bg-red-400/10">
                      <LogOut size={11} className="mr-1" /> Revoke
                    </Button>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Login History */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Globe size={15} className="text-primary" /> Login History
              </CardTitle>
              <CardDescription>Recent sign-in activity on your account.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {MOCK_LOGIN_HISTORY.map((log, i) => (
                  <div key={i} className="flex items-center justify-between py-2.5 border-b border-border last:border-0">
                    <div className="flex items-center gap-3">
                      <div className={cn("w-7 h-7 rounded-full flex items-center justify-center",
                        log.success ? "bg-emerald-400/10" : "bg-red-400/10")}>
                        {log.success ? <CheckCircle size={13} className="text-emerald-400" /> : <AlertTriangle size={13} className="text-red-400" />}
                      </div>
                      <div>
                        <div className="text-sm">{log.device}</div>
                        <div className="text-xs text-muted-foreground flex items-center gap-2">
                          <MapPin size={10} />{log.location}
                          <span>·</span>
                          {log.ip}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-muted-foreground">{log.time}</div>
                      <Badge variant="secondary" className={cn("text-[9px] mt-0.5",
                        log.success ? "text-emerald-400 bg-emerald-400/10" : "text-red-400 bg-red-400/10")}>
                        {log.success ? "Success" : "Failed"}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Danger Zone */}
          <Card className="border-red-400/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2 text-red-400">
                <AlertTriangle size={15} /> Danger Zone
              </CardTitle>
              <CardDescription>Irreversible account actions.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium">Revoke all sessions</div>
                  <div className="text-xs text-muted-foreground">Sign out all other devices except this one.</div>
                </div>
                <Button variant="outline" size="sm" className="h-7 text-xs text-red-400 border-red-400/30 hover:bg-red-400/10">
                  Revoke all
                </Button>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium">Deactivate account</div>
                  <div className="text-xs text-muted-foreground">Temporarily disable your account.</div>
                </div>
                <Button variant="outline" size="sm" className="h-7 text-xs text-red-400 border-red-400/30 hover:bg-red-400/10">
                  Deactivate
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
