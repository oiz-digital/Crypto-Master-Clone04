import { useState } from "react";
import { AdminLayout } from "./layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useGetAnnouncements, useAdminCreateAnnouncement } from "@workspace/api-client-react";
import { Plus, Edit, Trash2, Eye, EyeOff, Megaphone, FileText, Image, Globe } from "lucide-react";
import { cn } from "@/lib/utils";

const MOCK_PAGES = [
  { id: "1", title: "Terms of Service", slug: "terms", status: "published", lastEdited: "Jun 10, 2025" },
  { id: "2", title: "Privacy Policy", slug: "privacy", status: "published", lastEdited: "Jun 10, 2025" },
  { id: "3", title: "Risk Disclosure", slug: "risk", status: "published", lastEdited: "Jun 10, 2025" },
  { id: "4", title: "About Us", slug: "about", status: "draft", lastEdited: "Jun 20, 2025" },
  { id: "5", title: "Careers", slug: "careers", status: "draft", lastEdited: "Jun 18, 2025" },
];

const MOCK_BANNERS = [
  { id: "1", title: "Summer Promo", type: "hero", active: true, startDate: "Jun 15", endDate: "Jun 30" },
  { id: "2", title: "KYC Reminder", type: "popup", active: false, startDate: "Jun 1", endDate: "Jun 15" },
];

function AnnouncementsTab() {
  const { data: announcements, refetch } = useGetAnnouncements();
  const { mutateAsync: create } = useAdminCreateAnnouncement();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", content: "", type: "info", active: true });

  async function handleCreate() {
    try {
      await create({ data: { ...form, type: form.type as "info" | "warning" | "maintenance" | "promotion" } });
      toast({ title: "Announcement created" });
      setOpen(false);
      setForm({ title: "", content: "", type: "info", active: true });
      refetch();
    } catch {
      toast({ title: "Failed to create", variant: "destructive" });
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-1.5 text-xs h-8"><Plus size={12} /> New Announcement</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Create Announcement</DialogTitle></DialogHeader>
            <div className="space-y-3 pt-2">
              <div className="space-y-1.5">
                <Label className="text-xs">Title</Label>
                <Input placeholder="Announcement title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="h-8 text-sm" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Content</Label>
                <Textarea placeholder="Announcement content..." value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} className="text-sm min-h-24 resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Type</Label>
                  <Select value={form.type} onValueChange={v => setForm(f => ({ ...f, type: v }))}>
                    <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="info">Info</SelectItem>
                      <SelectItem value="warning">Warning</SelectItem>
                      <SelectItem value="maintenance">Maintenance</SelectItem>
                      <SelectItem value="promo">Promo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Active</Label>
                  <div className="flex items-center h-8"><Switch checked={form.active} onCheckedChange={v => setForm(f => ({ ...f, active: v }))} /></div>
                </div>
              </div>
              <Button onClick={handleCreate} className="w-full">Create Announcement</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-2">
        {(announcements ?? []).map((ann: any) => (
          <div key={ann.id} className="p-4 rounded-xl border border-border bg-card/50 flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center mt-0.5 flex-shrink-0">
                <Megaphone size={14} className="text-primary" />
              </div>
              <div>
                <div className="text-sm font-medium">{ann.title}</div>
                <div className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{ann.content}</div>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="secondary" className="text-[10px]">{ann.type}</Badge>
                  <Badge variant="secondary" className={cn("text-[10px]", ann.active ? "text-emerald-400 bg-emerald-400/10" : "text-muted-foreground")}>
                    {ann.active ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </div>
            </div>
            <div className="flex gap-1 shrink-0">
              <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground">
                <Edit size={12} />
              </Button>
              <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground hover:text-red-400">
                <Trash2 size={12} />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PagesTab() {
  return (
    <div className="space-y-2">
      <div className="flex justify-end mb-4">
        <Button size="sm" className="gap-1.5 text-xs h-8"><Plus size={12} /> New Page</Button>
      </div>
      {MOCK_PAGES.map((page) => (
        <div key={page.id} className="p-4 rounded-xl border border-border bg-card/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <FileText size={14} className="text-primary" />
            </div>
            <div>
              <div className="text-sm font-medium">{page.title}</div>
              <div className="text-xs text-muted-foreground flex items-center gap-2">
                <Globe size={9} /> /{page.slug} · Last edited: {page.lastEdited}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className={cn("text-[10px]",
              page.status === "published" ? "text-emerald-400 bg-emerald-400/10" : "text-yellow-400 bg-yellow-400/10")}>
              {page.status}
            </Badge>
            <Button variant="ghost" size="sm" className="h-7 w-7 p-0"><Edit size={12} /></Button>
            <Button variant="ghost" size="sm" className="h-7 w-7 p-0"><Trash2 size={12} /></Button>
          </div>
        </div>
      ))}
    </div>
  );
}

function BannersTab() {
  return (
    <div className="space-y-2">
      <div className="flex justify-end mb-4">
        <Button size="sm" className="gap-1.5 text-xs h-8"><Plus size={12} /> New Banner</Button>
      </div>
      {MOCK_BANNERS.map((banner) => (
        <div key={banner.id} className="p-4 rounded-xl border border-border bg-card/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Image size={14} className="text-primary" />
            </div>
            <div>
              <div className="text-sm font-medium">{banner.title}</div>
              <div className="text-xs text-muted-foreground flex items-center gap-2">
                Type: {banner.type} · {banner.startDate} – {banner.endDate}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className={cn("text-[10px]", banner.active ? "text-emerald-400 bg-emerald-400/10" : "text-muted-foreground bg-muted/30")}>
              {banner.active ? "Active" : "Inactive"}
            </Badge>
            <Button variant="ghost" size="sm" className="h-7 w-7 p-0"><Edit size={12} /></Button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AdminCmsPage() {
  return (
    <AdminLayout>
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-xl font-bold mb-1">Content Management</h1>
          <p className="text-sm text-muted-foreground">Manage announcements, static pages, banners, and platform content.</p>
        </div>

        <Tabs defaultValue="announcements">
          <TabsList className="mb-4">
            <TabsTrigger value="announcements" className="text-xs gap-1"><Megaphone size={11} /> Announcements</TabsTrigger>
            <TabsTrigger value="pages" className="text-xs gap-1"><FileText size={11} /> Pages</TabsTrigger>
            <TabsTrigger value="banners" className="text-xs gap-1"><Image size={11} /> Banners</TabsTrigger>
          </TabsList>
          <TabsContent value="announcements"><AnnouncementsTab /></TabsContent>
          <TabsContent value="pages"><PagesTab /></TabsContent>
          <TabsContent value="banners"><BannersTab /></TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}
