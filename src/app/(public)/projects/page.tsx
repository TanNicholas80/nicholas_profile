import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getPublicProjects } from "@/server/queries/public";
import { ProjectsArchive } from "@/components/public/projects-archive";

export const metadata: Metadata = {
  title: "Projects Archive",
  description:
    "Selected case studies, full-stack platforms, and engineering builds by Nicholas.",
};

export default async function ProjectsPage() {
  const projects = await getPublicProjects();

  return (
    <main className="mx-auto max-w-[1360px] px-5 py-16 sm:px-8 sm:py-24 lg:px-12">
      <Link
        href="/"
        className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-stone-muted transition-colors hover:text-champagne"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Home
      </Link>

      <div className="mt-8 mb-12">
        <span className="editorial-tag text-champagne">
          ( ARCHIVE — {String(projects.length).padStart(2, "0")} WORKS )
        </span>
        <h1 className="mt-3 font-display text-[clamp(2.25rem,5.5vw,4.5rem)] font-medium leading-[0.98] tracking-[-0.025em] text-alabaster">
          Complete{" "}
          <span className="font-serif italic font-normal text-champagne">
            project
          </span>{" "}
          index.
        </h1>
        <p className="mt-4 max-w-2xl text-base text-stone-muted">
          Filter by discipline or technology stack to explore architectural
          decisions, live deployments, and engineering outcomes.
        </p>
      </div>

      <ProjectsArchive projects={projects} />
    </main>
  );
}

