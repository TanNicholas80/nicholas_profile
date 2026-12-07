import { NextResponse } from "next/server";
import { env } from "@/env";
import { prisma } from "@/lib/prisma";
import {
  computeSessionHash,
  detectDeviceType,
  extractClientIp,
  isBotUserAgent,
} from "@/lib/analytics-hash";
import { checkRateLimit } from "@/lib/rate-limit";
import { analyticsTrackSchema } from "@/server/validators/content";

export async function POST(request: Request) {
  try {
    const userAgent = request.headers.get("user-agent") ?? "";
    if (isBotUserAgent(userAgent)) {
      return NextResponse.json({ ok: true, ignored: true }, { status: 202 });
    }

    const ip = extractClientIp(request.headers);
    const sessionHash = computeSessionHash(ip, userAgent, env.ANALYTICS_SALT);

    const rate = await checkRateLimit({
      prefix: "analytics_track",
      identifier: sessionHash,
      limit: 60,
      windowSec: 60,
    });
    if (!rate.success) {
      return NextResponse.json(
        { ok: false, error: "Too many events." },
        { status: 429 },
      );
    }

    const body: unknown = await request.json();
    const parsed = analyticsTrackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Invalid analytics payload." },
        { status: 400 },
      );
    }

    const { eventType, path, projectId, targetLabel, referrer } = parsed.data;
    if (path.startsWith("/admin") || path.startsWith("/login")) {
      return NextResponse.json({ ok: true, ignored: true }, { status: 202 });
    }

    const country =
      request.headers.get("x-vercel-ip-country") ??
      request.headers.get("cf-ipcountry") ??
      null;

    await prisma.analyticsEvent.create({
      data: {
        eventType,
        path,
        projectId: projectId ?? null,
        targetLabel: targetLabel ?? null,
        referrer: referrer ?? null,
        deviceType: detectDeviceType(userAgent),
        country,
        sessionHash,
      },
    });

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error("[api/analytics/track] error:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to record event." },
      { status: 500 },
    );
  }
}

