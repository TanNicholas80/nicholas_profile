"use client";

import { useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Pencil, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Faq } from "@prisma/client";
import {
  createFaqAction,
  deleteFaqAction,
  reorderFaqsAction,
  updateFaqAction,
} from "@/server/actions/faq";
import { faqInputSchema, type FaqInput } from "@/server/validators/content";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { DeleteConfirmDialog } from "@/components/admin/delete-confirm-dialog";

export function FaqManager({ initialItems }: { initialItems: Faq[] }) {
  const [items, setItems] = useState(initialItems);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Faq | null>(null);
  const [deleting, setDeleting] = useState<Faq | null>(null);
  const [isPending, startTransition] = useTransition();

  const form = useForm<FaqInput>({
    resolver: zodResolver(faqInputSchema),
    defaultValues: {
      question: "",
      answerHtml: "<p></p>",
      category: "General",
      isPublished: true,
    },
  });

  const openCreate = () => {
    setEditing(null);
    form.reset({
      question: "",
      answerHtml: "<p>Provide a concise, helpful answer.</p>",
      category: "General",
      isPublished: true,
    });
    setDialogOpen(true);
  };

  const openEdit = (item: Faq) => {
    setEditing(item);
    form.reset({
      question: item.question,
      answerHtml: item.answerHtml,
      category: item.category,
      isPublished: item.isPublished,
    });
    setDialogOpen(true);
  };

  const onSubmit = (values: FaqInput) => {
    startTransition(async () => {
      const res = editing
        ? await updateFaqAction(editing.id, values)
        : await createFaqAction(values);

      if (!res.ok) {
        toast.error(res.error);
        return;
      }

      toast.success(res.message ?? "Saved.");
      setDialogOpen(false);
      window.location.reload();
    });
  };

  const handleReorder = (next: Faq[]) => {
    const prev = items;
    setItems(next);
    startTransition(async () => {
      const res = await reorderFaqsAction(next.map((i) => i.id));
      if (!res.ok) {
        setItems(prev);
        toast.error(res.error);
        return;
      }
      toast.success("FAQ order saved.");
    });
  };

  const handleDelete = () => {
    if (!deleting) return;
    const target = deleting;
    startTransition(async () => {
      const res = await deleteFaqAction(target.id);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setItems((prev) => prev.filter((i) => i.id !== target.id));
      setDeleting(null);
      toast.success("FAQ deleted.");
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add FAQ
        </Button>
      </div>

      <SortableList
        items={items}
        onReorder={handleReorder}
        emptyState="No FAQ items published yet."
        renderItem={(item) => (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-medium text-alabaster">{item.question}</p>
                <Badge variant="outline">{item.category}</Badge>
                {!item.isPublished && <Badge variant="danger">Hidden</Badge>}
              </div>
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
            <DialogTitle>{editing ? "Edit FAQ" : "Add FAQ"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="faq-question">Question</Label>
              <Input id="faq-question" {...form.register("question")} />
              {form.formState.errors.question && (
                <p className="text-xs text-red-400">
                  {form.formState.errors.question.message}
                </p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="faq-category">Category</Label>
                <Input id="faq-category" placeholder="Hiring" {...form.register("category")} />
              </div>
              <div className="flex items-end">
                <div className="flex w-full items-center justify-between rounded-md border border-white/10 bg-[#0C0C0F] px-3 py-2.5">
                  <span className="text-xs font-medium">Published</span>
                  <Controller
                    control={form.control}
                    name="isPublished"
                    render={({ field }) => (
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    )}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Answer (Tiptap Rich Text)</Label>
              <Controller
                control={form.control}
                name="answerHtml"
                render={({ field }) => (
                  <TiptapEditor
                    key={editing?.id ?? "new-faq"}
                    value={field.value}
                    onChange={field.onChange}
                    minHeightClass="min-h-[140px]"
                  />
                )}
              />
              {form.formState.errors.answerHtml && (
                <p className="text-xs text-red-400">
                  {form.formState.errors.answerHtml.message}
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
                Save FAQ
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Delete this FAQ item?"
        loading={isPending}
        onConfirm={handleDelete}
      />
    </div>
  );
}

