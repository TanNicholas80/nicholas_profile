"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { AnalyticsEventType } from "@prisma/client";
import { env } from "@/env";
import { prisma } from "@/lib/prisma";
import { getResendClient } from "@/lib/resend";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  computeSessionHash,
  detectDeviceType,
  extractClientIp,
} from "@/lib/analytics-hash";
import {
  actionFail,
  actionOk,
  actionValidationFail,
  type ActionResult,
} from "@/types/actions";
import {
  contactFormSchema,
  type ContactFormInput,
} from "@/server/validators/content";
import { ContactNotificationEmail } from "@/emails/contact-notification";
import { ContactAutoReplyEmail } from "@/emails/contact-auto-reply";

export async function submitContactAction(
  input: ContactFormInput,
): Promise<ActionResult<{ submitted: boolean }>> {
  try {
    const parsed = contactFormSchema.safeParse(input);
    if (!parsed.success) {
      return actionValidationFail(parsed.error);
    }

    const { name, email, subject, message, website } = parsed.data;

    // Anti-bot honeypot: silently succeed without persisting or emailing
    if (website && website.trim().length > 0) {
      return actionOk({ submitted: true }, "Thank you — your message has been sent.");
    }

    const reqHeaders = await headers();
    const userAgent = reqHeaders.get("user-agent") ?? "";
    const ip = extractClientIp(reqHeaders);
    const sessionHash = computeSessionHash(ip, userAgent, env.ANALYTICS_SALT);

    const rate = await checkRateLimit({
      prefix: "contact_submit",
      identifier: sessionHash,
      limit: 5,
      windowSec: 3600,
    });

    if (!rate.success) {
      return actionFail(
        "You have reached the hourly message limit. Please try again later or email directly.",
        "RATE_LIMITED",
      );
    }

    const country =
      reqHeaders.get("x-vercel-ip-country") ??
      reqHeaders.get("cf-ipcountry") ??
      null;

    await prisma.$transaction([
      prisma.contactMessage.create({
        data: {
          name,
          email,
          subject,
          message,
          ipHash: sessionHash,
          userAgent: userAgent.slice(0, 300) || null,
        },
      }),
      prisma.analyticsEvent.create({
        data: {
          eventType: AnalyticsEventType.CONTACT_SUBMIT,
          path: "/#contact",
          targetLabel: subject.slice(0, 120),
          deviceType: detectDeviceType(userAgent),
          country,
          sessionHash,
        },
      }),
    ]);

    const resend = getResendClient();
    const receiverEmail = env.CONTACT_RECEIVER_EMAIL ?? env.ADMIN_EMAIL;

    if (resend && receiverEmail) {
      await Promise.allSettled([
        resend.emails.send({
          from: env.RESEND_FROM_EMAIL,
          to: receiverEmail,
          replyTo: email,
          subject: `[Portfolio Inquiry] ${subject}`,
          react: ContactNotificationEmail({ name, email, subject, message }),
        }),
        resend.emails.send({
          from: env.RESEND_FROM_EMAIL,
          to: email,
          subject: `Message received: ${subject}`,
          react: ContactAutoReplyEmail({
            senderName: name,
            subject,
            ownerName: "Nicholas",
          }),
        }),
      ]);
    }

    revalidatePath("/admin");
    revalidatePath("/admin/messages");

    return actionOk(
      { submitted: true },
      "Thank you for reaching out. I will get back to you within 24 hours.",
    );
  } catch (error) {
    console.error("[submitContactAction] error:", error);
    return actionFail(
      "Unable to send your message right now. Please try emailing directly.",
      "INTERNAL_ERROR",
    );
  }
}

