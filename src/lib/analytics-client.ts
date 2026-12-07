"use client";

export type ClientAnalyticsEvent = {
  eventType: "PAGE_VIEW" | "PROJECT_VIEW" | "SOCIAL_CLICK";
  path: string;
  projectId?: string;
  targetLabel?: string;
};

export function sendAnalyticsEvent(payload: ClientAnalyticsEvent): void {
  if (typeof window === "undefined") return;

  const body = JSON.stringify({
    ...payload,
    referrer: document.referrer ? document.referrer.slice(0, 500) : undefined,
  });

  try {
    if (navigator.sendBeacon) {
      const blob = new Blob([body], { type: "application/json" });
      navigator.sendBeacon("/api/analytics/track", blob);
      return;
    }

    void fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    });
  } catch {
    // Non-blocking telemetry
  }
}

