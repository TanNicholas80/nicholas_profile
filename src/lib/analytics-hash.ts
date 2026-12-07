import { createHash } from "node:crypto";

const BOT_UA_PATTERN =
  /bot|crawler|spider|slurp|bingpreview|facebookexternalhit|linkedinbot|whatsapp|telegrambot|discordbot|headlesschrome|lighthouse|pingdom|uptime|curl|wget|python-requests|go-http-client|axios|postmanruntime/i;

export type DeviceType = "desktop" | "mobile" | "tablet";

/**
 * Computes a privacy-preserving daily rotating session hash.
 * Raw IP addresses are never stored in the database.
 */
export function computeSessionHash(
  ip: string,
  userAgent: string,
  salt: string,
  date: Date = new Date(),
): string {
  const dayKey = date.toISOString().slice(0, 10); // YYYY-MM-DD (UTC)
  return createHash("sha256")
    .update(`${ip}|${userAgent}|${dayKey}|${salt}`)
    .digest("hex");
}

export function isBotUserAgent(userAgent: string | null | undefined): boolean {
  if (!userAgent || userAgent.trim().length < 6) return true;
  return BOT_UA_PATTERN.test(userAgent);
}

export function detectDeviceType(userAgent: string | null | undefined): DeviceType {
  if (!userAgent) return "desktop";
  const ua = userAgent.toLowerCase();
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(ua)) {
    return "tablet";
  }
  if (/mobi|iphone|ipod|android.*mobile|blackberry|windows phone/i.test(ua)) {
    return "mobile";
  }
  return "desktop";
}

export function extractClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return headers.get("x-real-ip")?.trim() || "127.0.0.1";
}
