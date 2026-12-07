import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { getAdminProjects } from "@/server/queries/admin";
import { Button } from "@/components/ui/button";
import { ProjectsManager } from "@/components/admin/projects-manager";

export const metadata: Metadata = {
  title: "Projects",
};

export default async function AdminProjectsPage() {
  const projects = await getAdminProjects();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="editorial-tag text-champagne">( SELECTED WORKS )</p>
          <h1 className="mt-2 font-display text-2xl font-medium tracking-tight">
            Portfolio Projects
          </h1>
          <p className="mt-1 text-sm text-stone-muted">
            Drag to reorder featured showcase sequence, toggle visibility, or edit
            rich Tiptap case studies.
          </p>
        </div>

        <Button asChild>
          <Link href="/admin/projects/new">
            <Plus className="h-4 w-4" />
            New Project
          </Link>
        </Button>
      </div>

      <ProjectsManager initialProjects={projects} />
    </div>
  );
}

