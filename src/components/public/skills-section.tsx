"use client";

import { useMemo, useState } from "react";
import {
  Database,
  Layers,
  Layout,
  Server,
  Sparkles,
  TestTube2,
  type LucideIcon,
} from "lucide-react";
import { SkillCategory, type Skill } from "@prisma/client";
import { resolveTechBrand, TechIcon } from "@/components/public/tech-icon";

interface DomainMeta {
  key: SkillCategory | "ALL";
  code: string;
  label: string;
  shortDesc: string;
  craftNote: string;
  icon: LucideIcon;
}

const DOMAIN_TABS: DomainMeta[] = [
  {
    key: "ALL",
    code: "00",
    label: "All Stack",
    shortDesc: "Complete production toolkit",
    craftNote: "End-to-end engineering across UI craft, APIs, data, QA, and motion.",
    icon: Layers,
  },
  {
    key: SkillCategory.FRONTEND,
    code: "01",
    label: "Frontend",
    shortDesc: "Interfaces & SSR apps",
    craftNote:
      "Crafting type-safe, high-contrast web interfaces and accessible design systems.",
    icon: Layout,
  },
  {
    key: SkillCategory.BACKEND,
    code: "02",
    label: "Backend",
    shortDesc: "APIs, auth & payments",
    craftNote:
      "Architecting idempotent payment flows, server actions, and enterprise integrations.",
    icon: Server,
  },
  {
    key: SkillCategory.DATABASE_CLOUD,
    code: "03",
    label: "Database & Cloud",
    shortDesc: "Relational data & storage",
    craftNote:
      "Designing indexed relational schemas, caching layers, and secure cloud storage.",
    icon: Database,
  },
  {
    key: SkillCategory.DEVOPS_TOOLS,
    code: "04",
    label: "DevOps & Testing",
    shortDesc: "QA, CI/CD & reliability",
    craftNote:
      "Enforcing production stability through automated unit, integration, and E2E suites.",
    icon: TestTube2,
  },
  {
    key: SkillCategory.DESIGN_MOTION,
    code: "05",
    label: "Design & Motion",
    shortDesc: "60fps choreography",
    craftNote:
      "Choreographing editorial scroll narratives and GPU-composited micro-interactions.",
    icon: Sparkles,
  },
];

const ORDERED_CATEGORIES: SkillCategory[] = [
  SkillCategory.FRONTEND,
  SkillCategory.BACKEND,
  SkillCategory.DATABASE_CLOUD,
  SkillCategory.DEVOPS_TOOLS,
  SkillCategory.DESIGN_MOTION,
];

const CATEGORY_META_MAP: Record<SkillCategory, DomainMeta> = DOMAIN_TABS.reduce(
  (acc, item) => {
    if (item.key !== "ALL") {
      acc[item.key] = item;
    }
    return acc;
  },
  {} as Record<SkillCategory, DomainMeta>,
);

export function SkillsSection({ skills }: { skills: Skill[] }) {
  const [activeCategory, setActiveCategory] = useState<SkillCategory | "ALL">("ALL");

  const featuredSkills = useMemo(() => {
    const featured = skills.filter((s) => s.isFeatured);
    return featured.length > 0 ? featured : skills;
  }, [skills]);

  const countsByCategory = useMemo(() => {
    const counts: Record<SkillCategory | "ALL", number> = {
      ALL: skills.length,
      FRONTEND: 0,
      BACKEND: 0,
      DATABASE_CLOUD: 0,
      DEVOPS_TOOLS: 0,
      DESIGN_MOTION: 0,
    };
    for (const skill of skills) {
      counts[skill.category] += 1;
    }
    return counts;
  }, [skills]);

  const groupedPanels = useMemo(() => {
    const categoriesToShow =
      activeCategory === "ALL" ? ORDERED_CATEGORIES : [activeCategory];

    return categoriesToShow
      .map((category) => ({
        meta: CATEGORY_META_MAP[category],
        items: skills.filter((s) => s.category === category),
      }))
      .filter((group) => group.items.length > 0);
  }, [skills, activeCategory]);

  const nonEmptyDomainCount = useMemo(
    () =>
      ORDERED_CATEGORIES.filter((cat) => countsByCategory[cat] > 0).length,
    [countsByCategory],
  );

  return (
    <section
      id="skills"
      data-motion="skills"
      className="border-b border-white/[0.09] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        {/* Editorial Section Header */}
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6 border-b border-white/[0.08] pb-6">
          <div>
            <span className="editorial-tag text-champagne">
              (05) CAPABILITIES &amp; STACK
            </span>
            <h2 className="mt-3 font-display text-[clamp(2rem,4.5vw,3.75rem)] font-medium leading-[1.02] tracking-[-0.025em] text-alabaster">
              Technical{" "}
              <span className="font-serif italic font-normal text-champagne">
                arsenal
              </span>
              .
            </h2>
          </div>

          <span className="editorial-tag text-stone-muted">
            {String(skills.length).padStart(2, "0")} TECHNOLOGIES ·{" "}
            {String(nonEmptyDomainCount).padStart(2, "0")} DOMAINS
          </span>
        </div>

        {/* Restrained Dark Infinite Marquee with Brand Logos */}
        {featuredSkills.length > 0 && (
          <div
            aria-hidden="true"
            className="relative mb-12 overflow-hidden border-y border-white/[0.08] bg-[#0B0B0E] py-4 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
          >
            <div className="flex w-max animate-marquee items-center gap-8">
              {[...featuredSkills, ...featuredSkills].map((skill, idx) => {
                const brand = resolveTechBrand(skill.name, skill.iconKey);
                return (
                  <div
                    key={`${skill.id}-${idx}`}
                    className="flex items-center gap-8 whitespace-nowrap"
                  >
                    <div className="inline-flex items-center gap-2.5">
                      <span
                        style={{ color: brand.accent }}
                        className="opacity-85"
                      >
                        <TechIcon
                          name={skill.name}
                          iconKey={skill.iconKey}
                          className="h-4 w-4"
                        />
                      </span>
                      <span className="font-display text-base font-medium tracking-tight text-alabaster/85">
                        {skill.name}
                      </span>
                    </div>
                    <span className="text-[10px] text-champagne/55">✦</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Interactive Domain Selector Cards */}
        <div
          role="tablist"
          aria-label="Filter skills by domain"
          className="mb-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
        >
          {DOMAIN_TABS.map((tab) => {
            const active = activeCategory === tab.key;
            const count = countsByCategory[tab.key];
            const DomainIcon = tab.icon;

            return (
              <button
                key={tab.key}
                role="tab"
                aria-selected={active}
                aria-label={tab.label}
                type="button"
                onClick={() => setActiveCategory(tab.key)}
                className={`group relative flex cursor-pointer flex-col justify-between overflow-hidden border p-4 text-left transition-all duration-300 ${
                  active
                    ? "border-champagne/70 bg-[#141418] shadow-[0_0_28px_rgba(201,169,110,0.09)]"
                    : "border-white/[0.09] bg-[#0C0C0F] hover:border-white/25 hover:bg-[#111115]"
                }`}
              >
                {/* Active Champagne Top Bar */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] transition-opacity duration-300 ${
                    active
                      ? "bg-champagne opacity-100"
                      : "bg-champagne/50 opacity-0 group-hover:opacity-40"
                  }`}
                />

                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`inline-flex h-8 w-8 items-center justify-center border transition-colors ${
                      active
                        ? "border-champagne/50 bg-champagne/15 text-champagne"
                        : "border-white/10 bg-[#08080A] text-stone-muted group-hover:border-white/25 group-hover:text-alabaster"
                    }`}
                  >
                    <DomainIcon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span
                    className={`font-mono text-[10px] tracking-[0.16em] ${
                      active ? "text-champagne" : "text-stone-muted"
                    }`}
                  >
                    {String(count).padStart(2, "0")}
                  </span>
                </div>

                <div className="mt-4">
                  <p
                    className={`font-display text-sm font-medium tracking-tight transition-colors ${
                      active
                        ? "text-alabaster"
                        : "text-alabaster/80 group-hover:text-alabaster"
                    }`}
                  >
                    {tab.label}
                  </p>
                  <p className="mt-1 hidden text-[11px] leading-snug text-stone-muted sm:block">
                    {tab.shortDesc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Grouped Domain Showcase Panels with Brand Logo Tiles (No Percentages) */}
        <div role="tabpanel" className="space-y-5">
          {groupedPanels.map(({ meta, items }) => {
            const PanelIcon = meta.icon;
            return (
              <div
                key={meta.key}
                className="relative overflow-hidden border border-white/[0.09] bg-[#0B0B0E] p-6 sm:p-8"
              >
                {/* Architectural Corner Hairline Ticks */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-2.5 top-2.5 font-mono text-[10px] text-white/20"
                >
                  +
                </span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2.5 top-2.5 font-mono text-[10px] text-white/20"
                >
                  +
                </span>

                {/* Subtle Radial Depth Glow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(201,169,110,0.055),transparent_55%)]"
                />

                <div className="relative z-10">
                  {/* Domain Panel Header */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] pb-5">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-8 w-8 items-center justify-center border border-champagne/30 bg-champagne/10 text-champagne">
                        <PanelIcon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div>
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-champagne">
                            {meta.code}
                          </span>
                          <h3 className="font-display text-lg font-medium tracking-tight text-alabaster sm:text-xl">
                            {meta.label}
                          </h3>
                        </div>
                        <p className="mt-0.5 text-xs text-stone-muted">
                          {meta.craftNote}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="editorial-tag text-stone-muted">
                        {String(items.length).padStart(2, "0")}{" "}
                        {items.length === 1 ? "SKILL" : "SKILLS"}
                      </span>
                      {activeCategory !== "ALL" && (
                        <button
                          type="button"
                          onClick={() => setActiveCategory("ALL")}
                          className="cursor-pointer border border-white/15 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-stone-muted transition-colors hover:border-champagne/60 hover:text-champagne"
                        >
                          Show All
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Brand Logo + Skill Name Tiles */}
                  <div className="mt-6 flex flex-wrap gap-3">
                    {items.map((skill) => {
                      const brand = resolveTechBrand(skill.name, skill.iconKey);
                      return (
                        <div
                          key={skill.id}
                          className={`group/tile relative inline-flex items-center gap-3.5 border px-4 py-3 transition-all duration-300 hover:-translate-y-0.5 ${
                            skill.isFeatured
                              ? "border-white/[0.14] bg-[#111116] hover:border-champagne/60 hover:bg-[#16161D]"
                              : "border-white/[0.08] bg-[#0E0E12] hover:border-white/30 hover:bg-[#131319]"
                          }`}
                        >
                          {/* Icon Well with Authentic Brand Tint */}
                          <span
                            className="relative flex h-9 w-9 shrink-0 items-center justify-center border border-white/[0.09] bg-[#08080A] transition-transform duration-300 group-hover/tile:scale-105 group-hover/tile:border-champagne/40"
                            style={{ color: brand.accent }}
                          >
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/tile:opacity-20"
                              style={{ backgroundColor: brand.accent }}
                            />
                            <TechIcon
                              name={skill.name}
                              iconKey={skill.iconKey}
                              className="relative z-10 h-[18px] w-[18px]"
                            />
                          </span>

                          <div className="flex items-center gap-2 pr-1">
                            <span className="font-display text-[15px] font-medium tracking-tight text-alabaster transition-colors group-hover/tile:text-white">
                              {skill.name}
                            </span>
                            {skill.isFeatured && (
                              <span
                                title="Core production stack"
                                aria-label="Core stack"
                                className="text-[10px] text-champagne/80"
                              >
                                ✦
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Subtle Editorial Legend */}
        <div className="mt-6 flex items-center justify-end gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-stone-muted">
          <span className="text-champagne">✦</span>
          <span>Core Production Stack</span>
        </div>
      </div>
    </section>
  );
}
