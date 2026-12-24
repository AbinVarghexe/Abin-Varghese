/**
 * Provider failover: tries each AI provider in order and hands over to the next
 * when one is busy, slow, out of quota or broken. A provider that just failed is
 * rested for a while, so visitors don't wait for it again. Pure apart from the clock.
 */

export interface FailoverCandidate<T> {
  name: string;
  run: (timeoutMs: number) => Promise<T>;
}

export interface FailoverResult<T> {
  name: string;
  value: T;
}

export interface FailoverOptions<T> {
  attemptTimeoutMs: number;
  /** Epoch ms after which no new provider is tried. */
  deadline: number;
  /** An unusable value (an empty reply, say) moves on to the next provider. */
  isUsable?: (value: T) => boolean;
}

export interface Failover {
  run: <T>(candidates: readonly FailoverCandidate<T>[], options: FailoverOptions<T>) => Promise<FailoverResult<T>>;
  /** Reports a failure seen outside `run`. */
  noteFailure: (name: string, error: unknown) => void;
}

/** Busy, slow or a server fault: likely to pass soon. */
export const SHORT_REST_MS = 60_000;
/** Rejected key, used-up quota or a retired model: won't fix itself in a minute. */
export const LONG_REST_MS = 10 * 60_000;
/** Too little time left for a provider to answer. */
const MIN_ATTEMPT_MS = 500;

const LASTING_STATUSES = new Set([401, 402, 403, 404, 410]);
/** The request itself was refused, which says nothing about the provider's health. */
const REQUEST_FAULT_STATUSES = new Set([400, 413, 422]);

function statusOf(error: unknown): number | null {
  if (typeof error !== "object" || error === null || !("status" in error)) return null;
  return typeof error.status === "number" ? error.status : null;
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** How long to rest a provider after this error. */
export function restMsFor(error: unknown): number {
  const status = statusOf(error);
  const message = messageOf(error);
  if (status !== null && LASTING_STATUSES.has(status)) return LONG_REST_MS;
  if (status === 429 && /daily|quota|billing/i.test(message)) return LONG_REST_MS;
  // NVIDIA reports a function that is down as a 400.
  if (status !== null && REQUEST_FAULT_STATUSES.has(status) && !/degraded/i.test(message)) return 0;
  return SHORT_REST_MS;
}

function* concat<T>(first: readonly T[], second: readonly T[]): Generator<T> {
  yield* first;
  yield* second;
}

export function createFailover(label: string, now: () => number = Date.now): Failover {
  let restingUntil: ReadonlyMap<string, number> = new Map();
  const isResting = (name: string): boolean => (restingUntil.get(name) ?? 0) > now();

  function noteFailure(name: string, error: unknown): void {
    const rest = restMsFor(error);
    if (rest > 0) restingUntil = new Map([...restingUntil, [name, now() + rest]]);
    console.warn(`[agent] ${label}: ${name} failed${rest > 0 ? `, resting it for ${rest / 1000}s` : ""}: ${messageOf(error)}`);
  }

  async function run<T>(candidates: readonly FailoverCandidate<T>[], options: FailoverOptions<T>): Promise<FailoverResult<T>> {
    // Resting providers go last rather than being dropped: they may be all that is left.
    const ordered = [...candidates.filter((c) => !isResting(c.name)), ...candidates.filter((c) => isResting(c.name))];
    const retries: FailoverCandidate<T>[] = [];
    let lastError: unknown = new Error(`No AI provider is configured for ${label}`);

    // Reading `retries` while it fills gives a busy or slow provider one more try, if there is time.
    for (const candidate of concat(ordered, retries)) {
      const remaining = options.deadline - now();
      if (remaining < MIN_ATTEMPT_MS) break;
      try {
        const value = await candidate.run(Math.min(options.attemptTimeoutMs, remaining));
        if (!options.isUsable || options.isUsable(value)) return { name: candidate.name, value };
        lastError = new Error(`${candidate.name} returned nothing usable`);
      } catch (error) {
        lastError = error;
        noteFailure(candidate.name, error);
        if (restMsFor(error) === SHORT_REST_MS && !retries.includes(candidate)) retries.push(candidate);
      }
    }
    throw lastError;
  }

  return { run, noteFailure };
}
