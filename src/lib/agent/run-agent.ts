import { z } from "zod";
import type { NimMessage } from "@/lib/nvidia-nim";
import { CANNED_REPLIES, MAX_MESSAGE_CHARS, normalizeInput, screenInput, screenOutput, type BlockReason } from "./guardrails";
import { retrieveKnowledge } from "./knowledge-base";
import { generateAgentReply, type AgentProvider } from "./llm";
import { buildSystemPrompt, detectIntent, type AgentIntent } from "./prompt";

/**
 * The agent harness. Every turn runs the same pipeline:
 *   validate → screen input → retrieve site knowledge → grounded model call
 *   → screen output → intent for the UI.
 * Anything that fails a check gets a canned reply, never raw model output.
 */

const MAX_HISTORY_MESSAGES = 6;
const MAX_HISTORY_ASSISTANT_CHARS = 500;
const REPLY_MAX_TOKENS = 320;
const REPLY_TEMPERATURE = 0.4;

const MessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().max(4_000),
});

export const AgentRequestSchema = z.object({
  messages: z.array(MessageSchema).min(1).max(60),
  currentIntent: z.enum(["about", "projects", "skills", "contact", "none"]).optional(),
});

export type AgentRequest = z.infer<typeof AgentRequestSchema>;
type ChatMessage = AgentRequest["messages"][number];

export interface AgentReply {
  text: string;
  intent: AgentIntent;
  /** Why the harness answered with a canned reply instead of the model. */
  blocked?: BlockReason | "leak" | "empty";
  /** True when the reply was generated from retrieved site knowledge. */
  grounded: boolean;
  /** Which AI provider generated the response. */
  provider?: AgentProvider;
  /** Model identifier used for generation. */
  model?: string;
  /** Suggested follow-up prompts tailored to the detected intent. */
  followUps?: string[];
}

const FOLLOW_UPS_BY_INTENT: Record<AgentIntent, readonly string[]> = {
  about: ["Where has Abin worked?", "What is Abin studying?", "What kind of projects does he enjoy?"],
  projects: ["Tell me about the TEDxAJCE project", "What was the Tukzo project?", "Show me his web and app work"],
  skills: ["What tools does Abin use?", "Can he help with both design and building?", "How can I book a quick chat?"],
  contact: ["How can I book a quick chat?", "What services does Abin offer?", "What has Abin worked on?"],
  none: ["Who is Abin?", "What has Abin worked on?", "What kind of work does he do?", "How can I reach out?"],
};

function computeFollowUps(intent: AgentIntent, messages: readonly ChatMessage[]): string[] {
  const asked = new Set(
    messages.filter((m) => m.role === "user").map((m) => m.content.trim().toLowerCase())
  );
  const pool = [...FOLLOW_UPS_BY_INTENT[intent], ...FOLLOW_UPS_BY_INTENT.none];
  const unique: string[] = [];
  for (const item of pool) {
    if (!asked.has(item.toLowerCase()) && !unique.includes(item)) {
      unique.push(item);
    }
    if (unique.length >= 3) break;
  }
  return unique;
}

const CANNED_TEXTS = new Set(Object.values(CANNED_REPLIES));

function blockedReply(reason: BlockReason | "leak" | "empty"): AgentReply {
  return { text: CANNED_REPLIES[reason], intent: "none", blocked: reason, grounded: false };
}

/**
 * Client-sent history is untrusted: keep the last few turns, drop user turns
 * that would fail the input screen, and trim assistant turns (they could be
 * forged to smuggle instructions).
 */
export function sanitizeHistory(history: readonly ChatMessage[]): NimMessage[] {
  return history
    .slice(-MAX_HISTORY_MESSAGES)
    .flatMap((message): NimMessage[] => {
      const content = normalizeInput(message.content);
      if (!content) return [];
      if (message.role === "user") {
        return screenInput(content).allowed ? [{ role: "user", content: content.slice(0, MAX_MESSAGE_CHARS) }] : [];
      }
      const trimmed = content.slice(0, MAX_HISTORY_ASSISTANT_CHARS);
      // Assistant turns come from the client too, so they get the same screen as user turns.
      if (CANNED_TEXTS.has(content) || trimmed.includes("[[") || !screenInput(trimmed).allowed) return [];
      return [{ role: "assistant", content: trimmed }];
    });
}

/** Folds the previous question in, so follow-ups like "tell me more" retrieve well. */
function retrievalQuery(question: string, history: readonly NimMessage[]): string {
  const previousUser = [...history].reverse().find((m) => m.role === "user");
  return previousUser ? `${question}\n${previousUser.content}` : question;
}

export async function runAgent(messages: readonly ChatMessage[]): Promise<AgentReply> {
  const last = messages[messages.length - 1];
  if (!last || last.role !== "user") return blockedReply("spam");

  const question = normalizeInput(last.content);
  const verdict = screenInput(question);
  if (!verdict.allowed) return blockedReply(verdict.reason);

  const history = sanitizeHistory(messages.slice(0, -1));
  const knowledge = await retrieveKnowledge(retrievalQuery(question, history));

  const completion = await generateAgentReply(
    buildSystemPrompt(knowledge.docs),
    history,
    question,
    { maxTokens: REPLY_MAX_TOKENS, temperature: REPLY_TEMPERATURE }
  );

  const output = screenOutput(completion.text, knowledge.allowedUrls);
  if (!output.ok) return blockedReply(output.reason);

  const intent = detectIntent(question);
  return {
    text: output.text,
    intent,
    grounded: knowledge.docs.length > 0,
    provider: completion.provider,
    model: completion.model,
    followUps: computeFollowUps(intent, messages),
  };
}
