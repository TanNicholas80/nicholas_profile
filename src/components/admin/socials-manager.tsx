"use client";

import { useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ExternalLink, Loader2, Pencil, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { SocialLink } from "@prisma/client";
import {
  createSocialAction,
  deleteSocialAction,
  reorderSocialsAction,
  updateSocialAction,
} from "@/server/actions/socials";
import { socialInputSchema, type SocialInput } from "@/server/validators/content";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SortableList } from "@/components/admin/sortable-list";
import { DeleteConfirmDialog } from "@/components/admin/delete-confirm-dialog";

const ICON_OPTIONS = [
  { value: "github", label: "GitHub" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "twitter", label: "X / Twitter" },
  { value: "instagram", label: "Instagram" },
  { value: "youtube", label: "YouTube" },
  { value: "dribbble", label: "Dribbble" },
  { value: "mail", label: "Email" },
  { value: "globe", label: "Website / Other" },
];

export function SocialsManager({
  initialItems,
}: {
  initialItems: SocialLink[];
}) {
  const [items, setItems] = useState(initialItems);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<SocialLink | null>(null);
  const [deleting, setDeleting] = useState<SocialLink | null>(null);
  const [isPending, startTransition] = useTransition();

  const form = useForm<SocialInput>({
    resolver: zodResolver(socialInputSchema),
    defaultValues: {
      platform: "",
      label: "",
      url: "https://",
      iconKey: "github",
      isVisible: true,
    },
  });

  const openCreate = () => {
    setEditing(null);
    form.reset({
      platform: "",
      label: "",
      url: "https://",
      iconKey: "github",
      isVisible: true,
    });
    setDialogOpen(true);
  };

  const openEdit = (item: SocialLink) => {
    setEditing(item);
    form.reset({
      platform: item.platform,
      label: item.label,
      url: item.url,
      iconKey: item.iconKey,
      isVisible: item.isVisible,
    });
    setDialogOpen(true);
  };

  const onSubmit = (values: SocialInput) => {
    startTransition(async () => {
      const res = editing
        ? await updateSocialAction(editing.id, values)
        : await createSocialAction(values);

      if (!res.ok) {
        toast.error(res.error);
        return;
      }

      toast.success(res.message ?? "Saved.");
      setDialogOpen(false);
      window.location.reload();
    });
  };

  const handleReorder = (next: SocialLink[]) => {
    const prev = items;
    setItems(next);
    startTransition(async () => {
      const res = await reorderSocialsAction(next.map((i) => i.id));
      if (!res.ok) {
        setItems(prev);
        toast.error(res.error);
        return;
      }
      toast.success("Social link order saved.");
    });
  };

  const handleDelete = () => {
    if (!deleting) return;
    const target = deleting;
    startTransition(async () => {
      const res = await deleteSocialAction(target.id);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setItems((prev) => prev.filter((i) => i.id !== target.id));
      setDeleting(null);
      toast.success("Social link deleted.");
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Social Link
        </Button>
      </div>

      <SortableList
        items={items}
        onReorder={handleReorder}
        emptyState="No social links configured yet."
        renderItem={(item) => (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-medium text-alabaster">{item.platform}</p>
                <Badge variant="outline">{item.label}</Badge>
                {!item.isVisible && <Badge variant="danger">Hidden</Badge>}
              </div>
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-0.5 inline-flex items-center gap-1 truncate text-xs text-stone-muted hover:text-champagne"
              >
                {item.url}
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
            </div>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" onClick={() => openEdit(item)}>
                <Pencil className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="text-red-400 hover:bg-red-500/10"
                onClick={() => setDeleting(item)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit Social Link" : "Add Social Link"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="soc-platform">Platform Name</Label>
              <Input id="soc-platform" placeholder="GitHub" {...form.register("platform")} />
              {form.formState.errors.platform && (
                <p className="text-xs text-red-400">
                  {form.formState.errors.platform.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="soc-label">Display Handle / Label</Label>
              <Input id="soc-label" placeholder="@nicholas" {...form.register("label")} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="soc-url">Destination URL</Label>
              <Input
                id="soc-url"
                placeholder="https://github.com/nicholas"
                {...form.register("url")}
              />
              {form.formState.errors.url && (
                <p className="text-xs text-red-400">{form.formState.errors.url.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="soc-icon">Icon</Label>
              <NativeSelect id="soc-icon" {...form.register("iconKey")}>
                {ICON_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </NativeSelect>
            </div>

            <div className="flex items-center justify-between rounded-md border border-white/10 bg-[#0C0C0F] px-3 py-2">
              <span className="text-xs font-medium">Visible on Portfolio</span>
              <Controller
                control={form.control}
                name="isVisible"
                render={({ field }) => (
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                )}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Save Link
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete ${deleting?.platform ?? ""}?`}
        loading={isPending}
        onConfirm={handleDelete}
      />
    </div>
  );
}

