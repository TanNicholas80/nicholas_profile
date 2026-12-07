import { describe, expect, it, vi } from "vitest";
import { AnalyticsEventType } from "@prisma/client";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/prisma", () => ({ prisma: {} }));

import {
  buildDailyTrafficSeries,
  resolveRangeStart,
} from "@/server/queries/analytics";

describe("analytics aggregation helpers", () => {
  it("resolves date ranges accurately", () => {
    const now = new Date("2026-11-25T12:00:00Z");
    expect(resolveRangeStart("all", now)).toBeNull();
    expect(resolveRangeStart("7d", now)?.toISOString()).toBe(
      "2026-11-19T00:00:00.000Z",
    );
  });

  it("fills zero-count days and deduplicates unique daily visitors", () => {
    const now = new Date("2026-11-25T12:00:00Z");
    const series = buildDailyTrafficSeries(
      [
        {
          createdAt: new Date("2026-11-24T08:00:00Z"),
          sessionHash: "hash-a",
          eventType: AnalyticsEventType.PAGE_VIEW,
        },
        {
          createdAt: new Date("2026-11-24T09:00:00Z"),
          sessionHash: "hash-a",
          eventType: AnalyticsEventType.PAGE_VIEW,
        },
        {
          createdAt: new Date("2026-11-24T10:00:00Z"),
          sessionHash: "hash-b",
          eventType: AnalyticsEventType.PROJECT_VIEW,
        },
      ],
      3,
      now,
    );

    expect(series).toHaveLength(3);
    expect(series[0]).toMatchObject({
      date: "2026-11-23",
      pageViews: 0,
      uniqueVisitors: 0,
    });
    expect(series[1]).toMatchObject({
      date: "2026-11-24",
      pageViews: 2,
      uniqueVisitors: 2,
    });
    expect(series[2]).toMatchObject({
      date: "2026-11-25",
      pageViews: 0,
      uniqueVisitors: 0,
    });
  });
});

