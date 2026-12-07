"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Eye, ExternalLink, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Project } from "@prisma/client";
import {
  deleteProjectAction,
  reorderProjectsAction,
  toggleProjectFlagsAction,
} from "@/server/actions/projects";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { SortableList } from "@/components/admin/sortable-list";
import { DeleteConfirmDialog } from "@/components/admin/delete-confirm-dialog";

type AdminProjectRow = Project & {
  _count: { analyticsEvents: number };
};

export function ProjectsManager({
  initialProjects,
}: {
  initialProjects: AdminProjectRow[];
}) {
  const [projects, setProjects] = useState(initialProjects);
  const [deleting, setDeleting] = useState<AdminProjectRow | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleReorder = (next: AdminProjectRow[]) => {
    const previous = projects;
    setProjects(next);
    startTransition(async () => {
      const res = await reorderProjectsAction(next.map((p) => p.id));
      if (!res.ok) {
        setProjects(previous);
        toast.error(res.error);
        return;
      }
      toast.success("Project display order saved.");
    });
  };

  const handleToggle = (
    project: AdminProjectRow,
    field: "featured" | "isPublished",
    value: boolean,
  ) => {
    setProjects((prev) =>
      prev.map((item) => (item.id === project.id ? { ...item, [field]: value } : item)),
    );
    startTransition(async () => {
      const res = await toggleProjectFlagsAction({
        id: project.id,
        [field]: value,
      });
      if (!res.ok) {
        setProjects((prev) =>
          prev.map((item) =>
            item.id === project.id ? { ...item, [field]: !value } : item,
          ),
        );
        toast.error(res.error);
        return;
      }
      toast.success("Project updated.");
    });
  };

  const handleDelete = async () => {
    if (!deleting) return;
    const target = deleting;
    startTransition(async () => {
      const res = await deleteProjectAction(target.id);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setProjects((prev) => prev.filter((p) => p.id !== target.id));
      setDeleting(null);
      toast.success("Project deleted.");
    });
  };

  return (
    <>
      <SortableList
        items={projects}
        onReorder={handleReorder}
        emptyState="No projects yet. Click 'New Project' to publish your first case study."
        renderItem={(project) => (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              {project.thumbnailUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={project.thumbnailUrl}
                  alt={project.title}
                  className="h-12 w-16 shrink-0 rounded border border-white/10 object-cover"
                />
              ) : (
                <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded border border-white/10 bg-[#0C0C0F] text-[10px] font-mono text-stone-muted">
                  NO IMG
                </div>
              )}

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate font-medium text-alabaster">{project.title}</p>
                  <Badge variant="outline">{project.year}</Badge>
                  <Badge variant="secondary">{project.category}</Badge>
                  {project.isNda && <Badge variant="accent">NDA</Badge>}
                </div>
                <p className="mt-0.5 truncate text-xs text-stone-muted">
                  /projects/{project.slug} ·{" "}
                  <span className="inline-flex items-center gap-1">
                    <Eye className="h-3 w-3" /> {project._count.analyticsEvents} views
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 text-xs text-stone-muted">
                Featured
                <Switch
                  checked={project.featured}
                  onCheckedChange={(checked) =>
                    handleToggle(project, "featured", checked)
                  }
                />
              </label>

              <label className="flex items-center gap-2 text-xs text-stone-muted">
                Published
                <Switch
                  checked={project.isPublished}
                  onCheckedChange={(checked) =>
                    handleToggle(project, "isPublished", checked)
                  }
                />
              </label>

              <div className="flex items-center gap-1">
                {project.isPublished && (
                  <Button variant="ghost" size="icon" asChild title="View live case study">
                    <Link href={`/projects/${project.slug}`} target="_blank">
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                  </Button>
                )}
                <Button variant="ghost" size="icon" asChild title="Edit project">
                  <Link href={`/admin/projects/${project.id}`}>
                    <Pencil className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  title="Delete project"
                  className="text-red-400 hover:bg-red-500/10 hover:text-red-300"
                  onClick={() => setDeleting(project)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        )}
      />

      <DeleteConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete "${deleting?.title ?? ""}"?`}
        loading={isPending}
        onConfirm={handleDelete}
      />
    </>
  );
}

