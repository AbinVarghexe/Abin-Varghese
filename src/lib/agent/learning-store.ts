import "server-only";
import { createAdminClient } from "@/utils/supabase/admin";
import { groupQuestions, redactQuestion, summarizeTurns, type AgentStats, type QuestionGroup } from "./learning";

/**
 * Storage for the learning loop (tables in supabase/agent-learning.sql).
 * The chat must work without it, so visitor-facing calls never throw.
 */

export interface AgentFact {
  id: string;
  question: string;
  answer: string;
}

export interface TurnRecord {
  id: string;
  /** "answered", "unknown", "error" or the reason the guard stopped it. */
  outcome: string;
  provider: string | null;
  model: string | null;
  latencyMs: number;
  tools: string[];
  question: string | null;
}

export interface AgentOverview {
  stats: AgentStats;
  questions: QuestionGroup[];
  facts: AgentFact[];
}

const RETENTION_DAYS = 90;
const STATS_DAYS = 30;
const MAX_STAT_ROWS = 1_000;
const MAX_OPEN_QUESTIONS = 200;
const MAX_FACTS = 200;
/** PostgREST and Postgres codes for "this table does not exist". */
const MISSING_TABLE_CODES = new Set(["PGRST205", "42P01"]);

let isAvailable = true;
let hasPurged = false;

interface StoreError {
  code?: string;
  message: string;
}

export class LearningNotSetUpError extends Error {}

function hasServiceKey(): boolean {
  return Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.NEXT_PUBLIC_SUPABASE_URL);
}

const daysAgo = (days: number): string => new Date(Date.now() - days * 86_400_000).toISOString();

function noteStoreError(action: string, error: StoreError): void {
  if (error.code && MISSING_TABLE_CODES.has(error.code)) {
    if (isAvailable) console.warn("[agent] learning tables are missing. Run supabase/agent-learning.sql to turn on the review page.");
    isAvailable = false;
    return;
  }
  console.error(`[agent] ${action} failed:`, error.message);
}

/** False once the tables or key are known to be missing, so the chat hides its rating buttons. */
export function isTurnLogAvailable(): boolean {
  return isAvailable && hasServiceKey();
}

async function purgeOldTurns(): Promise<void> {
  if (hasPurged) return;
  hasPurged = true;
  const { error } = await createAdminClient().from("agent_turns").delete().lt("created_at", daysAgo(RETENTION_DAYS));
  if (error) noteStoreError("purging old turns", error);
}

export async function recordTurn(turn: TurnRecord): Promise<void> {
  if (!isTurnLogAvailable()) return;
  try {
    const { error } = await createAdminClient().from("agent_turns").insert({
      id: turn.id,
      outcome: turn.outcome,
      provider: turn.provider,
      model: turn.model,
      latency_ms: turn.latencyMs,
      tools: turn.tools,
      question: turn.question ? redactQuestion(turn.question) : null,
    });
    if (error) return noteStoreError("recording a turn", error);
    await purgeOldTurns();
  } catch (error) {
    console.error("[agent] recording a turn failed:", error instanceof Error ? error.message : error);
  }
}

/** Saves a visitor's rating once. A thumbs down also keeps the question, for review. */
export async function rateTurn(id: string, rating: 1 | -1, question: string): Promise<boolean> {
  if (!isTurnLogAvailable()) return false;
  const kept = rating === -1 && question ? { question: redactQuestion(question) } : {};
  const { data, error } = await createAdminClient()
    .from("agent_turns")
    .update({ rating, ...kept })
    .eq("id", id)
    .is("rating", null)
    .select("id");
  if (error) noteStoreError("saving a rating", error);
  return !error && data.length > 0;
}

/** The facts Abin has added. Empty when storage is off, so the site content still works alone. */
export async function loadFacts(): Promise<AgentFact[]> {
  if (!hasServiceKey()) return [];
  try {
    const { data, error } = await createAdminClient()
      .from("agent_facts")
      .select("id, question, answer")
      .order("created_at", { ascending: false })
      .limit(MAX_FACTS);
    if (error) noteStoreError("loading facts", error);
    return data ?? [];
  } catch (error) {
    console.error("[agent] loading facts failed:", error instanceof Error ? error.message : error);
    return [];
  }
}

/** Admin calls report problems instead of hiding them. */
function throwStoreError(error: StoreError | null): void {
  if (!error) return;
  if (error.code && MISSING_TABLE_CODES.has(error.code)) throw new LearningNotSetUpError(error.message);
  throw new Error(error.message);
}

export async function loadOverview(): Promise<AgentOverview> {
  if (!hasServiceKey()) throw new LearningNotSetUpError("SUPABASE_SERVICE_ROLE_KEY is not set");
  const db = createAdminClient();
  const [turns, open, facts] = await Promise.all([
    db.from("agent_turns").select("outcome, provider, latency_ms, rating").gte("created_at", daysAgo(STATS_DAYS)).order("created_at", { ascending: false }).limit(MAX_STAT_ROWS),
    db.from("agent_turns").select("id, question, outcome, created_at").eq("reviewed", false).not("question", "is", null).order("created_at", { ascending: false }).limit(MAX_OPEN_QUESTIONS),
    db.from("agent_facts").select("id, question, answer").order("created_at", { ascending: false }).limit(MAX_FACTS),
  ]);
  throwStoreError(turns.error ?? open.error ?? facts.error);
  // The tables may have been created after this server started.
  isAvailable = true;
  return {
    stats: summarizeTurns(turns.data ?? []),
    questions: groupQuestions(
      (open.data ?? []).map((row) => ({ id: row.id, question: row.question, reason: row.outcome === "unknown" ? ("unknown" as const) : ("thumbs_down" as const), created_at: row.created_at }))
    ),
    facts: facts.data ?? [],
  };
}

export async function markReviewed(turnIds: readonly string[]): Promise<void> {
  if (turnIds.length === 0) return;
  const { error } = await createAdminClient().from("agent_turns").update({ reviewed: true }).in("id", [...turnIds]);
  throwStoreError(error);
}

export async function addFact(question: string, answer: string): Promise<void> {
  const { error } = await createAdminClient().from("agent_facts").insert({ question, answer });
  throwStoreError(error);
}

export async function deleteFact(id: string): Promise<void> {
  const { error } = await createAdminClient().from("agent_facts").delete().eq("id", id);
  throwStoreError(error);
}
