import { createHmac, randomBytes } from "node:crypto";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

/** Chat rate limit (CHATBOT §3, D-008): 6/min and CHAT_DAILY_LIMIT/day per visitor. */
const PER_MINUTE = 6;
const MINUTE = 60_000;
const DAY = 86_400_000;

export type LimitResult = { ok: true } | { ok: false; retryAfterSeconds: number };
type Limiter = (key: string) => Promise<LimitResult>;

const seconds = (ms: number) => Math.max(1, Math.ceil(ms / 1000));

export function dailyLimit(raw = process.env.CHAT_DAILY_LIMIT): number {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : 40;
}

/** Per-instance sliding windows: dev, missing Upstash config, or Upstash down. */
export function memoryLimiter(perDay: number, now: () => number = Date.now): Limiter {
  const hits = new Map<string, number[]>();
  return async (key) => {
    const t = now();
    // Keep the map from growing for ever on a long-lived instance.
    if (hits.size > 5000) for (const [k, v] of hits) if ((v.at(-1) ?? 0) <= t - DAY) hits.delete(k);
    const day = (hits.get(key) ?? []).filter((h) => h > t - DAY);
    hits.set(key, day);
    const minute = day.filter((h) => h > t - MINUTE);
    if (minute.length >= PER_MINUTE) return { ok: false, retryAfterSeconds: seconds(minute[0] + MINUTE - t) };
    if (day.length >= perDay) return { ok: false, retryAfterSeconds: seconds(day[0] + DAY - t) };
    day.push(t);
    return { ok: true };
  };
}

function upstashLimiter(url: string, token: string, perDay: number): Limiter {
  const redis = new Redis({ url, token });
  const minute = new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(PER_MINUTE, "1 m"), prefix: "nirmaan:m" });
  const day = new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(perDay, "1 d"), prefix: "nirmaan:d" });
  return async (key) => {
    // Minute first: a burst that is refused must not eat into the daily allowance.
    for (const limiter of [minute, day]) {
      const r = await limiter.limit(key);
      if (!r.success) return { ok: false, retryAfterSeconds: seconds(r.reset - Date.now()) };
    }
    return { ok: true };
  };
}

const perDay = dailyLimit();
const fallback = memoryLimiter(perDay);
const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token, RATE_LIMIT_SALT } = process.env;
const shared = url && token && RATE_LIMIT_SALT ? upstashLimiter(url, token, perDay) : null;
const salt = RATE_LIMIT_SALT || randomBytes(16).toString("hex");
let warned = false;

/** Only a salted hash of the IP is ever used or stored (CONSTRAINTS: no PII). */
export function visitorKey(headers: Headers): string {
  const ip = headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  return createHmac("sha256", salt).update(ip).digest("hex").slice(0, 32);
}

export async function limitVisitor(headers: Headers): Promise<LimitResult> {
  const key = visitorKey(headers);
  if (!shared) {
    if (!warned && process.env.NODE_ENV === "production") {
      warned = true;
      console.warn("[chat] Upstash or RATE_LIMIT_SALT not set: rate limits are per server instance only.");
    }
    return fallback(key);
  }
  try {
    return await shared(key);
  } catch {
    console.error("[chat] Upstash unreachable, using the per-instance limiter.");
    return fallback(key);
  }
}
