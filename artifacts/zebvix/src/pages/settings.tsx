import { useState } from "react";
import { AppLayout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Moon, Sun, Globe, Bell, Eye, Palette, Monitor, Check } from "lucide-react";
import { cn } from "@/lib/utils";

const THEMES = [
  { value: "dark", label: "Dark", icon: Moon, desc: "Easy on the eyes" },
  { value: "light", label: "Light", icon: Sun, desc: "Clean and bright" },
  { value: "system", label: "System", icon: Monitor, desc: "Match OS setting" },
];

const LANGUAGES = [
  { value: "en", label: "English", flag: "🇺🇸" },
  { value: "hi", label: "हिन्दी (Hindi)", flag: "🇮🇳" },
  { value: "zh", label: "中文 (Chinese)", flag: "🇨🇳" },
  { value: "ar", label: "العربية (Arabic)", flag: "🇸🇦" },
  { value: "es", label: "Español (Spanish)", flag: "🇪🇸" },
  { value: "fr", label: "Français (French)", flag: "🇫🇷" },
  { value: "de", label: "Deutsch (German)", flag: "🇩🇪" },
  { value: "ja", label: "日本語 (Japanese)", flag: "🇯🇵" },
  { value: "ko", label: "한국어 (Korean)", flag: "🇰🇷" },
  { value: "ru", label: "Русский (Russian)", flag: "🇷🇺" },
];

const CURRENCIES = [
  { value: "USD", label: "US Dollar (USD)", symbol: "$" },
  { value: "INR", label: "Indian Rupee (INR)", symbol: "₹" },
  { value: "EUR", label: "Euro (EUR)", symbol: "€" },
  { value: "GBP", label: "British Pound (GBP)", symbol: "£" },
  { value: "AED", label: "UAE Dirham (AED)", symbol: "د.إ" },
];

export default function SettingsPage() {
  const { toast } = useToast();
  const [theme, setTheme] = useState("dark");
  const [language, setLanguage] = useState("en");
  const [currency, setCurrency] = useState("USD");
  const [notifications, setNotifications] = useState({
    email: true,
    browser: true,
    trades: true,
    deposits: true,
    withdrawals: true,
    security: true,
    announcements: false,
    newsletter: false,
  });

  function save() {
    toast({ title: "Settings saved", description: "Your preferences have been updated." });
  }

  return (
    <AppLayout>
      <div className="px-4 md:px-6 py-6 max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-xl font-bold mb-1">Settings</h1>
          <p className="text-sm text-muted-foreground">Customize your Zebvix experience.</p>
        </div>

        <div className="space-y-4">
          {/* Theme */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Palette size={15} className="text-primary" /> Appearance
              </CardTitle>
              <CardDescription>Choose how Zebvix looks and feels.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-2">
                {THEMES.map((t) => (
                  <button
                    key={t.value}
                    onClick={() => setTheme(t.value)}
                    className={cn(
                      "p-3 rounded-xl border text-center transition-all",
                      theme === t.value
                        ? "border-primary/50 bg-primary/10"
                        : "border-border bg-card/50 hover:border-primary/20"
                    )}
                  >
                    <div className="flex justify-center mb-2">
                      <t.icon size={18} className={theme === t.value ? "text-primary" : "text-muted-foreground"} />
                    </div>
                    <div className="text-xs font-medium">{t.label}</div>
                    <div className="text-[10px] text-muted-foreground">{t.desc}</div>
                    {theme === t.value && (
                      <div className="flex justify-center mt-1">
                        <Check size={11} className="text-primary" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Language & Currency */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Globe size={15} className="text-primary" /> Language & Region
              </CardTitle>
              <CardDescription>Set your preferred language and display currency.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Language</Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LANGUAGES.map((l) => (
                      <SelectItem key={l.value} value={l.value}>
                        <span className="flex items-center gap-2">
                          <span>{l.flag}</span>
                          <span>{l.label}</span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-[11px] text-muted-foreground">More languages coming soon. Currently only English is fully translated.</p>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Display Currency</Label>
                <Select value={currency} onValueChange={setCurrency}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CURRENCIES.map((c) => (
                      <SelectItem key={c.value} value={c.value}>
                        <span className="flex items-center gap-2">
                          <span className="font-mono text-muted-foreground">{c.symbol}</span>
                          <span>{c.label}</span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-[11px] text-muted-foreground">Prices displayed in your chosen currency. Market data is still priced in USDT.</p>
              </div>
            </CardContent>
          </Card>

          {/* Notifications */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Bell size={15} className="text-primary" /> Notifications
              </CardTitle>
              <CardDescription>Configure what alerts you receive and how.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Channels */}
              <div>
                <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">Channels</div>
                <div className="space-y-3">
                  {[
                    { key: "email", label: "Email Notifications", desc: "Receive alerts via email" },
                    { key: "browser", label: "Browser Notifications", desc: "Push notifications in browser" },
                  ].map((item) => (
                    <div key={item.key} className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-medium">{item.label}</div>
                        <div className="text-xs text-muted-foreground">{item.desc}</div>
                      </div>
                      <Switch
                        checked={notifications[item.key as keyof typeof notifications]}
                        onCheckedChange={v => setNotifications(n => ({ ...n, [item.key]: v }))}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Event types */}
              <div>
                <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">Event Types</div>
                <div className="space-y-3">
                  {[
                    { key: "trades", label: "Order Fills & Trades", desc: "When your orders are filled" },
                    { key: "deposits", label: "Deposits", desc: "When funds are credited" },
                    { key: "withdrawals", label: "Withdrawals", desc: "When withdrawals are processed" },
                    { key: "security", label: "Security Alerts", desc: "New logins and suspicious activity" },
                    { key: "announcements", label: "Platform Announcements", desc: "Maintenance, new features" },
                    { key: "newsletter", label: "Newsletter", desc: "Weekly market insights" },
                  ].map((item) => (
                    <div key={item.key} className="flex items-center justify-between">
                      <div>
                        <div className="text-sm">{item.label}</div>
                        <div className="text-xs text-muted-foreground">{item.desc}</div>
                      </div>
                      <Switch
                        checked={notifications[item.key as keyof typeof notifications]}
                        onCheckedChange={v => setNotifications(n => ({ ...n, [item.key]: v }))}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Privacy */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Eye size={15} className="text-primary" /> Privacy
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { label: "Show portfolio value", desc: "Display balances publicly in your profile" },
                { label: "Analytics & diagnostics", desc: "Help improve Zebvix with anonymous usage data" },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div>
                    <div className="text-sm">{item.label}</div>
                    <div className="text-xs text-muted-foreground">{item.desc}</div>
                  </div>
                  <Switch defaultChecked={i === 1} />
                </div>
              ))}
            </CardContent>
          </Card>

          <Button onClick={save} className="w-full">Save Settings</Button>
        </div>
      </div>
    </AppLayout>
  );
}
