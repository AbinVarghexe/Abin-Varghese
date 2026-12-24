/**
 * What the agent can do besides talk. The model only asks for a tool; this module
 * decides whether it was offered, checks its arguments and turns it into a card in
 * the chat. No tool sends, books or saves anything: the visitor always clicks.
 * Pure and dependency-free for tests.
 */
import type { KnowledgeDoc } from "./knowledge-format";
import type { ToolCall, ToolDefinition } from "./openai-compatible";

export type AgentAction =
  | { type: "show_project"; title: string; summary: string; url: string; image?: string; tags?: readonly string[] }
  | { type: "book_call" }
  | { type: "draft_message"; message: string };

export interface ToolContext {
  question: string;
  /** The agent's previous message, so a "yes please" can be understood. */
  previousReply?: string;
  docs: readonly KnowledgeDoc[];
}

const MAX_ACTIONS = 3;
/** How many cards a request like "show me his recent projects" gets. */
export const RECENT_PROJECT_COUNT = 3;
const MAX_DRAFT_CHARS = 1_000;
const MAX_SUMMARY_CHARS = 160;
const MAX_CARD_TAGS = 3;
/** Long project texts are split into passages numbered "#1", "#2". */
const PROJECT_DOC_ID = /^(?:case|project)-([a-z0-9-]+)(?:#\d+)?$/i;

// Models tend to offer a call to anyone who says hi, so code decides when these tools exist.
const WANTS_CALL = /\b(book|schedule|call|meet|meeting|talk (to|with)|speak (to|with)|chat with (him|abin)|appointment|available|availability|hire|hiring|work with)\b/i;
const WANTS_MESSAGE = /\b(message|email|mail|contact|reach|hire|hiring|work with|get in touch|send|tell (him|abin)|collaborat\w*|freelance|quote)\b/i;
const AGREES = /^(yes|yeah|yep|sure|ok|okay|please|go ahead|sounds good|let'?s do)\b/i;

/** Hiring or contact words aimed at Abin ("hire him"), or with nobody else named ("How do I get in touch?"). */
const REACHES_ABIN =
  /\b(?:hire|hiring|contact|reach(?: out to)?|email|message|call|meet|recruit|work with|talk to|speak to|get in touch with|collaborate with)\s+(?:him|abin|you)\b|\b(?:his|abin['’]?s?|your)\s+(?:\w+\s+)?(?:email|contact|availability|rates?|calendar)\b|\b(?:is|are)\s+(?:he|abin|you)\s+(?:\w+\s+)?(?:available|open to|free for|looking for|taking on)\b|\b(?:get in touch|reach out)\s*[?.!]*$/i;

/** Asking to see projects in general, rather than one kind ("web projects") or one by name. */
const WANTS_PROJECTS =
  /\b(?:recent|latest|newest)\s+(?:projects?|works?|builds?)\b|\b(?:show|see|view|list)\b(?:\s+(?:me|us|all|some|of|his|your|abin['’]?s?|the))*\s+(?:projects|work|portfolio)\b|\bwhat (?:has|did) (?:he|abin|you) (?:work(?:ed)? on|buil[dt]|made?|make)\b|\b(?:kinds?|sorts?|types?) of projects\b/i;

interface ProjectOption {
  slug: string;
  doc: KnowledgeDoc;
}

function projectOptions(docs: readonly KnowledgeDoc[]): ProjectOption[] {
  return docs
    .flatMap((doc) => {
      const slug = PROJECT_DOC_ID.exec(doc.id)?.[1];
      return slug ? [{ slug, doc }] : [];
    })
    .filter((option, i, all) => all.findIndex((other) => other.slug === option.slug) === i);
}

const words = (text: string): string => ` ${text.toLowerCase().replace(/\b20\d\d\b/g, " ").replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `;

function namedOption(question: string, docs: readonly KnowledgeDoc[]): ProjectOption | undefined {
  const asked = words(question);
  return projectOptions(docs).find(({ doc }) => words(cardTitle(doc.title)).trim() && asked.includes(words(cardTitle(doc.title))));
}

/** The project a visitor names, so retrieval never misses it. */
export function findNamedProject(question: string, docs: readonly KnowledgeDoc[]): KnowledgeDoc | undefined {
  return namedOption(question, docs)?.doc;
}

/** The newest projects when a visitor asks to see some. `docs` must list projects newest first. */
export function findRecentProjects(question: string, docs: readonly KnowledgeDoc[]): KnowledgeDoc[] {
  if (!WANTS_PROJECTS.test(question)) return [];
  return projectOptions(docs.filter((doc) => doc.id.startsWith("project-"))).slice(0, RECENT_PROJECT_COUNT).map(({ doc }) => doc);
}

/** Cards that don't depend on the model asking for them: the named project, or the newest ones. */
function certainProjectCalls(context: ToolContext): ToolCall[] {
  const named = namedOption(context.question, context.docs);
  const shown = named ? [named.doc] : findRecentProjects(context.question, context.docs);
  return projectOptions(shown).map(({ slug }) => ({ name: "show_project", arguments: { slug } }));
}

/** The tools that make sense for this question. Often none. */
export function availableTools(context: ToolContext): ToolDefinition[] {
  const said = AGREES.test(context.question.trim()) ? `${context.question} ${context.previousReply ?? ""}` : context.question;
  const projects = projectOptions(context.docs);
  return [
    ...(projects.length > 0
      ? [{
          name: "show_project",
          description: "Show a card linking to one project. Use only when the visitor asks about that project or wants to see work.",
          parameters: {
            type: "object",
            properties: { slug: { type: "string", enum: projects.map((p) => p.slug) } },
            required: ["slug"],
          },
        }]
      : []),
    ...(WANTS_CALL.test(said)
      ? [{ name: "book_call", description: "Show a button that opens Abin's calendar. Use when the visitor wants to talk or meet.", parameters: { type: "object", properties: {} } }]
      : []),
    ...(WANTS_MESSAGE.test(said)
      ? [{
          name: "draft_message",
          description: "Open a message form for Abin that the visitor edits and sends. Use when they want to write to him or hire him. Write the message to Abin from the visitor's side, using only details they gave (for example: \"Hi Abin, I need a logo for my cafe.\"). Never repeat their request to send it. Leave it empty if they gave no details.",
          parameters: { type: "object", properties: { message: { type: "string" } }, required: ["message"] },
        }]
      : []),
  ];
}

function readString(value: unknown, key: string): string {
  if (typeof value !== "object" || value === null) return "";
  const field = (value as Record<string, unknown>)[key];
  return typeof field === "string" ? field.trim() : "";
}

function cardTitle(title: string): string {
  return title.replace(/^(Project|Case study):\s*/i, "");
}

function cardSummary(text: string): string {
  // Project passages wrap the description in a generated opening and a tag list (see knowledge-format.ts).
  const line = text.split("\n")[0].replace(/^Project ".*?" \([^)]*\)\s*/, "").replace(/\s*Built with \/ tags:.*$/, "");
  return line.length <= MAX_SUMMARY_CHARS ? line : `${line.slice(0, line.lastIndexOf(" ", MAX_SUMMARY_CHARS))}…`;
}

function toAction(call: ToolCall, context: ToolContext): AgentAction | null {
  switch (call.name) {
    case "show_project": {
      const slug = readString(call.arguments, "slug");
      const match = projectOptions(context.docs).find((p) => p.slug === slug);
      if (!match) return null;
      const { doc } = match;
      return {
        type: "show_project",
        title: cardTitle(doc.title),
        summary: doc.id.includes("#") ? "" : cardSummary(doc.text),
        url: doc.url,
        ...(doc.image ? { image: doc.image } : {}),
        ...(doc.tags?.length ? { tags: doc.tags.slice(0, MAX_CARD_TAGS) } : {}),
      };
    }
    case "book_call":
      return { type: "book_call" };
    case "draft_message":
      return { type: "draft_message", message: readString(call.arguments, "message").slice(0, MAX_DRAFT_CHARS) };
    default:
      return null;
  }
}

/** Turns the model's requests into cards, dropping any tool that was not offered or has bad arguments. */
export function runTools(calls: readonly ToolCall[], context: ToolContext): AgentAction[] {
  const offered = new Set(availableTools(context).map((tool) => tool.name));
  const seen = new Set<string>();
  return [...certainProjectCalls(context), ...calls]
    .filter((call) => offered.has(call.name))
    .flatMap((call): AgentAction[] => {
      const action = toAction(call, context);
      const key = action?.type === "show_project" ? action.url : action?.type;
      if (!action || !key || seen.has(key)) return [];
      seen.add(key);
      return [action];
    })
    .slice(0, MAX_ACTIONS);
}

const MENTIONS_PROJECTS = /\b(?:projects?|portfolio|case stud(?:y|ies)|work samples?|(?:web|app|design|branding) work)\b/i;

/** The closest projects for a question about projects that got no card any other way. */
export function relatedProjects({ question, docs }: ToolContext): AgentAction[] {
  if (!MENTIONS_PROJECTS.test(question)) return [];
  return projectOptions(docs)
    .slice(0, RECENT_PROJECT_COUNT)
    .flatMap(({ slug }) => toAction({ name: "show_project", arguments: { slug } }, { question, docs }) ?? []);
}

/**
 * The answer to use when the model calls a hiring or contact question off-topic,
 * which it does now and then. Null for any other question.
 */
export function contactAnswer(question: string): { text: string; actions: AgentAction[] } | null {
  if (!REACHES_ABIN.test(question)) return null;
  return {
    text: "Abin would love to hear from you! You can book a quick 15-minute call or send him a message right below.",
    actions: [{ type: "book_call" }, { type: "draft_message", message: "" }],
  };
}

/** Tells the model what is now on screen, for the reply that goes with it. */
export function describeActions(actions: readonly AgentAction[]): string {
  return actions
    .map((action) => {
      if (action.type === "show_project") return `a card linking to "${action.title}"`;
      if (action.type === "book_call") return "a button to book a call with Abin";
      return "a message form that goes to Abin once the visitor presses Send";
    })
    .join(" and ");
}
