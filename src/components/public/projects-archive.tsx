"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { Project } from "@prisma/client";
import { ProjectCard } from "@/components/public/project-card";

export function ProjectsArchive({ projects }: { projects: Project[] }) {
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [query, setQuery] = useState("");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category)));
    return ["ALL", ...unique];
  }, [projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (selectedCategory !== "ALL" && p.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.techStack.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [projects, selectedCategory, query]);

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-y border-white/[0.09] py-4">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`cursor-pointer border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors ${
                selectedCategory === cat
                  ? "border-champagne bg-champagne text-obsidian"
                  : "border-white/12 bg-transparent text-stone-muted hover:border-white/30 hover:text-alabaster"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-muted" />
          <input
            id="project-search"
            name="search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search title or stack..."
            aria-label="Search projects by title or tech stack"
            className="h-9 w-full border border-white/12 bg-[#0D0D10] pl-9 pr-3 text-xs text-alabaster placeholder:text-white/45 focus:border-champagne focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="border border-white/10 bg-[#0D0D10] p-14 text-center text-sm text-stone-muted">
          No projects match your current filter.
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-2">
          {filtered.map((project, idx) => (
            <ProjectCard key={project.id} project={project} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
}

