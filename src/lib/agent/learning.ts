/**
 * Pure helpers for the learning loop: visitors' unanswered questions are cleaned,
 * grouped and shown to Abin, who writes the answer. Visitors never add facts.
 */

export type QuestionReason = "unknown" | "thumbs_down";

export interface OpenQuestion {
  id: string;
  question: string;
  reason: QuestionReason;
  created_at: string;
}

export interface QuestionGroup {
  /** Every row that asks the same thing. */
  ids: string[];
  question: string;
  count: number;
  reasons: QuestionReason[];
  lastAsked: string;
}

const MAX_STORED_CHARS = 300;
const EMAIL = /[\w.%+-]+@[\w-]+(?:\.[\w-]+)+/g;
const PHONE = /\+?\d[\d\s().-]{7,}\d/g;
const LINK = /https?:\/\/\S+/gi;

/** Removes contact details before a question is stored. */
export function redactQuestion(question: string): string {
  return question.replace(LINK, "[link]").replace(EMAIL, "[email]").replace(PHONE, "[number]").slice(0, MAX_STORED_CHARS).trim();
}

function groupKey(question: string): string {
  return question.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

export interface TurnStat {
  outcome: string;
  provider: string | null;
  latency_ms: number | null;
  rating: number | null;
}

export interface AgentStats {
  total: number;
  answered: number;
  unknown: number;
  errors: number;
  liked: number;
  disliked: number;
  medianSeconds: number | null;
  byProvider: Array<{ name: string; count: number }>;
}

/** The health numbers on the admin page. */
export function summarizeTurns(turns: readonly TurnStat[]): AgentStats {
  const countOutcome = (outcome: string): number => turns.filter((t) => t.outcome === outcome).length;
  const times = turns.flatMap((t) => (t.provider && t.latency_ms !== null ? [t.latency_ms] : [])).sort((a, b) => a - b);
  const providers = turns.reduce<Record<string, number>>((all, t) => (t.provider ? { ...all, [t.provider]: (all[t.provider] ?? 0) + 1 } : all), {});
  return {
    total: turns.length,
    answered: countOutcome("answered"),
    unknown: countOutcome("unknown"),
    errors: countOutcome("error"),
    liked: turns.filter((t) => t.rating === 1).length,
    disliked: turns.filter((t) => t.rating === -1).length,
    medianSeconds: times.length > 0 ? Math.round(times[Math.floor(times.length / 2)] / 100) / 10 : null,
    byProvider: Object.entries(providers).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
  };
}

/** Groups repeats, most asked first. Rows must arrive newest first. */
export function groupQuestions(rows: readonly OpenQuestion[]): QuestionGroup[] {
  const groups = new Map<string, QuestionGroup>();
  for (const row of rows) {
    const key = groupKey(row.question);
    const found = groups.get(key);
    groups.set(
      key,
      found
        ? { ...found, ids: [...found.ids, row.id], count: found.count + 1, reasons: [...new Set([...found.reasons, row.reason])] }
        : { ids: [row.id], question: row.question, count: 1, reasons: [row.reason], lastAsked: row.created_at }
    );
  }
  return [...groups.values()].sort((a, b) => b.count - a.count);
}
