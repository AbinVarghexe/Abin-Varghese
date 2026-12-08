/**
 * Per-visitor sliding-window rate limit, kept in memory.
 *
 * Best effort: each server instance keeps its own window, which is enough to
 * stop a single tab or script hammering the model. Pure apart from the clock.
 */

export interface RateLimitRule {
  windowMs: number;
  max: number;
}

export const AGENT_RATE_LIMITS: readonly RateLimitRule[] = [
  { windowMs: 60_000, max: 10 },
  { windowMs: 60 * 60_000, max: 60 },
];

const MAX_TRACKED_KEYS = 5_000;
const PRUNE_INTERVAL_MS = 10_000;

export interface RateLimiter {
  /** Records a hit and returns whether it is allowed. */
  hit: (key: string, now?: number) => boolean;
}

export function createRateLimiter(rules: readonly RateLimitRule[] = AGENT_RATE_LIMITS): RateLimiter {
  const longestWindow = Math.max(...rules.map((rule) => rule.windowMs));
  let hits = new Map<string, number[]>();
  let lastPrune = 0;

  return {
    hit(key: string, now = Date.now()): boolean {
      const recent = (hits.get(key) ?? []).filter((t) => now - t < longestWindow);
      const blocked = rules.some((rule) => recent.filter((t) => now - t < rule.windowMs).length >= rule.max);
      if (!blocked) recent.push(now);

      if (hits.size >= MAX_TRACKED_KEYS && !hits.has(key) && now - lastPrune > PRUNE_INTERVAL_MS) {
        // Drop idle visitors instead of growing without bound (at most once per interval).
        lastPrune = now;
        hits = new Map([...hits].filter(([, times]) => times.some((t) => now - t < longestWindow)));
      }
      hits.set(key, recent);
      return !blocked;
    },
  };
}

/** Client key from proxy headers; falls back to a shared bucket. */
export function clientKey(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || headers.get("x-real-ip")?.trim() || "anonymous";
}
