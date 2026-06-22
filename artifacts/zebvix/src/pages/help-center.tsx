import { useState } from "react";
import { AppLayout } from "@/components/layout";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Link } from "wouter";
import {
  Search, BookOpen, Shield, Wallet, TrendingUp, Settings, Users,
  HelpCircle, ChevronRight, MessageCircle, Phone, Mail,
} from "lucide-react";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  {
    icon: BookOpen, title: "Getting Started", count: 8,
    articles: [
      "How to create an account",
      "Verifying your email address",
      "Completing your profile",
      "Understanding trading pairs",
      "Placing your first order",
    ],
  },
  {
    icon: Shield, title: "Security", count: 6,
    articles: [
      "Enabling two-factor authentication",
      "Setting up email OTP",
      "Managing active sessions",
      "IP whitelist configuration",
      "Recognizing phishing attempts",
    ],
  },
  {
    icon: Wallet, title: "Wallet & Funds", count: 7,
    articles: [
      "How to deposit funds",
      "How to withdraw funds",
      "Internal transfers explained",
      "Understanding wallet balances",
      "Transaction fees breakdown",
    ],
  },
  {
    icon: TrendingUp, title: "Trading", count: 10,
    articles: [
      "Market vs. Limit orders",
      "Reading the order book",
      "Understanding candlestick charts",
      "Order status explained",
      "Partial fills and cancellations",
    ],
  },
  {
    icon: Settings, title: "Account Settings", count: 5,
    articles: [
      "Changing your password",
      "Updating profile information",
      "Notification preferences",
      "Theme and language settings",
      "API key management",
    ],
  },
  {
    icon: Users, title: "Referral Program", count: 4,
    articles: [
      "How referrals work",
      "Earning rewards",
      "Referral terms and conditions",
      "Tracking your referrals",
    ],
  },
];

const FAQS = [
  { category: "Account", q: "How do I reset my password?", a: "Go to the login page and click 'Forgot Password'. Enter your registered email address and we'll send you a reset link valid for 1 hour." },
  { category: "Trading", q: "What is the minimum order size?", a: "The minimum order size is 0.001 BTC equivalent per trade. This applies to all trading pairs on the platform." },
  { category: "Wallet", q: "How long do withdrawals take?", a: "Withdrawals are processed within 1-24 hours depending on network congestion. You'll receive an email notification when your withdrawal is complete." },
  { category: "Security", q: "What should I do if I suspect unauthorized access?", a: "Immediately change your password, revoke all sessions in Security Center, and contact our support team. Enable 2FA if you haven't already." },
  { category: "Trading", q: "Can I cancel an open order?", a: "Yes. Go to Trade → Open Orders and click Cancel next to any open order. Market orders cannot be cancelled once executed." },
  { category: "Account", q: "How do I complete KYC verification?", a: "KYC verification is coming soon. You'll be able to upload your government ID and proof of address directly from your profile page." },
  { category: "Referral", q: "When do I receive my referral reward?", a: "Referral rewards are credited within 24 hours after your referred friend completes their first trade of any size." },
  { category: "Wallet", q: "Are my funds insured?", a: "We implement industry-standard security measures including cold storage and multi-signature wallets. Full insurance details will be published in our terms of service." },
];

const CATEGORY_COLORS: Record<string, string> = {
  Account: "text-blue-400 bg-blue-400/10",
  Trading: "text-emerald-400 bg-emerald-400/10",
  Wallet: "text-purple-400 bg-purple-400/10",
  Security: "text-red-400 bg-red-400/10",
  Referral: "text-yellow-400 bg-yellow-400/10",
};

export default function HelpCenterPage() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const filteredFAQs = FAQS.filter(faq =>
    !search || faq.q.toLowerCase().includes(search.toLowerCase()) || faq.a.toLowerCase().includes(search.toLowerCase())
  ).filter(faq =>
    !activeCategory || faq.category === activeCategory
  );

  return (
    <AppLayout>
      <div className="px-4 md:px-6 py-8 max-w-4xl mx-auto">
        {/* Hero */}
        <div className="text-center mb-10">
          <Badge variant="secondary" className="mb-4 text-primary border-primary/20 bg-primary/10">Help Center</Badge>
          <h1 className="text-3xl font-bold mb-3">How can we help?</h1>
          <p className="text-muted-foreground mb-6">Browse our knowledge base or search for answers.</p>
          <div className="relative max-w-md mx-auto">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search articles, guides, FAQs..."
              className="pl-9 h-10"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Categories */}
        {!search && (
          <div className="mb-10">
            <h2 className="text-base font-semibold mb-4">Browse by Category</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {CATEGORIES.map((cat) => (
                <div
                  key={cat.title}
                  className={cn(
                    "p-4 rounded-xl border cursor-pointer transition-colors",
                    activeCategory === cat.title
                      ? "border-primary/40 bg-primary/5"
                      : "border-border bg-card/50 hover:border-primary/20"
                  )}
                  onClick={() => setActiveCategory(activeCategory === cat.title ? null : cat.title)}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                      <cat.icon size={15} className="text-primary" />
                    </div>
                    <span className="text-sm font-medium">{cat.title}</span>
                  </div>
                  <div className="text-xs text-muted-foreground">{cat.count} articles</div>
                  <div className="mt-2 space-y-1">
                    {cat.articles.slice(0, 2).map((a) => (
                      <div key={a} className="text-xs text-muted-foreground/70 flex items-center gap-1">
                        <ChevronRight size={9} className="text-primary flex-shrink-0" />
                        {a}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* FAQ */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold flex items-center gap-2">
              <HelpCircle size={15} className="text-primary" />
              {activeCategory ? `${activeCategory} FAQs` : "Frequently Asked Questions"}
            </h2>
            {activeCategory && (
              <button className="text-xs text-primary hover:underline" onClick={() => setActiveCategory(null)}>
                Clear filter
              </button>
            )}
          </div>
          {filteredFAQs.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground text-sm">
              No results found for "{search}". Try a different search term.
            </div>
          ) : (
            <Accordion type="single" collapsible className="space-y-2">
              {filteredFAQs.map((faq, i) => (
                <AccordionItem key={i} value={`faq-${i}`} className="border border-border rounded-lg px-4 bg-card/50">
                  <AccordionTrigger className="text-sm font-medium py-4 hover:no-underline">
                    <div className="flex items-center gap-2 text-left">
                      <Badge variant="secondary" className={cn("text-[10px] shrink-0", CATEGORY_COLORS[faq.category])}>
                        {faq.category}
                      </Badge>
                      {faq.q}
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="text-sm text-muted-foreground pb-4 leading-relaxed">
                    {faq.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </div>

        {/* Contact Support */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { icon: MessageCircle, title: "Submit a Ticket", desc: "Open a support request", href: "/support", cta: "Open ticket" },
            { icon: Mail, title: "Email Support", desc: "support@zebvix.com", href: "mailto:support@zebvix.com", cta: "Send email" },
            { icon: Phone, title: "Response Time", desc: "< 24 hours on business days", href: "#", cta: "Learn more" },
          ].map((item) => (
            <div key={item.title} className="p-5 rounded-xl border border-border bg-card/50 text-center">
              <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
                <item.icon size={18} className="text-primary" />
              </div>
              <h3 className="font-semibold text-sm mb-1">{item.title}</h3>
              <p className="text-xs text-muted-foreground mb-3">{item.desc}</p>
              <Link href={item.href}>
                <button className="text-xs text-primary hover:underline">{item.cta} →</button>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
