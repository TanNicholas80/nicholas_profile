import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, ExternalLink, Github, Lock } from "lucide-react";
import {
  getPublicProjectBySlug,
  getPublicProjects,
} from "@/server/queries/public";
import { sanitizeRichText } from "@/lib/sanitize";
import { galleryItemSchema } from "@/server/validators/common";
import { PageViewTracker } from "@/components/public/analytics-tracker";
import { ProjectGalleryLightbox } from "@/components/public/project-gallery-lightbox";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublicProjectBySlug(slug);
  if (!project) {
    return { title: "Project Not Found" };
  }

  return {
    title: project.title,
    description: project.summary,
    openGraph: {
      title: `${project.title} — Case Study`,
      description: project.summary,
      images: project.thumbnailUrl ? [{ url: project.thumbnailUrl }] : undefined,
    },
  };
}

export default async function ProjectCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [project, allProjects] = await Promise.all([
    getPublicProjectBySlug(slug),
    getPublicProjects(),
  ]);

  if (!project) {
    notFound();
  }

  const currentIndex = allProjects.findIndex((p) => p.id === project.id);
  const nextProject =
    allProjects.length > 1
      ? allProjects[(currentIndex + 1) % allProjects.length]
      : null;

  const cleanContentHtml = sanitizeRichText(project.contentHtml);
  const parsedGallery = galleryItemSchema.array().safeParse(project.gallery);
  const gallery = parsedGallery.success ? parsedGallery.data : [];

  return (
    <main className="mx-auto max-w-[1160px] px-5 py-16 sm:px-8 sm:py-24 lg:px-12">
      <PageViewTracker
        eventType="PROJECT_VIEW"
        projectId={project.id}
        targetLabel={project.title}
      />

      <Link
        href="/projects"
        className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-stone-muted transition-colors hover:text-champagne"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Projects
      </Link>

      {/* Editorial Header */}
      <header className="mt-8 border-b border-white/[0.09] pb-10">
        <div className="flex flex-wrap items-center gap-3">
          <span className="editorial-tag text-champagne">
            ( CASE STUDY — {project.year} )
          </span>
          {project.isNda && (
            <span className="inline-flex items-center gap-1 border border-champagne/40 bg-champagne/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-champagne">
              <Lock className="h-3 w-3" />
              Under NDA
            </span>
          )}
        </div>

        <h1 className="mt-4 font-display text-[clamp(2.2rem,5.4vw,4.5rem)] font-medium leading-[0.98] tracking-[-0.025em] text-alabaster">
          {project.title}
        </h1>

        <p className="mt-5 max-w-3xl text-base leading-relaxed text-stone-muted sm:text-lg">
          {project.summary}
        </p>

        {/* Structured Metadata Grid */}
        <div className="mt-10 grid grid-cols-2 gap-6 border-t border-white/[0.08] pt-6 sm:grid-cols-4">
          <div>
            <p className="editorial-tag text-stone-muted">ROLE</p>
            <p className="mt-2 text-sm font-medium text-alabaster">{project.role}</p>
          </div>
          <div>
            <p className="editorial-tag text-stone-muted">CATEGORY</p>
            <p className="mt-2 text-sm font-medium text-alabaster">
              {project.category}
            </p>
          </div>
          <div>
            <p className="editorial-tag text-stone-muted">CLIENT</p>
            <p className="mt-2 text-sm font-medium text-alabaster">
              {project.clientName || "Independent"}
            </p>
          </div>
          <div>
            <p className="editorial-tag text-stone-muted">YEAR</p>
            <p className="mt-2 text-sm font-medium text-alabaster">{project.year}</p>
          </div>
        </div>

        {/* External Links & Tech Stack */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-1.5">
            {project.techStack.map((tech) => (
              <span
                key={tech}
                className="border border-white/10 bg-[#111114] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-stone-muted"
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-alabaster px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-obsidian transition-colors hover:bg-champagne"
              >
                Visit Live
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-white/15 px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-alabaster transition-colors hover:border-champagne/60 hover:text-champagne"
              >
                Source Code
                <Github className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Cover Media */}
      {project.thumbnailUrl && (
        <figure className="mt-10 overflow-hidden border border-white/10 bg-[#0D0D10] p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={project.thumbnailUrl}
            alt={project.title}
            className="aspect-[16/10] w-full object-cover"
          />
        </figure>
      )}

      {/* Sanitized Tiptap Case Study Narrative */}
      <article
        className="obsidian-prose mx-auto mt-12 max-w-3xl text-base sm:text-[1.0625rem]"
        dangerouslySetInnerHTML={{ __html: cleanContentHtml }}
      />

      {/* Gallery */}
      {gallery.length > 0 && (
        <section className="mt-16 space-y-6 border-t border-white/[0.09] pt-12">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="editorial-tag text-champagne">( VISUAL GALLERY )</span>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-stone-muted">
              Click any preview to inspect &amp; zoom
            </span>
          </div>
          <ProjectGalleryLightbox images={gallery} projectTitle={project.title} />
        </section>
      )}

      {/* Next Project Navigation */}
      {nextProject && (
        <div className="mt-20 border-t border-white/[0.09] pt-10">
          <Link
            href={`/projects/${nextProject.slug}`}
            className="group flex flex-wrap items-center justify-between gap-4 border border-white/10 bg-[#0D0D10] p-6 transition-colors hover:border-champagne/50 sm:p-8"
          >
            <div>
              <span className="editorial-tag text-champagne">NEXT CASE STUDY</span>
              <p className="mt-2 font-display text-2xl font-medium text-alabaster transition-colors group-hover:text-champagne sm:text-3xl">
                {nextProject.title}
              </p>
            </div>
            <span className="inline-flex h-11 w-11 items-center justify-center border border-white/15 text-alabaster transition-colors group-hover:border-champagne group-hover:bg-champagne group-hover:text-obsidian">
              <ArrowUpRight className="h-5 w-5" />
            </span>
          </Link>
        </div>
      )}
    </main>
  );
}

