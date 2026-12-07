import { ArrowUpRight } from "lucide-react";
import { EmploymentType, type Experience } from "@prisma/client";
import { formatDateRange } from "@/lib/utils";
import { sanitizeRichText } from "@/lib/sanitize";

const EMPLOYMENT_LABEL: Record<EmploymentType, string> = {
  FULL_TIME: "Full-Time",
  PART_TIME: "Part-Time",
  CONTRACT: "Contract",
  FREELANCE: "Freelance",
  INTERNSHIP: "Internship",
};

export function ExperienceSection({
  experiences,
}: {
  experiences: Experience[];
}) {
  return (
    <section
      id="experience"
      data-motion="experience"
      className="border-b border-white/[0.09] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="mb-14 flex flex-wrap items-end justify-between gap-6 border-b border-white/[0.08] pb-6">
          <div>
            <span className="editorial-tag text-champagne">
              (03) PROFESSIONAL EXPERIENCE
            </span>
            <h2 className="mt-3 font-display text-[clamp(2rem,4.5vw,3.75rem)] font-medium leading-[1.02] tracking-[-0.025em] text-alabaster">
              Career{" "}
              <span className="font-serif italic font-normal text-champagne">
                trajectory
              </span>
              .
            </h2>
          </div>
          <span className="editorial-tag text-stone-muted">
            {String(experiences.length).padStart(2, "0")} ROLES
          </span>
        </div>

        {experiences.length === 0 ? (
          <div className="border border-white/10 bg-[#0D0D10] p-10 text-center text-sm text-stone-muted">
            Experience entries will appear once published in the CMS.
          </div>
        ) : (
          <div className="relative pl-6 sm:pl-10">
            {/* Vertical Timeline Rail */}
            <div
              aria-hidden="true"
              className="absolute bottom-2 left-[7px] top-2 w-px bg-white/12 sm:left-[11px]"
            />
            <div
              aria-hidden="true"
              data-motion="timeline-rail"
              className="absolute bottom-2 left-[7px] top-2 w-px origin-top bg-champagne/75 sm:left-[11px]"
            />

            <div className="space-y-10">
              {experiences.map((exp, idx) => {
                const cleanHtml = sanitizeRichText(exp.descriptionHtml);
                return (
                  <article
                    key={exp.id}
                    data-motion="reveal-row"
                    className="relative border border-white/[0.09] bg-[#0D0D10] p-6 transition-colors hover:border-white/20 sm:p-8"
                  >
                    {/* Timeline Node Dot */}
                    <span
                      aria-hidden="true"
                      className="absolute -left-[22px] top-8 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-champagne bg-[#080808] sm:-left-[34px]"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-champagne" />
                    </span>

                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.08] pb-5">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="editorial-tag text-champagne">
                            / {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span className="border border-white/12 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-stone-muted">
                            {EMPLOYMENT_LABEL[exp.employmentType]}
                          </span>
                          {exp.isCurrent && (
                            <span className="border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-emerald-300">
                              Current
                            </span>
                          )}
                        </div>

                        <h3 className="mt-3 font-display text-xl font-medium text-alabaster sm:text-2xl">
                          {exp.role}
                        </h3>

                        <div className="mt-1 flex flex-col gap-0.5 text-sm text-stone-muted sm:flex-row sm:flex-wrap sm:items-center sm:gap-2">
                          {exp.companyUrl ? (
                            <a
                              href={exp.companyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-medium text-alabaster/90 transition-colors hover:text-champagne"
                            >
                              {exp.company}
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          ) : (
                            <span className="font-medium text-alabaster/90">
                              {exp.company}
                            </span>
                          )}
                          <span className="hidden text-white/25 sm:inline">·</span>
                          <span>{exp.location}</span>
                        </div>
                      </div>

                      <span className="editorial-tag text-stone-muted">
                        {formatDateRange(exp.startDate, exp.endDate, exp.isCurrent)}
                      </span>
                    </div>

                    <div
                      className="obsidian-prose mt-5 text-sm sm:text-base"
                      dangerouslySetInnerHTML={{ __html: cleanHtml }}
                    />

                    {exp.techTags.length > 0 && (
                      <div className="mt-5 flex flex-wrap gap-1.5 pt-2">
                        {exp.techTags.map((tag) => (
                          <span
                            key={tag}
                            className="border border-white/10 bg-[#141418] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-stone-muted"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

