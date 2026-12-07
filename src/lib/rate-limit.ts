import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { env } from "@/env";

interface MemoryEntry {
  count: number;
  resetAt: number;
}

const memoryStore = new Map<string, MemoryEntry>();

function checkMemoryRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): { success: boolean; remaining: number; reset: number } {
  const now = Date.now();
  const existing = memoryStore.get(key);

  if (!existing || existing.resetAt <= now) {
    const resetAt = now + windowMs;
    memoryStore.set(key, { count: 1, resetAt });
    return { success: true, remaining: limit - 1, reset: resetAt };
  }

  if (existing.count >= limit) {
    return { success: false, remaining: 0, reset: existing.resetAt };
  }

  existing.count += 1;
  return {
    success: true,
    remaining: Math.max(0, limit - existing.count),
    reset: existing.resetAt,
  };
}

const upstashLimiters = new Map<string, Ratelimit>();

function getUpstashLimiter(prefix: string, limit: number, windowSec: number): Ratelimit | null {
  if (!env.UPSTASH_REDIS_REST_URL || !env.UPSTASH_REDIS_REST_TOKEN) {
    return null;
  }
  const cacheKey = `${prefix}:${limit}:${windowSec}`;
  const existing = upstashLimiters.get(cacheKey);
  if (existing) return existing;

  const redis = new Redis({
    url: env.UPSTASH_REDIS_REST_URL,
    token: env.UPSTASH_REDIS_REST_TOKEN,
  });

  const limiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(limit, `${windowSec} s`),
    prefix: `nicholas_rl:${prefix}`,
  });

  upstashLimiters.set(cacheKey, limiter);
  return limiter;
}

export async function checkRateLimit(params: {
  prefix: string;
  identifier: string;
  limit: number;
  windowSec: number;
}): Promise<{ success: boolean; remaining: number; reset: number }> {
  const { prefix, identifier, limit, windowSec } = params;
  const upstash = getUpstashLimiter(prefix, limit, windowSec);

  if (upstash) {
    const res = await upstash.limit(identifier);
    return { success: res.success, remaining: res.remaining, reset: res.reset };
  }

  return checkMemoryRateLimit(`${prefix}:${identifier}`, limit, windowSec * 1000);
}
