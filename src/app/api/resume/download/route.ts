import { NextResponse } from "next/server";
import { AnalyticsEventType } from "@prisma/client";
import { env } from "@/env";
import { prisma } from "@/lib/prisma";
import {
  computeSessionHash,
  detectDeviceType,
  extractClientIp,
  isBotUserAgent,
} from "@/lib/analytics-hash";
import { checkRateLimit } from "@/lib/rate-limit";

export async function GET(request: Request) {
  try {
    const userAgent = request.headers.get("user-agent") ?? "";
    const ip = extractClientIp(request.headers);
    const sessionHash = computeSessionHash(ip, userAgent, env.ANALYTICS_SALT);

    const rate = await checkRateLimit({
      prefix: "resume_download",
      identifier: sessionHash,
      limit: 30,
      windowSec: 60,
    });
    if (!rate.success) {
      return NextResponse.json(
        { ok: false, error: "Rate limit exceeded. Please try again shortly." },
        { status: 429 },
      );
    }

    const profile = await prisma.siteProfile.findUnique({
      where: { id: "singleton" },
      select: { resumeUrl: true, resumeFileName: true },
    });

    if (!profile?.resumeUrl) {
      return NextResponse.json(
        { ok: false, error: "No resume PDF is currently attached." },
        { status: 404 },
      );
    }

    if (!isBotUserAgent(userAgent)) {
      await prisma.analyticsEvent
        .create({
          data: {
            eventType: AnalyticsEventType.RESUME_DOWNLOAD,
            path: "/api/resume/download",
            targetLabel: profile.resumeFileName ?? "resume.pdf",
            deviceType: detectDeviceType(userAgent),
            country:
              request.headers.get("x-vercel-ip-country") ??
              request.headers.get("cf-ipcountry") ??
              null,
            sessionHash,
          },
        })
        .catch((err) => console.error("[resume/download] track error:", err));
    }

    const safeFileName = (profile.resumeFileName ?? "Nicholas-Resume.pdf").replace(
      /[^a-zA-Z0-9._-]/g,
      "_",
    );

    const upstream = await fetch(profile.resumeUrl, { cache: "no-store" });
    if (!upstream.ok || !upstream.body) {
      return NextResponse.redirect(profile.resumeUrl, { status: 302 });
    }

    return new NextResponse(upstream.body, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${safeFileName}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[api/resume/download] error:", error);
    return NextResponse.json(
      { ok: false, error: "Failed to serve resume PDF." },
      { status: 500 },
    );
  }
}

