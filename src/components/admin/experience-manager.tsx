"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Pencil, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { EmploymentType, type Experience } from "@prisma/client";
import {
  createExperienceAction,
  deleteExperienceAction,
  reorderExperienceAction,
  updateExperienceAction,
} from "@/server/actions/experience";
import {
  experienceInputSchema,
  type ExperienceInput,
} from "@/server/validators/career";
import { parseTagsCsv } from "@/server/validators/common";
import { formatDateRange } from "@/lib/utils";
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
import { TiptapEditor } from "@/components/admin/tiptap-editor";
import { MediaUploader } from "@/components/admin/media-uploader";
import { DeleteConfirmDialog } from "@/components/admin/delete-confirm-dialog";

const EMPLOYMENT_LABELS: Record<EmploymentType, string> = {
  FULL_TIME: "Full-time",
  PART_TIME: "Part-time",
  CONTRACT: "Contract",
  FREELANCE: "Freelance",
  INTERNSHIP: "Internship",
};

function toDateInput(d?: Date | string | null): string {
  if (!d) return "";
  return new Date(d).toISOString().slice(0, 10);
}

export function ExperienceManager({
  initialItems,
}: {
  initialItems: Experience[];
}) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Experience | null>(null);
  const [deleting, setDeleting] = useState<Experience | null>(null);
  const [techCsv, setTechCsv] = useState("");
  const [isPending, startTransition] = useTransition();

  const form = useForm<ExperienceInput>({
    resolver: zodResolver(experienceInputSchema),
    defaultValues: {
      company: "",
      role: "",
      employmentType: EmploymentType.FULL_TIME,
      location: "",
      startDate: "",
      endDate: "",
      isCurrent: false,
      descriptionHtml: "<ul><li>Describe your engineering impact...</li></ul>",
      techTags: [],
      companyUrl: "",
      logoUrl: "",
      logoPath: "",
      isPublished: true,
    },
  });

  const isCurrent = form.watch("isCurrent");
  const logoUrl = form.watch("logoUrl");

  const openCreate = () => {
    setEditing(null);
    setTechCsv("");
    form.reset({
      company: "",
      role: "",
      employmentType: EmploymentType.FULL_TIME,
      location: "Jakarta, Indonesia",
      startDate: new Date().toISOString().slice(0, 10),
      endDate: "",
      isCurrent: true,
      descriptionHtml: "<ul><li>Key architectural achievement...</li></ul>",
      techTags: [],
      companyUrl: "",
      logoUrl: "",
      logoPath: "",
      isPublished: true,
    });
    setDialogOpen(true);
  };

  const openEdit = (item: Experience) => {
    setEditing(item);
    setTechCsv(item.techTags.join(", "));
    form.reset({
      company: item.company,
      role: item.role,
      employmentType: item.employmentType,
      location: item.location,
      startDate: toDateInput(item.startDate),
      endDate: toDateInput(item.endDate),
      isCurrent: item.isCurrent,
      descriptionHtml: item.descriptionHtml,
      techTags: item.techTags,
      companyUrl: item.companyUrl ?? "",
      logoUrl: item.logoUrl ?? "",
      logoPath: item.logoPath ?? "",
      isPublished: item.isPublished,
    });
    setDialogOpen(true);
  };

  const onSubmit = (values: ExperienceInput) => {
    const payload: ExperienceInput = {
      ...values,
      techTags: parseTagsCsv(techCsv),
    };
    startTransition(async () => {
      const res = editing
        ? await updateExperienceAction(editing.id, payload)
        : await createExperienceAction(payload);

      if (!res.ok) {
        toast.error(res.error);
        return;
      }

      toast.success(res.message ?? "Saved.");
      setDialogOpen(false);
      router.refresh();
      window.location.reload();
    });
  };

  const handleReorder = (next: Experience[]) => {
    const prev = items;
    setItems(next);
    startTransition(async () => {
      const res = await reorderExperienceAction(next.map((i) => i.id));
      if (!res.ok) {
        setItems(prev);
        toast.error(res.error);
        return;
      }
      toast.success("Experience order saved.");
    });
  };

  const handleDelete = () => {
    if (!deleting) return;
    const target = deleting;
    startTransition(async () => {
      const res = await deleteExperienceAction(target.id);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setItems((prev) => prev.filter((i) => i.id !== target.id));
      setDeleting(null);
      toast.success("Experience deleted.");
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Experience
        </Button>
      </div>

      <SortableList
        items={items}
        onReorder={handleReorder}
        emptyState="No professional experience entries yet."
        renderItem={(item) => (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-medium text-alabaster">
                  {item.role} <span className="text-stone-muted">at</span>{" "}
                  {item.company}
                </p>
                <Badge variant="outline">{EMPLOYMENT_LABELS[item.employmentType]}</Badge>
                {!item.isPublished && <Badge variant="danger">Hidden</Badge>}
              </div>
              <p className="mt-0.5 text-xs text-stone-muted">
                {formatDateRange(item.startDate, item.endDate, item.isCurrent)} ·{" "}
                {item.location}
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
            <DialogTitle>
              {editing ? "Edit Experience" : "Add Experience"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="exp-company">Company</Label>
                <Input id="exp-company" {...form.register("company")} />
                {form.formState.errors.company && (
                  <p className="text-xs text-red-400">
                    {form.formState.errors.company.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="exp-role">Role Title</Label>
                <Input id="exp-role" {...form.register("role")} />
                {form.formState.errors.role && (
                  <p className="text-xs text-red-400">
                    {form.formState.errors.role.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="exp-type">Employment Type</Label>
                <NativeSelect id="exp-type" {...form.register("employmentType")}>
                  {Object.entries(EMPLOYMENT_LABELS).map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </NativeSelect>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="exp-location">Location</Label>
                <Input id="exp-location" {...form.register("location")} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="exp-start">Start Date</Label>
                <Input id="exp-start" type="date" {...form.register("startDate")} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="exp-end">End Date</Label>
                <Input
                  id="exp-end"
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
                <span className="text-xs font-medium">Currently working here</span>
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

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="exp-url">Company URL (optional)</Label>
                <Input id="exp-url" placeholder="https://..." {...form.register("companyUrl")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="exp-tags">Tech Tags (comma-separated)</Label>
                <Input
                  id="exp-tags"
                  value={techCsv}
                  onChange={(e) => setTechCsv(e.target.value)}
                  placeholder="Next.js, TypeScript, PostgreSQL"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Company Logo (optional)</Label>
              <MediaUploader
                bucket="portfolio-media"
                folder="logos"
                label="Upload Company Logo"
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

            <div className="space-y-1.5">
              <Label>Achievements & Responsibilities (Tiptap)</Label>
              <Controller
                control={form.control}
                name="descriptionHtml"
                render={({ field }) => (
                  <TiptapEditor
                    key={editing?.id ?? "new-exp"}
                    value={field.value}
                    onChange={field.onChange}
                    minHeightClass="min-h-[150px]"
                  />
                )}
              />
              {form.formState.errors.descriptionHtml && (
                <p className="text-xs text-red-400">
                  {form.formState.errors.descriptionHtml.message}
                </p>
              )}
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
                {editing ? "Update Experience" : "Save Experience"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete ${deleting?.role ?? ""} at ${deleting?.company ?? ""}?`}
        loading={isPending}
        onConfirm={handleDelete}
      />
    </div>
  );
}

