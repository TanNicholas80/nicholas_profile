import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  mockTransaction,
  mockCreateMessage,
  mockCreateEvent,
  mockCheckRateLimit,
  mockSendEmail,
  mockRevalidatePath,
} = vi.hoisted(() => ({
  mockTransaction: vi.fn(),
  mockCreateMessage: vi.fn(),
  mockCreateEvent: vi.fn(),
  mockCheckRateLimit: vi.fn(),
  mockSendEmail: vi.fn(),
  mockRevalidatePath: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: mockRevalidatePath }));
vi.mock("next/headers", () => ({
  headers: vi.fn(async () => new Headers({ "user-agent": "Mozilla/5.0 Chrome/140" })),
}));
vi.mock("@/env", () => ({
  env: {
    ANALYTICS_SALT: "test-analytics-salt-123456",
    RESEND_FROM_EMAIL: "Nicholas <onboarding@resend.dev>",
    CONTACT_RECEIVER_EMAIL: "nicholas@example.com",
    ADMIN_EMAIL: "nicholas@example.com",
  },
}));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    $transaction: mockTransaction,
    contactMessage: { create: mockCreateMessage },
    analyticsEvent: { create: mockCreateEvent },
  },
}));
vi.mock("@/lib/rate-limit", () => ({
  checkRateLimit: mockCheckRateLimit,
}));
vi.mock("@/lib/resend", () => ({
  getResendClient: () => ({
    emails: { send: mockSendEmail },
  }),
}));

import { submitContactAction } from "@/server/actions/contact";

describe("submitContactAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCheckRateLimit.mockResolvedValue({ success: true, remaining: 4, reset: 0 });
    mockTransaction.mockResolvedValue([]);
    mockSendEmail.mockResolvedValue({ data: { id: "email-1" }, error: null });
  });

  it("persists valid message, logs CONTACT_SUBMIT event, and triggers notification + auto-reply", async () => {
    const res = await submitContactAction({
      name: "Alex Mercer",
      email: "alex@studio.com",
      subject: "Senior Engineer Opportunity",
      message: "We are hiring a lead full-stack engineer and loved your work.",
      website: "",
    });

    expect(res.ok).toBe(true);
    expect(mockTransaction).toHaveBeenCalledTimes(1);
    expect(mockSendEmail).toHaveBeenCalledTimes(2);
    expect(mockRevalidatePath).toHaveBeenCalledWith("/admin/messages");
  });

  it("silently discards bot submissions that fill the honeypot field", async () => {
    const res = await submitContactAction({
      name: "Spam Bot",
      email: "bot@spam.test",
      subject: "Buy links now",
      message: "Spam payload targeting the contact form endpoint.",
      website: "https://spam.example.com",
    });

    expect(res.ok).toBe(true);
    expect(mockTransaction).not.toHaveBeenCalled();
    expect(mockSendEmail).not.toHaveBeenCalled();
  });

  it("returns RATE_LIMITED when exceeding hourly quota", async () => {
    mockCheckRateLimit.mockResolvedValueOnce({
      success: false,
      remaining: 0,
      reset: Date.now() + 60_000,
    });

    const res = await submitContactAction({
      name: "Alex Mercer",
      email: "alex@studio.com",
      subject: "Follow up",
      message: "Checking back on my previous inquiry from five minutes ago.",
      website: "",
    });

    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.code).toBe("RATE_LIMITED");
    }
    expect(mockTransaction).not.toHaveBeenCalled();
  });
});

