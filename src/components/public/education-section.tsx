import type { Education } from "@prisma/client";
import { formatDateRange } from "@/lib/utils";

export function EducationSection({ educations }: { educations: Education[] }) {
  return (
    <section
      id="education"
      data-motion="education"
      className="border-b border-white/[0.09] py-24 sm:py-28"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6 border-b border-white/[0.08] pb-6">
          <div>
            <span className="editorial-tag text-champagne">(04) EDUCATION</span>
            <h2 className="mt-3 font-display text-[clamp(1.85rem,4vw,3.25rem)] font-medium leading-[1.04] tracking-[-0.025em] text-alabaster">
              Academic{" "}
              <span className="font-serif italic font-normal text-champagne">
                foundation
              </span>
              .
            </h2>
          </div>
          <span className="editorial-tag text-stone-muted">CREDENTIALS</span>
        </div>

        {educations.length === 0 ? (
          <div className="border border-white/10 bg-[#0D0D10] p-10 text-center text-sm text-stone-muted">
            Education history will appear once published in the CMS.
          </div>
        ) : (
          <div className="divide-y divide-white/[0.09] border-y border-white/[0.09]">
            {educations.map((edu, idx) => (
              <article
                key={edu.id}
                data-motion="reveal-row"
                className="grid gap-4 py-7 transition-colors hover:bg-white/[0.015] sm:px-4 md:grid-cols-12 md:items-baseline"
              >
                <div className="md:col-span-2">
                  <span className="editorial-tag text-champagne">
                    / {String(idx + 1).padStart(2, "0")}
                  </span>
                </div>

                <div className="md:col-span-6">
                  <h3 className="font-display text-xl font-medium text-alabaster">
                    {edu.institution}
                  </h3>
                  <p className="mt-1 text-sm text-stone-muted">
                    {edu.degree} —{" "}
                    <span className="text-alabaster/85">{edu.fieldOfStudy}</span>
                  </p>
                  {edu.description && (
                    <p className="mt-3 max-w-xl text-sm leading-relaxed text-stone-muted">
                      {edu.description}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 md:col-span-4 md:flex-col md:items-end md:text-right">
                  <span className="editorial-tag text-alabaster/80">
                    {formatDateRange(edu.startDate, edu.endDate, edu.isCurrent)}
                  </span>
                  {edu.gpa && (
                    <span className="border border-champagne/35 bg-champagne/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-champagne">
                      GPA {edu.gpa}
                    </span>
                  )}
                  {edu.location && (
                    <span className="text-xs text-stone-muted">{edu.location}</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

