import type { Metadata } from "next";
import { getAdminEducations } from "@/server/queries/admin";
import { EducationManager } from "@/components/admin/education-manager";

export const metadata: Metadata = {
  title: "Education",
};

export default async function AdminEducationPage() {
  const educations = await getAdminEducations();

  return (
    <div className="space-y-6">
      <div>
        <p className="editorial-tag text-champagne">( ACADEMIC BACKGROUND )</p>
        <h1 className="mt-2 font-display text-2xl font-medium tracking-tight">
          Education History
        </h1>
        <p className="mt-1 text-sm text-stone-muted">
          Manage degrees, institutions, GPA, and graduation periods.
        </p>
      </div>
      <EducationManager initialItems={educations} />
    </div>
  );
}

