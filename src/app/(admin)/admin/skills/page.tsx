import type { Metadata } from "next";
import { getAdminSkills } from "@/server/queries/admin";
import { SkillsManager } from "@/components/admin/skills-manager";

export const metadata: Metadata = {
  title: "Skills",
};

export default async function AdminSkillsPage() {
  const skills = await getAdminSkills();

  return (
    <div className="space-y-6">
      <div>
        <p className="editorial-tag text-champagne">( CAPABILITIES & STACK )</p>
        <h1 className="mt-2 font-display text-2xl font-medium tracking-tight">
          Skills & Tech Matrix
        </h1>
        <p className="mt-1 text-sm text-stone-muted">
          Organize skills by category, mark marquee highlights, and reorder display
          priority.
        </p>
      </div>
      <SkillsManager initialItems={skills} />
    </div>
  );
}

