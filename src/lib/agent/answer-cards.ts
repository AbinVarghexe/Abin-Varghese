/**
 * The visual part of an answer: which cards go under a reply, and what they hold.
 * Everything on a card is copied from the site's own content, never from the model,
 * so a card can't show an invented fact or link. Pure and dependency-free for tests.
 */

export type LinkSite = "linkedin" | "github" | "behance" | "instagram" | "email" | "calendar";

export interface ProfileLink {
  site: LinkSite;
  label: string;
  /** The username or address, shown under the label. */
  handle: string;
  url: string;
}

export interface FactItem {
  title: string;
  detail: string;
  period: string;
}

export interface SkillGroup {
  id: string;
  title: string;
  items: Array<{ name: string; icon: string }>;
}

export interface ProfileSummary {
  name: string;
  role: string;
  location: string;
  studying: string;
}

export type AnswerCard =
  | ({ type: "profile" } & ProfileSummary)
  | { type: "facts"; title: string; items: FactItem[] }
  | { type: "skills"; groups: SkillGroup[] }
  | { type: "links"; links: ProfileLink[] };

/** The site content cards are filled from. */
export interface CardSource {
  profile: ProfileSummary;
  experience: FactItem[];
  education: FactItem[];
  awards: FactItem[];
  certificates: FactItem[];
  skills: SkillGroup[];
  links: ProfileLink[];
}

const ASKS_PROFILE = /\bwho(?:['’]?s| is| are)\s+(?:he|abin|you)\b|\b(?:about|introduce)\s+(?:him|abin|you|yourself)\b(?!['’]s)/i;

/** First match wins, so the narrow topics come before the broad ones. */
const FACT_TOPICS: ReadonlyArray<{ key: "certificates" | "awards" | "education" | "experience"; title: string; pattern: RegExp }> = [
  { key: "certificates", title: "Certificates", pattern: /\b(?:certifi\w+|credentials?|courses?)\b/i },
  { key: "awards", title: "Awards", pattern: /\b(?:awards?|prizes?|achievements?|won)\b/i },
  { key: "education", title: "Education", pattern: /\b(?:(?<!case )stud(?:y|ies|ying)|education|degree|college|university|c?gpa|graduat\w+)\b/i },
  { key: "experience", title: "Experience", pattern: /\b(?:experience(?! (?:with|in|using))|jobs?|intern(?:s|ed|ships?)?|career|employers?|worked (?:at|for|before)|where (?:has|did|does) (?:he|abin|you) work(?:ed)?)\b/i },
];

const ASKS_SKILLS = /\b(?:skills?|tech|technolog\w+|stack|tools?|frameworks?|software|expertise)\b/i;
/** Narrows the skills card to what was asked. Keys are the tool categories set in the admin panel. */
const SKILL_AREAS: Readonly<Record<string, RegExp>> = {
  design: /\bdesign\w*\b/i,
  development: /\b(?:develop\w*|cod(?:e|ing)|programming|web|front-?end|tech stack)\b/i,
  video: /\b(?:video|motion|animation|edit(?:ing)?)\b/i,
};

const ASKS_ALL_LINKS = /\b(?:socials?|social media|profiles?|links)\b/i;
const ASKS_CONTACT = /\b(?:contact|reach|e-?mail|get in touch)\b/i;

function skillsFor(question: string, groups: readonly SkillGroup[]): SkillGroup[] {
  const filled = groups.filter((group) => group.items.length > 0);
  const asked = filled.filter((group) => SKILL_AREAS[group.id]?.test(question));
  return asked.length > 0 ? asked : filled;
}

/** The card a question calls for, known before the model answers. */
export function topicCard(question: string, source: CardSource): AnswerCard | null {
  const topic = FACT_TOPICS.find(({ pattern }) => pattern.test(question));
  if (topic) {
    const items = source[topic.key];
    return items.length > 0 ? { type: "facts", title: topic.title, items } : null;
  }
  if (ASKS_SKILLS.test(question)) {
    const groups = skillsFor(question, source.skills);
    return groups.length > 0 ? { type: "skills", groups } : null;
  }
  return ASKS_PROFILE.test(question) && source.profile.name ? { type: "profile", ...source.profile } : null;
}

const bareAddress = (url: string): string => url.toLowerCase().replace(/^(?:https?:\/\/(?:www\.)?|mailto:)/, "").replace(/\/$/, "");

/** The profiles a reply points to, or the visitor asked for by name. */
export function linksCard(question: string, reply: string, source: CardSource, hidden: readonly LinkSite[] = []): AnswerCard | null {
  const asked = question.toLowerCase();
  const said = reply.toLowerCase();
  const wantsAll = ASKS_ALL_LINKS.test(question);
  const named = source.links.filter(({ site, url }) => wantsAll || asked.includes(site) || said.includes(bareAddress(url)));
  const fallback = ASKS_CONTACT.test(question) ? source.links.filter(({ site }) => site === "email" || site === "calendar") : [];
  const links = (named.length > 0 ? named : fallback).filter(({ site }) => !hidden.includes(site));
  return links.length > 0 ? { type: "links", links } : null;
}

/** Tells the model what sits under its reply, so it doesn't read the whole list out. */
export function describeCard(card: AnswerCard | null): string {
  if (!card || card.type === "links") return "";
  if (card.type === "profile") return "a short profile of Abin";
  return card.type === "skills" ? "the tools Abin uses" : `the full list of Abin's ${card.title.toLowerCase()}`;
}
