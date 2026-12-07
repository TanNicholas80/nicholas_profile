import type { Metadata } from "next";
import Link from "next/link";
import {
  getAnalyticsOverview,
  type AnalyticsRange,
} from "@/server/queries/analytics";
import { AnalyticsDashboard } from "@/components/admin/analytics-dashboard";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Analytics Overview",
};

const RANGES: Array<{ key: AnalyticsRange; label: string }> = [
  { key: "7d", label: "7 Days" },
  { key: "30d", label: "30 Days" },
  { key: "90d", label: "90 Days" },
  { key: "all", label: "All Time" },
];

function parseRange(value?: string): AnalyticsRange {
  if (value === "7d" || value === "30d" || value === "90d" || value === "all") {
    return value;
  }
  return "30d";
}

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const { range: rawRange } = await searchParams;
  const range = parseRange(rawRange);
  const overview = await getAnalyticsOverview(range);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="editorial-tag text-champagne">( LIVE TELEMETRY )</p>
          <h1 className="mt-2 font-display text-2xl font-medium tracking-tight">
            Portfolio Analytics & Overview
          </h1>
          <p className="mt-1 text-sm text-stone-muted">
            Privacy-first visitor metrics, project engagement, resume downloads,
            and recent inquiries.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#0C0C0F] p-1">
          {RANGES.map((item) => (
            <Link
              key={item.key}
              href={`/admin?range=${item.key}`}
              className={cn(
                "rounded px-3 py-1.5 text-xs font-medium transition-colors",
                range === item.key
                  ? "bg-champagne text-obsidian"
                  : "text-stone-muted hover:text-alabaster",
              )}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>

      <AnalyticsDashboard data={overview} />
    </div>
  );
}
