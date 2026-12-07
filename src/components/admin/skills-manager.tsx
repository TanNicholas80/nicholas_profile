"use client";

import { useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Pencil, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { SkillCategory, type Skill } from "@prisma/client";
import {
  createSkillAction,
  deleteSkillAction,
  reorderSkillsAction,
  updateSkillAction,
} from "@/server/actions/skills";
import { skillInputSchema, type SkillInput } from "@/server/validators/content";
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

const CATEGORY_LABELS: Record<SkillCategory, string> = {
  FRONTEND: "Frontend",
  BACKEND: "Backend",
  DATABASE_CLOUD: "Database & Cloud",
  DEVOPS_TOOLS: "DevOps & Tools",
  DESIGN_MOTION: "Design & Motion",
};

export function SkillsManager({ initialItems }: { initialItems: Skill[] }) {
  const [items, setItems] = useState(initialItems);
  const [filter, setFilter] = useState<SkillCategory | "ALL">("ALL");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Skill | null>(null);
  const [deleting, setDeleting] = useState<Skill | null>(null);
  const [isPending, startTransition] = useTransition();

  const form = useForm<SkillInput>({
    resolver: zodResolver(skillInputSchema),
    defaultValues: {
      name: "",
      category: SkillCategory.FRONTEND,
      iconKey: "",
      proficiency: 90,
      isFeatured: true,
      isVisible: true,
    },
  });

  const visibleItems =
    filter === "ALL" ? items : items.filter((item) => item.category === filter);

  const openCreate = () => {
    setEditing(null);
    form.reset({
      name: "",
      category: filter === "ALL" ? SkillCategory.FRONTEND : filter,
      iconKey: "",
      proficiency: 90,
      isFeatured: true,
      isVisible: true,
    });
    setDialogOpen(true);
  };

  const openEdit = (item: Skill) => {
    setEditing(item);
    form.reset({
      name: item.name,
      category: item.category,
      iconKey: item.iconKey ?? "",
      proficiency: item.proficiency ?? undefined,
      isFeatured: item.isFeatured,
      isVisible: item.isVisible,
    });
    setDialogOpen(true);
  };

  const onSubmit = (values: SkillInput) => {
    startTransition(async () => {
      const res = editing
        ? await updateSkillAction(editing.id, values)
        : await createSkillAction(values);

      if (!res.ok) {
        toast.error(res.error);
        return;
      }

      toast.success(res.message ?? "Saved.");
      setDialogOpen(false);
      window.location.reload();
    });
  };

  const handleReorder = (nextSubset: Skill[]) => {
    if (filter !== "ALL") {
      toast.info("Switch filter to 'All' to drag-and-drop global ordering.");
      return;
    }
    const prev = items;
    setItems(nextSubset);
    startTransition(async () => {
      const res = await reorderSkillsAction(nextSubset.map((i) => i.id));
      if (!res.ok) {
        setItems(prev);
        toast.error(res.error);
        return;
      }
      toast.success("Skill order saved.");
    });
  };

  const handleDelete = () => {
    if (!deleting) return;
    const target = deleting;
    startTransition(async () => {
      const res = await deleteSkillAction(target.id);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setItems((prev) => prev.filter((i) => i.id !== target.id));
      setDeleting(null);
      toast.success("Skill deleted.");
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          <Button
            type="button"
            size="sm"
            variant={filter === "ALL" ? "default" : "outline"}
            onClick={() => setFilter("ALL")}
          >
            All ({items.length})
          </Button>
          {(Object.entries(CATEGORY_LABELS) as Array<[SkillCategory, string]>).map(
            ([cat, label]) => (
              <Button
                key={cat}
                type="button"
                size="sm"
                variant={filter === cat ? "default" : "outline"}
                onClick={() => setFilter(cat)}
              >
                {label}
              </Button>
            ),
          )}
        </div>

        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Skill
        </Button>
      </div>

      <SortableList
        items={visibleItems}
        onReorder={handleReorder}
        emptyState="No skills in this category."
        renderItem={(item) => (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium text-alabaster">{item.name}</span>
              <Badge variant="outline">{CATEGORY_LABELS[item.category]}</Badge>
              {item.isFeatured && <Badge variant="accent">Marquee</Badge>}
              {!item.isVisible && <Badge variant="danger">Hidden</Badge>}
              {typeof item.proficiency === "number" && (
                <span className="font-mono text-xs text-stone-muted">
                  {item.proficiency}%
                </span>
              )}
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
            <DialogTitle>{editing ? "Edit Skill" : "Add Skill"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="skill-name">Skill Name</Label>
              <Input id="skill-name" placeholder="Next.js" {...form.register("name")} />
              {form.formState.errors.name && (
                <p className="text-xs text-red-400">
                  {form.formState.errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="skill-cat">Category</Label>
              <NativeSelect id="skill-cat" {...form.register("category")}>
                {Object.entries(CATEGORY_LABELS).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </NativeSelect>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="skill-icon">Icon Key (optional)</Label>
                <Input id="skill-icon" placeholder="nextjs" {...form.register("iconKey")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="skill-prof">Proficiency (1-100)</Label>
                <Input
                  id="skill-prof"
                  type="number"
                  min={1}
                  max={100}
                  {...form.register("proficiency", {
                    setValueAs: (val: string) =>
                      val === "" || Number.isNaN(Number(val)) ? null : Number(val),
                  })}
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-md border border-white/10 bg-[#0C0C0F] px-3 py-2">
                <span className="text-xs font-medium">Featured Marquee</span>
                <Controller
                  control={form.control}
                  name="isFeatured"
                  render={({ field }) => (
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  )}
                />
              </div>
              <div className="flex items-center justify-between rounded-md border border-white/10 bg-[#0C0C0F] px-3 py-2">
                <span className="text-xs font-medium">Visible</span>
                <Controller
                  control={form.control}
                  name="isVisible"
                  render={({ field }) => (
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  )}
                />
              </div>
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
                Save Skill
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete "${deleting?.name ?? ""}"?`}
        loading={isPending}
        onConfirm={handleDelete}
      />
    </div>
  );
}
