"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { sendAnalyticsEvent } from "@/lib/analytics-client";

export function PageViewTracker({
  eventType = "PAGE_VIEW",
  projectId,
  targetLabel,
}: {
  eventType?: "PAGE_VIEW" | "PROJECT_VIEW";
  projectId?: string;
  targetLabel?: string;
}) {
  const pathname = usePathname();
  const lastTrackedRef = useRef<string | null>(null);

  useEffect(() => {
    const key = `${eventType}:${pathname}:${projectId ?? ""}`;
    if (lastTrackedRef.current === key) return;
    lastTrackedRef.current = key;

    sendAnalyticsEvent({
      eventType,
      path: pathname || "/",
      projectId,
      targetLabel,
    });
  }, [eventType, pathname, projectId, targetLabel]);

  return null;
}

