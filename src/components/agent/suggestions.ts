/** Starter and "keep going" questions for the agent. Pure; every question must be answerable from site content. */
import { getCaseStudy } from "@/lib/case-studies";
import type { AssistantIntent } from "./AgentIntentPanel";

const MAX_SUGGESTIONS = 4;

const STARTERS = ["Who is Abin?", "What has Abin worked on?", "What kind of work does he do?", "How can I reach out?"] as const;

const FOLLOW_UPS: Record<AssistantIntent, readonly string[]> = {
  about: ["Where has Abin worked?", "What is Abin studying?", "What kind of projects does he enjoy?"],
  projects: ["Tell me about the TEDxAJCE project", "What was the Tukzo project?", "Show me his web and app work"],
  skills: ["What tools does Abin use?", "Can he help with both design and building?", "What services does Abin offer?"],
  contact: ["What services does Abin offer?", "Where has Abin worked?", "What has Abin worked on?"],
  none: [...STARTERS],
};

function caseStudyStarters(pathname: string): string[] {
  const study = getCaseStudy(pathname.replace(/^\/work\//, ""));
  if (!pathname.startsWith("/work/") || !study) return [];
  return [`What was the ${study.name} project?`, `Which tools were used on ${study.name}?`];
}

/** Opening questions; on a case study page they start with that project. */
export function starterQuestions(pathname: string): string[] {
  return [...caseStudyStarters(pathname), ...STARTERS].slice(0, MAX_SUGGESTIONS);
}

/** Next questions after a reply, skipping anything the visitor already asked. */
export function followUpQuestions(intent: AssistantIntent, asked: readonly string[]): string[] {
  const seen = new Set(asked);
  const pool = new Set([...FOLLOW_UPS[intent], ...STARTERS]);
  return [...pool].filter((question) => !seen.has(question)).slice(0, MAX_SUGGESTIONS);
}
