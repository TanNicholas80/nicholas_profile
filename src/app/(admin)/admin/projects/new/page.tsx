import type { Metadata } from "next";
import { ProjectForm } from "@/components/admin/project-form";

export const metadata: Metadata = {
  title: "New Project",
};

export default function NewProjectPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="editorial-tag text-champagne">( NEW CASE STUDY )</p>
        <h1 className="mt-2 font-display text-2xl font-medium tracking-tight">
          Create Project
        </h1>
      </div>
      <ProjectForm />
    </div>
  );
}

