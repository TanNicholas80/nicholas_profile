import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAdminProjectById } from "@/server/queries/admin";
import { ProjectForm } from "@/components/admin/project-form";

export const metadata: Metadata = {
  title: "Edit Project",
};

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await getAdminProjectById(id);
  if (!project) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="editorial-tag text-champagne">( EDIT CASE STUDY )</p>
        <h1 className="mt-2 font-display text-2xl font-medium tracking-tight">
          {project.title}
        </h1>
      </div>
      <ProjectForm project={project} />
    </div>
  );
}

