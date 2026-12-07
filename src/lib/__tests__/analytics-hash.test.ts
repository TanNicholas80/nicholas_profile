import { describe, expect, it } from "vitest";
import {
  computeSessionHash,
  detectDeviceType,
  isBotUserAgent,
} from "@/lib/analytics-hash";

describe("analytics-hash", () => {
  it("produces deterministic daily hashes that rotate across days and hide raw IP", () => {
    const day1 = new Date("2026-11-24T10:00:00Z");
    const day2 = new Date("2026-11-25T10:00:00Z");

    const hashA = computeSessionHash("203.0.113.42", "Mozilla/5.0", "secret-salt", day1);
    const hashB = computeSessionHash("203.0.113.42", "Mozilla/5.0", "secret-salt", day1);
    const hashNextDay = computeSessionHash("203.0.113.42", "Mozilla/5.0", "secret-salt", day2);

    expect(hashA).toBe(hashB);
    expect(hashA).not.toBe(hashNextDay);
    expect(hashA).not.toContain("203.0.113.42");
    expect(hashA).toHaveLength(64);
  });

  it("filters known crawler user agents", () => {
    expect(isBotUserAgent("Googlebot/2.1 (+http://www.google.com/bot.html)")).toBe(true);
    expect(isBotUserAgent("curl/8.4.0")).toBe(true);
    expect(isBotUserAgent("")).toBe(true);
    expect(
      isBotUserAgent(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140.0.0.0 Safari/537.36",
      ),
    ).toBe(false);
  });

  it("classifies device types accurately", () => {
    expect(detectDeviceType("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile")).toBe("mobile");
    expect(detectDeviceType("Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X)")).toBe("tablet");
    expect(detectDeviceType("Mozilla/5.0 (Windows NT 10.0; Win64; x64)")).toBe("desktop");
  });
});
