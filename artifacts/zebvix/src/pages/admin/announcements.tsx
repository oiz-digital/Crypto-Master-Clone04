import { useState } from "react";
import {
  useAdminGetAnnouncements, useAdminCreateAnnouncement,
  useAdminUpdateAnnouncement, useAdminDeleteAnnouncement,
} from "@workspace/api-client-react";
import { AdminLayout } from "./layout";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, RefreshCw, Megaphone, Loader2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

const TYPE_COLORS: Record<string, string> = {
  info: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  warning: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  success: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  danger: "bg-red-500/10 text-red-400 border-red-500/20",
};

interface FormData {
  title: string;
  content: string;
  type: string;
  isActive: boolean;
}

const EMPTY: FormData = { title: "", content: "", type: "info", isActive: true };

function AnnouncementForm({
  initial,
  onSave,
  onClose,
  saving,
}: {
  initial?: FormData;
  onSave: (d: FormData) => void;
  onClose: () => void;
  saving: boolean;
}) {
  const [form, setForm] = useState<FormData>(initial ?? EMPTY);
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label className="text-xs">Title</Label>
        <Input value={form.title} onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Announcement title" />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs">Content</Label>
        <Textarea value={form.content} onChange={(e) => setForm(f => ({ ...f, content: e.target.value }))} placeholder="Announcement body…" rows={4} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs">Type</Label>
          <Select value={form.type} onValueChange={(v) => setForm(f => ({ ...f, type: v }))}>
            <SelectTrigger className="h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {["info", "warning", "success", "danger"].map((t) => (
                <SelectItem key={t} value={t} className="text-xs capitalize">{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Status</Label>
          <Select value={form.isActive ? "active" : "inactive"} onValueChange={(v) => setForm(f => ({ ...f, isActive: v === "active" }))}>
            <SelectTrigger className="h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active" className="text-xs">Active</SelectItem>
              <SelectItem value="inactive" className="text-xs">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="flex gap-2 pt-1">
        <Button onClick={() => onSave(form)} disabled={saving || !form.title || !form.content} className="flex-1">
          {saving && <Loader2 size={13} className="animate-spin mr-1.5" />}
          Save
        </Button>
        <Button variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
      </div>
    </div>
  );
}

export default function AdminAnnouncementsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const { data: announcements, isLoading, refetch } = useAdminGetAnnouncements();
  const createAnno = useAdminCreateAnnouncement();
  const updateAnno = useAdminUpdateAnnouncement();
  const deleteAnno = useAdminDeleteAnnouncement();

  function invalidate() {
    refetch();
  }

  function handleCreate(form: FormData) {
    createAnno.mutate({ data: form as any }, {
      onSuccess: () => { toast({ title: "Announcement created" }); setCreating(false); invalidate(); },
      onError: () => toast({ title: "Error", variant: "destructive" }),
    });
  }

  function handleUpdate(form: FormData) {
    updateAnno.mutate({ id: editing.id, data: form as any }, {
      onSuccess: () => { toast({ title: "Announcement updated" }); setEditing(null); invalidate(); },
      onError: () => toast({ title: "Error", variant: "destructive" }),
    });
  }

  function handleDelete(id: string) {
    setDeleting(id);
    deleteAnno.mutate({ id }, {
      onSuccess: () => { toast({ title: "Deleted" }); invalidate(); },
      onError: () => toast({ title: "Error", variant: "destructive" }),
      onSettled: () => setDeleting(null),
    });
  }

  return (
    <AdminLayout>
      <div className="p-6 space-y-5 max-w-4xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">Announcements</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Manage platform-wide announcements</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-1.5 h-8" onClick={() => refetch()}>
              <RefreshCw size={12} />
            </Button>
            <Button size="sm" className="gap-1.5 h-8" onClick={() => setCreating(true)}>
              <Plus size={13} /> New
            </Button>
          </div>
        </div>

        <div className="space-y-3">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-lg" />)
          ) : (announcements as any[])?.length === 0 ? (
            <div className="border border-dashed border-border rounded-lg py-16 text-center">
              <Megaphone size={32} className="text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No announcements yet</p>
              <Button size="sm" className="mt-3 gap-1.5" onClick={() => setCreating(true)}><Plus size={13} /> Create first</Button>
            </div>
          ) : (announcements as any[])?.map((a: any) => (
            <div key={a.id} className="border border-border rounded-lg p-4 bg-card hover:bg-accent/10 transition-colors">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-sm font-semibold">{a.title}</span>
                    <Badge variant="outline" className={cn("text-[10px] h-4 px-1.5 border", TYPE_COLORS[a.type] ?? TYPE_COLORS.info)}>
                      {a.type}
                    </Badge>
                    <Badge variant="secondary" className={cn("text-[10px] h-4 px-1.5",
                      a.isActive ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 border" : "bg-muted text-muted-foreground"
                    )}>
                      {a.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">{a.content}</p>
                  <p className="text-[10px] text-muted-foreground/50 mt-1.5">
                    {a.createdAt ? formatDistanceToNow(new Date(a.createdAt), { addSuffix: true }) : ""}
                  </p>
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setEditing(a)}>
                    <Pencil size={12} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
                    onClick={() => handleDelete(a.id)}
                    disabled={deleting === a.id}
                  >
                    {deleting === a.id ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>New Announcement</DialogTitle></DialogHeader>
          <AnnouncementForm onSave={handleCreate} onClose={() => setCreating(false)} saving={createAnno.isPending} />
        </DialogContent>
      </Dialog>

      <Dialog open={!!editing} onOpenChange={() => setEditing(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Edit Announcement</DialogTitle></DialogHeader>
          {editing && (
            <AnnouncementForm
              initial={{ title: editing.title, content: editing.content, type: editing.type, isActive: editing.isActive }}
              onSave={handleUpdate}
              onClose={() => setEditing(null)}
              saving={updateAnno.isPending}
            />
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
