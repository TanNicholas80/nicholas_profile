"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { Project } from "@prisma/client";
import { ProjectCard } from "@/components/public/project-card";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function SelectedWorksSection({
  projects,
  totalCount,
}: {
  projects: Project[];
  totalCount: number;
}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  useGSAP(
    () => {
      if (projects.length <= 1) return;

      const mm = gsap.matchMedia();

      // Desktop-only vertical-to-horizontal pinned editorial gallery
      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const section = sectionRef.current;
          const viewport = viewportRef.current;
          const track = trackRef.current;
          if (!section || !viewport || !track) return;

          const getDistance = () =>
            Math.max(0, track.scrollWidth - viewport.clientWidth);

          if (getDistance() <= 0) return;

          gsap.to(track, {
            x: () => -getDistance(),
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top top+=64",
              end: () => `+=${Math.round(getDistance() * 1.1)}`,
              pin: true,
              scrub: 0.85,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                setProgress(self.progress);
                const idx = Math.min(
                  projects.length - 1,
                  Math.round(self.progress * (projects.length - 1)),
                );
                setActiveIndex(idx);
              },
            },
          });
        },
      );

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [projects.length] },
  );

  const displayCurrent = String(activeIndex + 1).padStart(2, "0");
  const displayTotal = String(Math.max(projects.length, 1)).padStart(2, "0");

  return (
    <section
      id="work"
      ref={sectionRef}
      data-motion="works"
      className="relative overflow-hidden border-b border-white/[0.09] py-16 sm:py-20 lg:py-10"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        {/* Section Header + Live Desktop Progress Counter */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-6 border-b border-white/[0.08] pb-4 lg:mb-6">
          <div>
            <span className="editorial-tag text-champagne">
              (02) SELECTED WORKS ({displayTotal})
            </span>
            <h2 className="mt-2 font-display text-[clamp(1.85rem,4vw,3.1rem)] font-medium leading-[1.04] tracking-[-0.025em] text-alabaster">
              Built &amp;{" "}
              <span className="font-serif italic font-normal text-champagne">
                shipped
              </span>
              {" "}systems.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            {projects.length > 1 && (
              <div className="hidden items-center gap-3 lg:flex">
                <span className="editorial-tag text-alabaster">
                  {displayCurrent} / {displayTotal}
                </span>
                <div className="h-px w-24 overflow-hidden bg-white/15">
                  <div
                    className="h-full bg-champagne transition-transform duration-150 origin-left"
                    style={{ transform: `scaleX(${Math.max(0.12, progress)})` }}
                  />
                </div>
                <span className="editorial-tag inline-flex items-center gap-1 text-stone-muted">
                  Scroll
                  <ArrowRight className="h-3 w-3 text-champagne" />
                </span>
              </div>
            )}

            <Link
              href="/projects"
              className="group inline-flex items-center gap-2 border border-white/15 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-alabaster transition-colors hover:border-champagne/60 hover:text-champagne"
            >
              All Projects ({totalCount})
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        {projects.length === 0 ? (
          <div className="border border-white/10 bg-[#0D0D10] p-12 text-center text-sm text-stone-muted">
            Featured case studies will appear here once published from the CMS.
          </div>
        ) : (
          <div
            ref={viewportRef}
            className="overflow-hidden lg:[mask-image:linear-gradient(to_right,black_0%,black_94%,transparent_100%)]"
          >
            <div
              ref={trackRef}
              data-motion="works-track"
              className="grid gap-8 lg:flex lg:w-max lg:flex-nowrap lg:gap-7 lg:pr-12"
            >
              {projects.map((project, idx) => (
                <div
                  key={project.id}
                  className="flex w-full lg:w-[500px] lg:shrink-0 xl:w-[520px]"
                >
                  <ProjectCard project={project} index={idx} />
                </div>
              ))}

              {/* End Archive Card on Desktop Horizontal Track */}
              <div className="hidden w-[320px] shrink-0 lg:flex">
                <Link
                  href="/projects"
                  className="group flex w-full flex-col items-center justify-center border border-dashed border-white/15 bg-[#0B0B0E] p-8 text-center transition-colors hover:border-champagne/60 hover:bg-[#111114]"
                >
                  <span className="editorial-tag text-champagne">
                    FULL ARCHIVE
                  </span>
                  <p className="mt-4 font-display text-2xl font-medium text-alabaster transition-colors group-hover:text-champagne">
                    Explore all {totalCount} projects
                  </p>
                  <span className="mt-6 inline-flex h-11 w-11 items-center justify-center border border-white/15 text-alabaster transition-colors group-hover:border-champagne group-hover:bg-champagne group-hover:text-obsidian">
                    <ArrowUpRight className="h-5 w-5" />
                  </span>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
