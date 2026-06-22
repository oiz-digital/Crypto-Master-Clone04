import { useState, useEffect } from "react";
import {
  useGetGeneralSettings, useUpdateGeneralSettings,
  useGetSecuritySettings, useUpdateSecuritySettings,
  useGetEmailSettings, useUpdateEmailSettings, useTestEmailSettings,
  useGetSmsSettings, useUpdateSmsSettings,
  useGetApiSettings, useUpdateApiSettings,
  useGetBrandingSettings, useUpdateBrandingSettings,
} from "@workspace/api-client-react";
import { AdminLayout } from "./layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Save, Send } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "general", label: "General" },
  { id: "security", label: "Security" },
  { id: "email", label: "Email" },
  { id: "sms", label: "SMS" },
  { id: "api", label: "API" },
  { id: "branding", label: "Branding" },
] as const;

type TabId = (typeof TABS)[number]["id"];

function Field({ label, value, onChange, type = "text", hint }: {
  label: string; value: string; onChange: (v: string) => void; type?: string; hint?: string;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <Input type={type} value={value} onChange={(e) => onChange(e.target.value)} className="h-8 text-sm" />
      {hint && <p className="text-[10px] text-muted-foreground">{hint}</p>}
    </div>
  );
}

function BoolField({ label, value, onChange, hint }: {
  label: string; value: boolean; onChange: (v: boolean) => void; hint?: string;
}) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-border/50 last:border-0">
      <div>
        <div className="text-sm font-medium">{label}</div>
        {hint && <div className="text-[10px] text-muted-foreground">{hint}</div>}
      </div>
      <button
        type="button"
        onClick={() => onChange(!value)}
        className={cn(
          "relative w-9 h-5 rounded-full transition-colors",
          value ? "bg-primary" : "bg-muted"
        )}
      >
        <span className={cn(
          "absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform shadow",
          value && "translate-x-4"
        )} />
      </button>
    </div>
  );
}

function GeneralTab() {
  const { toast } = useToast();
  const { data, isLoading } = useGetGeneralSettings();
  const update = useUpdateGeneralSettings();
  const [form, setForm] = useState<Record<string, string>>({});
  const f = (k: string) => form[k] ?? (data as any)?.[k] ?? "";
  const set = (k: string) => (v: string) => setForm(p => ({ ...p, [k]: v }));

  function save() {
    update.mutate({ data: { ...((data as any) ?? {}), ...form } as any }, {
      onSuccess: () => toast({ title: "General settings saved" }),
      onError: () => toast({ title: "Error", variant: "destructive" }),
    });
  }

  if (isLoading) return <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-10" />)}</div>;

  return (
    <div className="space-y-4">
      <Field label="Site Name" value={f("siteName")} onChange={set("siteName")} />
      <Field label="Support Email" value={f("supportEmail")} onChange={set("supportEmail")} type="email" />
      <Field label="Contact Phone" value={f("contactPhone")} onChange={set("contactPhone")} />
      <Field label="Maintenance Message" value={f("maintenanceMessage")} onChange={set("maintenanceMessage")} hint="Shown when maintenance mode is enabled" />
      <Button size="sm" onClick={save} disabled={update.isPending} className="gap-1.5">
        {update.isPending ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />} Save
      </Button>
    </div>
  );
}

function SecurityTab() {
  const { toast } = useToast();
  const { data, isLoading } = useGetSecuritySettings();
  const update = useUpdateSecuritySettings();
  const [form, setForm] = useState<Record<string, any>>({});
  const f = (k: string) => form[k] !== undefined ? form[k] : (data as any)?.[k];
  const set = (k: string) => (v: any) => setForm(p => ({ ...p, [k]: v }));

  function save() {
    update.mutate({ data: { ...((data as any) ?? {}), ...form } as any }, {
      onSuccess: () => toast({ title: "Security settings saved" }),
      onError: () => toast({ title: "Error", variant: "destructive" }),
    });
  }

  if (isLoading) return <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-10" />)}</div>;

  return (
    <div className="space-y-2">
      <BoolField label="Require Email Verification" value={!!f("requireEmailVerification")} onChange={set("requireEmailVerification")} />
      <BoolField label="Require KYC for Withdrawals" value={!!f("requireKycForWithdrawal")} onChange={set("requireKycForWithdrawal")} />
      <BoolField label="Maintenance Mode" value={!!f("maintenanceMode")} onChange={set("maintenanceMode")} hint="Disables login for all non-admin users" />
      <BoolField label="Allow Registration" value={!!f("allowRegistration")} onChange={set("allowRegistration")} />
      <div className="pt-2">
        <Field label="Max Login Attempts" value={String(f("maxLoginAttempts") ?? "")} onChange={set("maxLoginAttempts")} type="number" />
      </div>
      <Button size="sm" onClick={save} disabled={update.isPending} className="gap-1.5 mt-3">
        {update.isPending ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />} Save
      </Button>
    </div>
  );
}

function EmailTab() {
  const { toast } = useToast();
  const { data, isLoading } = useGetEmailSettings();
  const update = useUpdateEmailSettings();
  const testEmail = useTestEmailSettings();
  const [form, setForm] = useState<Record<string, string>>({});
  const f = (k: string) => form[k] ?? (data as any)?.[k] ?? "";
  const set = (k: string) => (v: string) => setForm(p => ({ ...p, [k]: v }));

  function save() {
    update.mutate({ data: { ...((data as any) ?? {}), ...form } as any }, {
      onSuccess: () => toast({ title: "Email settings saved" }),
      onError: () => toast({ title: "Error", variant: "destructive" }),
    });
  }

  function test() {
    testEmail.mutate({ data: {} as any }, {
      onSuccess: () => toast({ title: "Test email sent" }),
      onError: () => toast({ title: "Test failed — check SMTP credentials", variant: "destructive" }),
    });
  }

  if (isLoading) return <div className="space-y-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-10" />)}</div>;

  return (
    <div className="space-y-4">
      <Field label="SMTP Host" value={f("smtpHost")} onChange={set("smtpHost")} hint="e.g. smtp.gmail.com" />
      <Field label="SMTP Port" value={f("smtpPort")} onChange={set("smtpPort")} type="number" />
      <Field label="SMTP User" value={f("smtpUser")} onChange={set("smtpUser")} />
      <Field label="SMTP Password" value={f("smtpPassword")} onChange={set("smtpPassword")} type="password" />
      <Field label="From Name" value={f("fromName")} onChange={set("fromName")} />
      <Field label="From Email" value={f("fromEmail")} onChange={set("fromEmail")} type="email" />
      <div className="flex gap-2">
        <Button size="sm" onClick={save} disabled={update.isPending} className="gap-1.5">
          {update.isPending ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />} Save
        </Button>
        <Button size="sm" variant="outline" onClick={test} disabled={testEmail.isPending} className="gap-1.5">
          {testEmail.isPending ? <Loader2 size={12} className="animate-spin" /> : <Send size={12} />} Send Test
        </Button>
      </div>
    </div>
  );
}

function SmsTab() {
  const { toast } = useToast();
  const { data, isLoading } = useGetSmsSettings();
  const update = useUpdateSmsSettings();
  const [form, setForm] = useState<Record<string, string>>({});
  const f = (k: string) => form[k] ?? (data as any)?.[k] ?? "";
  const set = (k: string) => (v: string) => setForm(p => ({ ...p, [k]: v }));

  function save() {
    update.mutate({ data: { ...((data as any) ?? {}), ...form } as any }, {
      onSuccess: () => toast({ title: "SMS settings saved" }),
      onError: () => toast({ title: "Error", variant: "destructive" }),
    });
  }

  if (isLoading) return <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-10" />)}</div>;

  return (
    <div className="space-y-4">
      <Field label="Provider" value={f("provider")} onChange={set("provider")} hint="twilio, nexmo, etc." />
      <Field label="Account SID / API Key" value={f("accountSid")} onChange={set("accountSid")} />
      <Field label="Auth Token / API Secret" value={f("authToken")} onChange={set("authToken")} type="password" />
      <Field label="From Number" value={f("fromNumber")} onChange={set("fromNumber")} hint="e.g. +1234567890" />
      <Button size="sm" onClick={save} disabled={update.isPending} className="gap-1.5">
        {update.isPending ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />} Save
      </Button>
    </div>
  );
}

function ApiTab() {
  const { toast } = useToast();
  const { data, isLoading } = useGetApiSettings();
  const update = useUpdateApiSettings();
  const [form, setForm] = useState<Record<string, any>>({});
  const f = (k: string) => form[k] !== undefined ? form[k] : (data as any)?.[k];
  const set = (k: string) => (v: any) => setForm(p => ({ ...p, [k]: v }));

  function save() {
    update.mutate({ data: { ...((data as any) ?? {}), ...form } as any }, {
      onSuccess: () => toast({ title: "API settings saved" }),
      onError: () => toast({ title: "Error", variant: "destructive" }),
    });
  }

  if (isLoading) return <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-10" />)}</div>;

  return (
    <div className="space-y-3">
      <BoolField label="Enable Public API" value={!!f("enablePublicApi")} onChange={set("enablePublicApi")} />
      <BoolField label="Rate Limiting" value={!!f("rateLimitEnabled")} onChange={set("rateLimitEnabled")} />
      <div className="pt-2">
        <Field label="Rate Limit (req/min)" value={String(f("rateLimitPerMinute") ?? "")} onChange={set("rateLimitPerMinute")} type="number" />
      </div>
      <Button size="sm" onClick={save} disabled={update.isPending} className="gap-1.5 mt-2">
        {update.isPending ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />} Save
      </Button>
    </div>
  );
}

function BrandingTab() {
  const { toast } = useToast();
  const { data, isLoading } = useGetBrandingSettings();
  const update = useUpdateBrandingSettings();
  const [form, setForm] = useState<Record<string, string>>({});
  const f = (k: string) => form[k] ?? (data as any)?.[k] ?? "";
  const set = (k: string) => (v: string) => setForm(p => ({ ...p, [k]: v }));

  function save() {
    update.mutate({ data: { ...((data as any) ?? {}), ...form } as any }, {
      onSuccess: () => toast({ title: "Branding settings saved" }),
      onError: () => toast({ title: "Error", variant: "destructive" }),
    });
  }

  if (isLoading) return <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-10" />)}</div>;

  return (
    <div className="space-y-4">
      <Field label="Exchange Name" value={f("exchangeName")} onChange={set("exchangeName")} />
      <Field label="Logo URL" value={f("logoUrl")} onChange={set("logoUrl")} hint="Full URL to your exchange logo" />
      <Field label="Favicon URL" value={f("faviconUrl")} onChange={set("faviconUrl")} />
      <Field label="Primary Color" value={f("primaryColor")} onChange={set("primaryColor")} hint="Hex color, e.g. #3b82f6" />
      <Field label="Support URL" value={f("supportUrl")} onChange={set("supportUrl")} />
      <Button size="sm" onClick={save} disabled={update.isPending} className="gap-1.5">
        {update.isPending ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />} Save
      </Button>
    </div>
  );
}

export default function AdminSettingsPage() {
  const [tab, setTab] = useState<TabId>("general");

  return (
    <AdminLayout>
      <div className="p-6 space-y-5 max-w-3xl mx-auto">
        <div>
          <h1 className="text-xl font-bold">Platform Settings</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Configure exchange-wide preferences</p>
        </div>

        <div className="flex border-b border-border overflow-x-auto">
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={cn(
                "px-4 py-2 text-sm font-medium whitespace-nowrap border-b-2 -mb-px transition-colors",
                tab === id ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="border border-border rounded-lg p-5 bg-card">
          {tab === "general" && <GeneralTab />}
          {tab === "security" && <SecurityTab />}
          {tab === "email" && <EmailTab />}
          {tab === "sms" && <SmsTab />}
          {tab === "api" && <ApiTab />}
          {tab === "branding" && <BrandingTab />}
        </div>
      </div>
    </AdminLayout>
  );
}
