import { z } from "zod";
import { describeCard, linksCard, topicCard, type AnswerCard, type CardSource, type LinkSite } from "./answer-cards";
import { CANNED_REPLIES, MAX_MESSAGE_CHARS, normalizeInput, screenInput, screenOutput, type BlockReason } from "./guardrails";
import { retrieveKnowledge } from "./knowledge-base";
import { generateAgentReply, type AgentCompletionResult } from "./llm";
import type { ChatMessage as ModelMessage } from "./openai-compatible";
import { buildSystemPrompt, detectIntent, type AgentIntent } from "./prompt";
import type { AgentProvider } from "./providers";
import { availableTools, contactAnswer, describeActions, relatedProjects, runTools, type AgentAction, type ToolContext } from "./tools";

/**
 * The agent harness. Every turn runs the same pipeline:
 *   validate → screen input → retrieve site knowledge → grounded model call
 *   (which may ask for a tool) → screen output → cards and intent for the UI.
 * Anything that fails a check gets a canned reply, never raw model output.
 */

const MAX_HISTORY_MESSAGES = 6;
const MAX_HISTORY_ASSISTANT_CHARS = 500;
const REPLY_MAX_TOKENS = 320;
const REPLY_TEMPERATURE = 0.4;
/** For all model calls of one turn; the chat window gives up at 40 seconds. */
const TURN_BUDGET_MS = 24_000;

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
  /** Cards to show under the reply: a project, the calendar or a message form. */
  actions?: AgentAction[];
  /** Visual answers filled from site content: profile links, skills, experience and so on. */
  cards?: AnswerCard[];
  /** True when the site has no answer to a fair question about Abin. */
  missingFact?: boolean;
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
export function sanitizeHistory(history: readonly ChatMessage[]): ModelMessage[] {
  return history
    .slice(-MAX_HISTORY_MESSAGES)
    .flatMap((message): ModelMessage[] => {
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
function retrievalQuery(question: string, history: readonly ModelMessage[]): string {
  const previousUser = [...history].reverse().find((m) => m.role === "user");
  return previousUser ? `${question}\n${previousUser.content}` : question;
}

interface GroundedAnswer {
  completion: AgentCompletionResult;
  actions: AgentAction[];
}

/** Asks the model, runs any tools it wants, and gets the words to go with them. */
async function answer(question: string, history: readonly ModelMessage[], context: ToolContext, card: string): Promise<GroundedAnswer> {
  const options = { maxTokens: REPLY_MAX_TOKENS, temperature: REPLY_TEMPERATURE, deadline: Date.now() + TURN_BUDGET_MS };
  const decided = runTools([], context);
  // With project cards or an information card already chosen, a model-picked project would only compete with it.
  const offersProjects = decided.length === 0 && !card;
  const tools = availableTools(context).filter((tool) => offersProjects || tool.name !== "show_project");
  const first = await generateAgentReply(buildSystemPrompt(context.docs, { hasTools: tools.length > 0, shown: describeActions(decided), card }), history, question, { ...options, tools });
  const actions = runTools(first.toolCalls, context);
  const needsVisitor = actions.some((action) => action.type !== "show_project");
  if (first.text && !needsVisitor) return { completion: first, actions };

  // Ask again now that the cards are known: the model may have sent no words, or pointed
  // the visitor somewhere other than the form or button in front of them.
  const prompt = buildSystemPrompt(context.docs, { shown: describeActions(actions), card });
  try {
    return { completion: await generateAgentReply(prompt, history, question, options), actions };
  } catch (error) {
    if (!first.text) throw error;
    return { completion: first, actions };
  }
}

/** Hides a link that a button or form in the same reply already covers. */
function coveredSites(actions: readonly AgentAction[]): LinkSite[] {
  return actions.flatMap((action): LinkSite[] => {
    if (action.type === "book_call") return ["calendar"];
    return action.type === "draft_message" ? ["email"] : [];
  });
}

interface VisualInput {
  question: string;
  text: string;
  topic: AnswerCard | null;
  actions: readonly AgentAction[];
  source: CardSource;
  missingFact: boolean;
}

/** An answer that admits a gap keeps only its links, so no card seems to contradict it. */
function buildCards({ question, text, topic, actions, source, missingFact }: VisualInput): AnswerCard[] {
  const showsProject = actions.some((action) => action.type === "show_project");
  const links = linksCard(question, text, source, coveredSites(actions));
  return [missingFact || showsProject ? null : topic, links].filter((card) => card !== null);
}

export async function runAgent(messages: readonly ChatMessage[]): Promise<AgentReply> {
  const last = messages[messages.length - 1];
  if (!last || last.role !== "user") return blockedReply("spam");

  const question = normalizeInput(last.content);
  const verdict = screenInput(question);
  if (!verdict.allowed) return blockedReply(verdict.reason);

  const history = sanitizeHistory(messages.slice(0, -1));
  const knowledge = await retrieveKnowledge(retrievalQuery(question, history));

  const previousReply = history.findLast((m) => m.role === "assistant")?.content;
  const context: ToolContext = { question, previousReply, docs: knowledge.docs };
  const topic = topicCard(question, knowledge.cards);
  const { completion, actions } = await answer(question, history, context, describeCard(topic));

  const output = screenOutput(completion.text, knowledge.allowedUrls);
  const rescued = !output.ok && output.reason === "off_topic" ? contactAnswer(question) : null;
  if (!output.ok && !rescued) return blockedReply(output.reason);

  const intent = detectIntent(question);
  const text = rescued?.text ?? (output.ok ? output.text : "");
  const missingFact = output.ok && (output.missingFact ?? false);
  const chosen = rescued?.actions ?? actions;
  const shown = chosen.length > 0 || topic || missingFact ? chosen : relatedProjects(context);
  return {
    text,
    intent,
    grounded: knowledge.docs.length > 0,
    provider: completion.provider,
    model: completion.model,
    actions: shown,
    cards: buildCards({ question, text, topic, actions: shown, source: knowledge.cards, missingFact }),
    missingFact,
    followUps: computeFollowUps(intent, messages),
  };
}
