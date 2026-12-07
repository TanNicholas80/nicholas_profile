import Link from "next/link";
import { ArrowUpRight, ExternalLink, Github, Lock } from "lucide-react";
import type { Project } from "@prisma/client";

export function ProjectCard({
  project,
  index,
}: {
  project: Project;
  index: number;
}) {
  const paddedIndex = String(index + 1).padStart(3, "0");

  return (
    <article
      data-motion="project-card"
      className="group relative flex h-full w-full flex-col border border-white/[0.09] bg-[#0D0D10] transition-colors duration-300 hover:border-champagne/45"
    >
      {/* Top Meta Bar */}
      <div className="flex min-h-[44px] flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-b border-white/[0.08] px-4 py-2 sm:px-5">
        <div className="flex shrink-0 items-center gap-2">
          <span className="editorial-tag text-stone-muted">DEV.</span>
          {/* Rolling Odometer Index */}
          <span className="relative inline-block h-[13px] overflow-hidden font-mono text-[11px] font-medium tracking-[0.2em] text-champagne">
            <span className="flex flex-col transition-transform duration-500 ease-out group-hover:-translate-y-1/2">
              <span className="leading-[13px]">{paddedIndex}</span>
              <span aria-hidden="true" className="leading-[13px]">
                {paddedIndex}
              </span>
            </span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="editorial-tag tracking-[0.14em] text-stone-muted sm:tracking-[0.2em]">
            {project.year} · {project.category}
          </span>
          {project.isNda && (
            <span className="inline-flex items-center gap-1 border border-champagne/40 bg-champagne/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-champagne">
              <Lock className="h-2.5 w-2.5" />
              NDA
            </span>
          )}
        </div>
      </div>

      {/* Visual Frame with Viewfinder Corner Brackets */}
      <Link
        href={`/projects/${project.slug}`}
        className="relative block aspect-[16/10] w-full overflow-hidden border-b border-white/[0.08] bg-[#09090B] lg:aspect-[16/9] lg:max-h-[248px]"
      >
        {/* Viewfinder corner ticks */}
        <span aria-hidden="true" className="pointer-events-none absolute left-3 top-3 z-10 h-3 w-3 border-l border-t border-white/35 transition-colors group-hover:border-champagne" />
        <span aria-hidden="true" className="pointer-events-none absolute right-3 top-3 z-10 h-3 w-3 border-r border-t border-white/35 transition-colors group-hover:border-champagne" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 z-10 h-3 w-3 border-b border-l border-white/35 transition-colors group-hover:border-champagne" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 z-10 h-3 w-3 border-b border-r border-white/35 transition-colors group-hover:border-champagne" />

        {project.thumbnailUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={project.thumbnailUrl}
            alt={project.title}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,rgba(201,169,110,0.12),transparent_68%)] p-8 text-center">
            <span className="editorial-tag text-champagne/80">
              {project.clientName || project.category}
            </span>
            <p className="mt-3 max-w-sm font-display text-2xl font-medium tracking-tight text-alabaster/90">
              {project.title}
            </p>
          </div>
        )}
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-start justify-between gap-3">
            <Link href={`/projects/${project.slug}`} className="group/title">
              <h3 className="line-clamp-1 font-display text-xl font-medium tracking-tight text-alabaster transition-colors group-hover/title:text-champagne">
                {project.title}
              </h3>
            </Link>
          </div>

          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-stone-muted">
            {project.summary}
          </p>

          {project.techStack.length > 0 && (
            <div className="mt-3.5 flex flex-wrap gap-1.5">
              {project.techStack.slice(0, 4).map((tech) => (
                <span
                  key={tech}
                  className="border border-white/10 bg-[#141418] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-stone-muted"
                >
                  {tech}
                </span>
              ))}
              {project.techStack.length > 4 && (
                <span className="border border-white/10 bg-[#141418]/60 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-champagne/80">
                  +{project.techStack.length - 4}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Footer Action Strip */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-3.5">
          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-alabaster transition-colors hover:text-champagne"
          >
            {project.isNda ? "Read Summary" : "View Case Study"}
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>

          <div className="flex items-center gap-3">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open live site for ${project.title}`}
                className="text-stone-muted transition-colors hover:text-champagne"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open repository for ${project.title}`}
                className="text-stone-muted transition-colors hover:text-champagne"
              >
                <Github className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

