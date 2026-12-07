"use client";

import { useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Pencil, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Education } from "@prisma/client";
import {
  createEducationAction,
  deleteEducationAction,
  reorderEducationAction,
  updateEducationAction,
} from "@/server/actions/education";
import {
  educationInputSchema,
  type EducationInput,
} from "@/server/validators/career";
import { formatDateRange } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SortableList } from "@/components/admin/sortable-list";
import { MediaUploader } from "@/components/admin/media-uploader";
import { DeleteConfirmDialog } from "@/components/admin/delete-confirm-dialog";

function toDateInput(d?: Date | string | null): string {
  if (!d) return "";
  return new Date(d).toISOString().slice(0, 10);
}

export function EducationManager({
  initialItems,
}: {
  initialItems: Education[];
}) {
  const [items, setItems] = useState(initialItems);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Education | null>(null);
  const [deleting, setDeleting] = useState<Education | null>(null);
  const [isPending, startTransition] = useTransition();

  const form = useForm<EducationInput>({
    resolver: zodResolver(educationInputSchema),
    defaultValues: {
      institution: "",
      degree: "",
      fieldOfStudy: "",
      location: "",
      startDate: "",
      endDate: "",
      isCurrent: false,
      gpa: "",
      description: "",
      logoUrl: "",
      logoPath: "",
      isPublished: true,
    },
  });

  const isCurrent = form.watch("isCurrent");
  const logoUrl = form.watch("logoUrl");

  const openCreate = () => {
    setEditing(null);
    form.reset({
      institution: "",
      degree: "Bachelor of Computer Science",
      fieldOfStudy: "",
      location: "",
      startDate: "2020-08-01",
      endDate: "2024-07-01",
      isCurrent: false,
      gpa: "",
      description: "",
      logoUrl: "",
      logoPath: "",
      isPublished: true,
    });
    setDialogOpen(true);
  };

  const openEdit = (item: Education) => {
    setEditing(item);
    form.reset({
      institution: item.institution,
      degree: item.degree,
      fieldOfStudy: item.fieldOfStudy,
      location: item.location ?? "",
      startDate: toDateInput(item.startDate),
      endDate: toDateInput(item.endDate),
      isCurrent: item.isCurrent,
      gpa: item.gpa ?? "",
      description: item.description ?? "",
      logoUrl: item.logoUrl ?? "",
      logoPath: item.logoPath ?? "",
      isPublished: item.isPublished,
    });
    setDialogOpen(true);
  };

  const onSubmit = (values: EducationInput) => {
    startTransition(async () => {
      const res = editing
        ? await updateEducationAction(editing.id, values)
        : await createEducationAction(values);

      if (!res.ok) {
        toast.error(res.error);
        return;
      }

      toast.success(res.message ?? "Saved.");
      setDialogOpen(false);
      window.location.reload();
    });
  };

  const handleReorder = (next: Education[]) => {
    const prev = items;
    setItems(next);
    startTransition(async () => {
      const res = await reorderEducationAction(next.map((i) => i.id));
      if (!res.ok) {
        setItems(prev);
        toast.error(res.error);
        return;
      }
      toast.success("Education order saved.");
    });
  };

  const handleDelete = () => {
    if (!deleting) return;
    const target = deleting;
    startTransition(async () => {
      const res = await deleteEducationAction(target.id);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setItems((prev) => prev.filter((i) => i.id !== target.id));
      setDeleting(null);
      toast.success("Education deleted.");
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Education
        </Button>
      </div>

      <SortableList
        items={items}
        onReorder={handleReorder}
        emptyState="No education records yet."
        renderItem={(item) => (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-medium text-alabaster">{item.institution}</p>
                {item.gpa && <Badge variant="accent">GPA {item.gpa}</Badge>}
                {!item.isPublished && <Badge variant="danger">Hidden</Badge>}
              </div>
              <p className="mt-0.5 text-xs text-stone-muted">
                {item.degree} — {item.fieldOfStudy} ·{" "}
                {formatDateRange(item.startDate, item.endDate, item.isCurrent)}
              </p>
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
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Education" : "Add Education"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="edu-inst">Institution</Label>
                <Input id="edu-inst" {...form.register("institution")} />
                {form.formState.errors.institution && (
                  <p className="text-xs text-red-400">
                    {form.formState.errors.institution.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edu-degree">Degree</Label>
                <Input id="edu-degree" {...form.register("degree")} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edu-field">Field of Study</Label>
                <Input id="edu-field" {...form.register("fieldOfStudy")} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edu-loc">Location (optional)</Label>
                <Input id="edu-loc" {...form.register("location")} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edu-gpa">GPA / Honors (optional)</Label>
                <Input id="edu-gpa" placeholder="3.86 / 4.00" {...form.register("gpa")} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edu-start">Start Date</Label>
                <Input id="edu-start" type="date" {...form.register("startDate")} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edu-end">End Date</Label>
                <Input
                  id="edu-end"
                  type="date"
                  disabled={isCurrent}
                  {...form.register("endDate")}
                />
                {form.formState.errors.endDate && (
                  <p className="text-xs text-red-400">
                    {form.formState.errors.endDate.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-md border border-white/10 bg-[#0C0C0F] px-3 py-2">
                <span className="text-xs font-medium">Currently Enrolled</span>
                <Controller
                  control={form.control}
                  name="isCurrent"
                  render={({ field }) => (
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  )}
                />
              </div>
              <div className="flex items-center justify-between rounded-md border border-white/10 bg-[#0C0C0F] px-3 py-2">
                <span className="text-xs font-medium">Published on Portfolio</span>
                <Controller
                  control={form.control}
                  name="isPublished"
                  render={({ field }) => (
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  )}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edu-desc">Highlights / Thesis (optional)</Label>
              <Textarea id="edu-desc" rows={3} {...form.register("description")} />
            </div>

            <div className="space-y-1.5">
              <Label>Institution Logo (optional)</Label>
              <MediaUploader
                bucket="portfolio-media"
                folder="logos"
                label="Upload Institution Logo"
                currentUrl={logoUrl || null}
                onUploaded={(asset) => {
                  form.setValue("logoUrl", asset.url);
                  form.setValue("logoPath", asset.path);
                }}
                onRemove={() => {
                  form.setValue("logoUrl", "");
                  form.setValue("logoPath", "");
                }}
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
                Save Education
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete ${deleting?.institution ?? ""}?`}
        loading={isPending}
        onConfirm={handleDelete}
      />
    </div>
  );
}

