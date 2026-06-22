import { AppLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Smartphone, Monitor, Download, Chrome, Star, Shield, Zap, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

const PLATFORMS = [
  {
    icon: Smartphone,
    title: "iOS App",
    subtitle: "iPhone & iPad",
    version: "v2.1.0",
    size: "45 MB",
    rating: "4.8",
    available: false,
    badge: "Coming Soon",
    description: "Full-featured trading app for iPhone and iPad with Face ID support.",
    requirements: "iOS 15.0 or later",
    store: "App Store",
  },
  {
    icon: Smartphone,
    title: "Android App",
    subtitle: "Android Phones & Tablets",
    version: "v2.1.0",
    size: "52 MB",
    rating: "4.7",
    available: false,
    badge: "Coming Soon",
    description: "Native Android app with fingerprint authentication and widget support.",
    requirements: "Android 8.0 or later",
    store: "Google Play",
  },
  {
    icon: Monitor,
    title: "Desktop App",
    subtitle: "Windows & macOS",
    version: "v1.5.0",
    size: "120 MB",
    rating: "4.9",
    available: false,
    badge: "Coming Soon",
    description: "Professional desktop trading terminal with advanced charting tools.",
    requirements: "Windows 10 / macOS 12 or later",
    store: "Direct Download",
  },
  {
    icon: Chrome,
    title: "Browser Extension",
    subtitle: "Chrome & Firefox",
    version: "v1.0.0",
    size: "5 MB",
    rating: "4.6",
    available: false,
    badge: "Coming Soon",
    description: "Quick-access price tracker and portfolio monitor right in your browser.",
    requirements: "Chrome 90+ / Firefox 88+",
    store: "Web Store",
  },
];

const FEATURES = [
  { icon: Shield, label: "Biometric Auth", desc: "Face ID, fingerprint, and PIN protection" },
  { icon: Zap, label: "Real-time Data", desc: "Live prices and order book via WebSocket" },
  { icon: RefreshCw, label: "Sync Across Devices", desc: "Seamless experience on all your devices" },
  { icon: Download, label: "Offline Mode", desc: "View portfolio and charts without connection" },
];

export default function DownloadsPage() {
  return (
    <AppLayout>
      <div className="px-4 md:px-6 py-8 max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <Badge variant="secondary" className="mb-4 text-primary border-primary/20 bg-primary/10">Mobile & Desktop</Badge>
          <h1 className="text-3xl font-bold mb-3">Trade on any device</h1>
          <p className="text-muted-foreground max-w-lg mx-auto leading-relaxed">
            The full Zebvix experience, available on iOS, Android, Windows, macOS and as a browser extension.
            Mobile apps are coming soon — sign up to be notified.
          </p>
        </div>

        {/* Platform cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
          {PLATFORMS.map((p) => (
            <div key={p.title} className="p-5 rounded-xl border border-border bg-card/50 hover:border-primary/20 transition-colors">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <p.icon size={22} className="text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h3 className="font-semibold">{p.title}</h3>
                    <Badge variant="secondary" className="text-[10px] text-yellow-400 bg-yellow-400/10 border-yellow-400/20">
                      {p.badge}
                    </Badge>
                  </div>
                  <div className="text-xs text-muted-foreground">{p.subtitle}</div>
                </div>
                <div className="text-right text-xs text-muted-foreground shrink-0">
                  <div className="flex items-center gap-1 justify-end mb-0.5">
                    <Star size={10} className="text-yellow-400 fill-yellow-400" />
                    {p.rating}
                  </div>
                  <div>{p.version}</div>
                </div>
              </div>

              <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{p.description}</p>

              <div className="flex items-center justify-between text-xs text-muted-foreground mb-4">
                <span>Size: {p.size}</span>
                <span>{p.requirements}</span>
              </div>

              <Button
                disabled={!p.available}
                className={cn("w-full gap-2", !p.available && "opacity-50")}
                variant={p.available ? "default" : "outline"}
              >
                <Download size={14} />
                {p.available ? `Download from ${p.store}` : `Coming to ${p.store}`}
              </Button>
            </div>
          ))}
        </div>

        {/* App features */}
        <div className="border border-border rounded-xl p-6 bg-card/30 mb-8">
          <h2 className="text-base font-semibold mb-5 text-center">What's included in the app</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {FEATURES.map((f) => (
              <div key={f.label} className="text-center">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-2">
                  <f.icon size={18} className="text-primary" />
                </div>
                <div className="text-sm font-medium mb-1">{f.label}</div>
                <div className="text-xs text-muted-foreground leading-relaxed">{f.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Notify */}
        <div className="text-center p-8 rounded-xl border border-primary/20 bg-primary/5">
          <Smartphone size={32} className="text-primary mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Get notified at launch</h2>
          <p className="text-sm text-muted-foreground mb-4">We'll email you when mobile apps are ready for download.</p>
          <div className="flex gap-2 max-w-sm mx-auto">
            <input
              type="email"
              placeholder="your@email.com"
              className="flex-1 h-9 bg-background border border-border rounded-md px-3 text-sm focus:outline-none focus:border-primary"
            />
            <Button size="sm" className="h-9 px-4">Notify me</Button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
