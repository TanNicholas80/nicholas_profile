import "server-only";
import { AnalyticsEventType, MessageStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export type AnalyticsRange = "7d" | "30d" | "90d" | "all";

export interface DailySeriesPoint {
  date: string;
  label: string;
  pageViews: number;
  uniqueVisitors: number;
}

export interface AnalyticsOverviewData {
  range: AnalyticsRange;
  kpis: {
    pageViews: number;
    uniqueVisitors: number;
    projectViews: number;
    resumeDownloads: number;
    socialClicks: number;
    contactSubmissions: number;
    unreadMessages: number;
  };
  dailySeries: DailySeriesPoint[];
  eventBreakdown: Array<{ name: string; count: number }>;
  topProjects: Array<{
    id: string;
    title: string;
    slug: string;
    category: string;
    views: number;
  }>;
  recentMessages: Array<{
    id: string;
    name: string;
    email: string;
    subject: string;
    status: MessageStatus;
    createdAt: Date;
  }>;
}

export function resolveRangeStart(range: AnalyticsRange, now = new Date()): Date | null {
  if (range === "all") return null;
  const days = range === "7d" ? 7 : range === "90d" ? 90 : 30;
  const start = new Date(now);
  start.setUTCHours(0, 0, 0, 0);
  start.setUTCDate(start.getUTCDate() - (days - 1));
  return start;
}

export function buildDailyTrafficSeries(
  events: Array<{ createdAt: Date; sessionHash: string; eventType: AnalyticsEventType }>,
  days: number,
  now = new Date(),
): DailySeriesPoint[] {
  const bucketMap = new Map<string, { pageViews: number; visitors: Set<string> }>();

  const end = new Date(now);
  end.setUTCHours(0, 0, 0, 0);

  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const day = new Date(end);
    day.setUTCDate(end.getUTCDate() - offset);
    const key = day.toISOString().slice(0, 10);
    bucketMap.set(key, { pageViews: 0, visitors: new Set() });
  }

  for (const ev of events) {
    const key = ev.createdAt.toISOString().slice(0, 10);
    const bucket = bucketMap.get(key);
    if (!bucket) continue;
    bucket.visitors.add(ev.sessionHash);
    if (ev.eventType === AnalyticsEventType.PAGE_VIEW) {
      bucket.pageViews += 1;
    }
  }

  const labelFormatter = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });

  return Array.from(bucketMap.entries()).map(([dateKey, value]) => ({
    date: dateKey,
    label: labelFormatter.format(new Date(`${dateKey}T00:00:00Z`)),
    pageViews: value.pageViews,
    uniqueVisitors: value.visitors.size,
  }));
}

export async function getAnalyticsOverview(
  range: AnalyticsRange = "30d",
): Promise<AnalyticsOverviewData> {
  const now = new Date();
  const since = resolveRangeStart(range, now);
  const dateFilter = since ? { gte: since } : undefined;

  const [
    groupedCounts,
    rawEvents,
    topProjectGroups,
    unreadMessages,
    recentMessages,
  ] = await Promise.all([
    prisma.analyticsEvent.groupBy({
      by: ["eventType"],
      where: dateFilter ? { createdAt: dateFilter } : undefined,
      _count: { _all: true },
    }),
    prisma.analyticsEvent.findMany({
      where: dateFilter ? { createdAt: dateFilter } : undefined,
      select: { createdAt: true, sessionHash: true, eventType: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.analyticsEvent.groupBy({
      by: ["projectId"],
      where: {
        eventType: AnalyticsEventType.PROJECT_VIEW,
        projectId: { not: null },
        ...(dateFilter ? { createdAt: dateFilter } : {}),
      },
      _count: { _all: true },
      orderBy: { _count: { projectId: "desc" } },
      take: 6,
    }),
    prisma.contactMessage.count({ where: { status: MessageStatus.UNREAD } }),
    prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        name: true,
        email: true,
        subject: true,
        status: true,
        createdAt: true,
      },
    }),
  ]);

  const countsByType = new Map<AnalyticsEventType, number>();
  for (const row of groupedCounts) {
    countsByType.set(row.eventType, row._count._all);
  }

  const uniqueVisitorSet = new Set(rawEvents.map((e) => e.sessionHash));

  const projectIds = topProjectGroups
    .map((g) => g.projectId)
    .filter((id): id is string => Boolean(id));

  const projectRecords =
    projectIds.length > 0
      ? await prisma.project.findMany({
          where: { id: { in: projectIds } },
          select: { id: true, title: true, slug: true, category: true },
        })
      : [];

  const projectById = new Map(projectRecords.map((p) => [p.id, p]));
  const topProjects = topProjectGroups
    .map((g) => {
      if (!g.projectId) return null;
      const project = projectById.get(g.projectId);
      if (!project) return null;
      return {
        id: project.id,
        title: project.title,
        slug: project.slug,
        category: project.category,
        views: g._count._all,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const seriesDays = range === "7d" ? 7 : range === "90d" ? 90 : 30;
  const dailySeries = buildDailyTrafficSeries(rawEvents, seriesDays, now);

  const pageViews = countsByType.get(AnalyticsEventType.PAGE_VIEW) ?? 0;
  const projectViews = countsByType.get(AnalyticsEventType.PROJECT_VIEW) ?? 0;
  const resumeDownloads = countsByType.get(AnalyticsEventType.RESUME_DOWNLOAD) ?? 0;
  const socialClicks = countsByType.get(AnalyticsEventType.SOCIAL_CLICK) ?? 0;
  const contactSubmissions = countsByType.get(AnalyticsEventType.CONTACT_SUBMIT) ?? 0;

  return {
    range,
    kpis: {
      pageViews,
      uniqueVisitors: uniqueVisitorSet.size,
      projectViews,
      resumeDownloads,
      socialClicks,
      contactSubmissions,
      unreadMessages,
    },
    dailySeries,
    eventBreakdown: [
      { name: "Project Views", count: projectViews },
      { name: "CV Downloads", count: resumeDownloads },
      { name: "Social Clicks", count: socialClicks },
      { name: "Inquiries", count: contactSubmissions },
    ],
    topProjects,
    recentMessages,
  };
}

