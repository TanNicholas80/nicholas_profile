import type { Metadata } from "next";
import { getAdminExperiences } from "@/server/queries/admin";
import { ExperienceManager } from "@/components/admin/experience-manager";

export const metadata: Metadata = {
  title: "Experience",
};

export default async function AdminExperiencePage() {
  const experiences = await getAdminExperiences();

  return (
    <div className="space-y-6">
      <div>
        <p className="editorial-tag text-champagne">( CAREER TIMELINE )</p>
        <h1 className="mt-2 font-display text-2xl font-medium tracking-tight">
          Professional Experience
        </h1>
        <p className="mt-1 text-sm text-stone-muted">
          Add, edit, and reorder work history entries displayed on your timeline.
        </p>
      </div>
      <ExperienceManager initialItems={experiences} />
    </div>
  );
}

