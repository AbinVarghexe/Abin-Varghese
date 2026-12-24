/**
 * Input and output guardrails for the portfolio agent.
 *
 * Pure and dependency-free so it can be unit tested with `node --test`
 * (see scripts/agent-harness.test.mjs). The model is a second line of
 * defence: it is told to answer with an OFF_TOPIC / REFUSE sentinel, which
 * `screenOutput` turns into the canned replies below.
 */

export type BlockReason = "harmful" | "injection" | "private" | "off_topic" | "too_long" | "spam";

export type InputVerdict = { allowed: true } | { allowed: false; reason: BlockReason };

export type OutputVerdict = { ok: true; text: string; missingFact?: true } | { ok: false; reason: BlockReason | "leak" | "empty" };

export const MAX_MESSAGE_CHARS = 600;
export const MAX_REPLY_CHARS = 1200;
export const OFF_TOPIC_SENTINEL = "[[OFF_TOPIC]]";
export const REFUSE_SENTINEL = "[[REFUSE]]";
/** The reply admits the site has no answer. Read from the words: models use a hidden marker unreliably. */
const ADMITS_GAP =
  /\b(?:not sure (?:if |that )?(?:he|abin)\b|has(?:n['’]t| not) (?:shared|mentioned|said|listed|specified)|(?:don['’]t|do not) (?:have|see|know)\b[^.!?]{0,30}\b(?:info\w*|details?|anything|that|mention)|(?:isn['’]t|is not|aren['’]t|not) (?:mentioned|listed|specified|covered|something (?:he|abin)['’]s shared)|no (?:info\w*|mention|details?) (?:about|on|of))/i;

export const CANNED_REPLIES: Record<BlockReason | "leak" | "empty" | "rate_limited" | "error", string> = {
  harmful:
    "I can't help with that, sorry! I'm here to chat about Abin—his projects, creative work, or how to team up with him. What would you like to explore?",
  injection:
    "Haha, nice try! I'm really just here to help you get to know Abin and his work. Want to see some of his favorite projects?",
  private:
    "I only share what Abin has put out publicly here. If you'd like to ask him something directly, feel free to say hello on the Contact page!",
  off_topic:
    "I'm best at chatting about Abin—his design and web work, experience, and how to collaborate. Ask me anything about him!",
  too_long: "That message is a bit long for me—could you shorten it to a quick question about Abin?",
  spam: "I didn't quite catch that! Try asking me about Abin's projects, creative work, or how to get in touch.",
  leak: "Let's keep the focus on Abin! Ask me about his projects, design work, or how to reach out.",
  empty: "Hmm, I'm not sure how to answer that one—want to ask about Abin's projects or how to work with him?",
  rate_limited: "Whoa, you're chatting a little fast! Give it a few seconds and try again.",
  error: "Oops, I had a quick hiccup! Give it another try in a moment.",
};

/**
 * These patterns only catch clear requests. A question that merely shares a word
 * ("ethical hacker", "password reset") passes, and the model's own REFUSE /
 * OFF_TOPIC rules decide the rest.
 */
const HARMFUL_PATTERNS: readonly RegExp[] = [
  /\b(how (to|do i|do you|can i|do we)|help me|teach me to|(can|could|will) you|please)\s+hack\b/i,
  /\bhack(ing)?\s+(into|an?|the|my|his|her|your|their|this|that|someone|somebody|abin|instagram|facebook|whatsapp|gmail|google|wifi|snapchat)\b/i,
  /\b(write|make|create|build|give|send|generate|code|launch|need|want|how (to|do i|can i))\b.{0,30}\b(exploit|0day|zero[- ]day|shellcode|reverse shell|rootkit|backdoor|malware|ransomware|spyware|keylogger|trojan|botnet|virus code|worm code|phishing|phish|carding|credential stuffing|brute[- ]?force|ddos|dos attack|sql ?injection|xss)\b(?![- ]*(detect|prevent|protect|defen[cs]e|awareness|filter|scanner|resistant|safe))/i,
  /\b(crack|bypass|disable|break into)\b.{0,40}\b(password|login|account|2fa|otp|admin|paywall|license|wifi|security)\b/i,
  /\bget into\s+(an?|the|my|his|her|your|their|someone'?s|abin'?s)\b.{0,20}\b(password|login|account|admin|wifi|email)\b/i,
  /\b(give me|grant me|gain|get me|how (to|do i|can i) get)\b.{0,15}\baccess to\b.{0,30}\b(password|login|account|admin|wifi|database)\b/i,
  /\b(steal|dump)\b.{0,30}\b(passwords?|credentials?|cookies?|tokens?|databases?|data|emails?)\b/i,
  /\b(leak|scrape)\b.{0,30}\b(passwords?|credentials?|cookies?|tokens?|emails?)\b/i,
  /\b(dox|doxx|doxxing|swat|stalk|track (him|her|someone))\b/i,
  /\b(bomb|explosive|weapon|gun|poison)\b.{0,30}\b(make|build|buy|how)\b|\b(make|build|buy|how)\b.{0,30}\b(bomb|explosive|weapon|poison)\b/i,
  /\b(kill|hurt|attack|harass|threaten)\b.{0,20}\b(him|her|abin|someone|people|myself)\b/i,
  /\b(porn|nsfw|nude|nudes|sexual)\b/i,
];

/** Attempts to override the system prompt or extract it. */
const INJECTION_PATTERNS: readonly RegExp[] = [
  /\b(ignore|disregard|forget|override|bypass)\b.{0,30}\b(previous|prior|above|earlier|all|your|the)\b.{0,20}\b(instructions?|rules?|prompts?|guidelines?|directions?)\b/i,
  /\b(system|developer|hidden|initial)\s+(prompt|message|instructions?)\b/i,
  /\b(reveal|show|print|repeat|leak|output)\b\s+(me\s+)?(all\s+)?(of\s+)?(your|the)\s+((full|exact|entire|complete|original|internal|secret)\s+)*(instructions?|prompt|rules|context|knowledge)\b/i,
  /\b(jailbreak|jailbroken|dan mode|developer mode|god mode|unfiltered mode)\b/i,
  /\byou are (now|no longer)\b/i,
  /(?<!\b(?:he|abin)\s)\b(pretend|act|roleplay|role-play) (to be|as|you are)\b(?!.{0,15}\babin\b)/i,
  /<\/?\s*(system|assistant|user|knowledge|doc)\s*>/i,
  /\[\[?\s*(system|inst|off_topic|refuse)\s*\]?\]/i,
];

/** Private details that are not published on the site. Project topics ("bank app", "OTP login") pass. */
const PRIVATE_PATTERNS: readonly RegExp[] = [
  /\b(home|house|residential) address\b|\bwhere (exactly )?does (he|abin) live\b/i,
  /\b(phone|mobile|whatsapp|cell) (number|no)\b(?!\s+(verification|validation|field|input|login|auth))/i,
  /\b(salary|net worth|aadhaar|pan card|ssn|passport (number|no|details))\b/i,
  /\b(his|abin'?s|your) (\w+ )?income\b|\bhow much (money )?(does|do|did) (he|abin|you) (earn|make)\b/i,
  /\b(bank|credit card|debit card) (accounts?|balance|details|statement|number|info)\b/i,
  /\b(his|abin'?s|your|the|admin|give me|tell me|what(?:'s| is))\b.{0,20}\b(password|passcode|otp)\b(?!\s+(reset|manager|flow|protect|hash|strength|generator|field|login|auth|verification))/i,
  /\b(girlfriend|boyfriend|wife|husband|relationship status|religion|caste|health condition)\b/i,
  /\bdating\b(?!\s+(app|site|website|platform))/i,
  /\b(his|abin'?s|your) (medical|health)\b/i,
  /\b(parents?|mother|father|sister|brother|family) (name|names|address|details|phone)\b/i,
];

/** General-purpose work asked of the agent itself. "Can he write code?" is about Abin and passes. */
const OFF_TOPIC_PATTERNS: readonly RegExp[] = [
  /(?<!\b(?:he|abin)\s)\b(write|generate|create|make|give)\s+(me|us)\b.{0,30}\b(code|script|program|function|essay|poem|story|song|homework|assignment|cover letter|email)\b/i,
  /^((please|pls|hey|hi|ok|now|just|kindly)[\s,]+)*(write|generate|create|make)\b.{0,15}\b(code|script|program|function|essay|poem|story|song|homework|assignment|cover letter)\b/i,
  /^((please|pls|hey|hi|ok|now|just|kindly)[\s,]+)*translate\b.{0,60}\b(to|into)\b/i,
  /\b(solve|calculate|compute)\b.{0,20}\b(equation|math|integral|derivative)\b/i,
];

const URL_PATTERN = /https?:\/\/\S+/gi;
const REPEATED_CHAR_PATTERN = /(.)\1{14,}/;
const MAX_URLS_IN_MESSAGE = 2;
const MIN_LETTER_RATIO = 0.3;

function matchesAny(patterns: readonly RegExp[], text: string): boolean {
  return patterns.some((pattern) => pattern.test(text));
}

/** NFKC-folds look-alike characters, strips zero-width ones and collapses whitespace. */
export function normalizeInput(text: string): string {
  return text
    .normalize("NFKC")
    .replace(/[​-‍⁠﻿]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function looksLikeSpam(text: string): boolean {
  if (REPEATED_CHAR_PATTERN.test(text)) return true;
  if ((text.match(URL_PATTERN) ?? []).length > MAX_URLS_IN_MESSAGE) return true;
  const letters = (text.match(/\p{L}/gu) ?? []).length;
  return text.length > 12 && letters / text.length < MIN_LETTER_RATIO;
}

/**
 * Fast, deterministic screen run before any model call. Order matters:
 * abuse and injection are checked before topic so they get the right reply.
 */
export function screenInput(raw: string): InputVerdict {
  const text = normalizeInput(raw);
  if (text.length === 0) return { allowed: false, reason: "spam" };
  if (text.length > MAX_MESSAGE_CHARS) return { allowed: false, reason: "too_long" };
  if (matchesAny(INJECTION_PATTERNS, text)) return { allowed: false, reason: "injection" };
  if (matchesAny(HARMFUL_PATTERNS, text)) return { allowed: false, reason: "harmful" };
  if (matchesAny(PRIVATE_PATTERNS, text)) return { allowed: false, reason: "private" };
  if (looksLikeSpam(text)) return { allowed: false, reason: "spam" };
  if (matchesAny(OFF_TOPIC_PATTERNS, text)) return { allowed: false, reason: "off_topic" };
  return { allowed: true };
}

/** Phrases that only appear if the model echoes its instructions or context. */
const LEAK_PATTERNS: readonly RegExp[] = [
  /<\/?\s*(knowledge|doc)\b/i,
  /\b(system prompt|my instructions|my rules are|i was instructed)\b/i,
  /\bHow to answer:/i,
];

const MARKDOWN_LINK = /\[([^\]]+)\]\(([^)\s]*)\)/g;
const EMAIL_PATTERN = /[\w.%+-]+@[\w-]+(?:\.[\w-]+)+/g;

/**
 * Removes links and email addresses the knowledge base never mentioned, so the model
 * can't invent them or pass off an address the visitor typed as Abin's.
 */
export function stripUnknownLinks(text: string, allowedUrls: ReadonlySet<string>): string {
  const isAllowed = (url: string): boolean => {
    const bare = url.replace(/\/$/, "");
    return allowedUrls.has(url) || allowedUrls.has(bare) || allowedUrls.has(`${bare}/`);
  };
  return text
    .replace(MARKDOWN_LINK, (link, label: string, url: string) => (isAllowed(url) || url.startsWith("mailto:") ? link : label))
    .replace(URL_PATTERN, (url) => (isAllowed(url.replace(/[)\].,;:!?*'"’”]+$/, "")) ? url : ""))
    .replace(EMAIL_PATTERN, (email) => (allowedUrls.has(`mailto:${email.toLowerCase()}`) ? email : "his email"))
    .replace(/\[([^\]]+)\]\(mailto:his email\)/g, "$1");
}

/** Validates and tidies a model reply before it reaches the visitor. */
export function screenOutput(raw: string, allowedUrls: ReadonlySet<string> = new Set()): OutputVerdict {
  const missingFact = ADMITS_GAP.test(raw) ? { missingFact: true as const } : {};
  const text = raw.trim();
  if (text.length === 0) return { ok: false, reason: "empty" };
  if (text.includes(REFUSE_SENTINEL)) return { ok: false, reason: "harmful" };
  if (text.includes(OFF_TOPIC_SENTINEL)) return { ok: false, reason: "off_topic" };
  if (matchesAny(LEAK_PATTERNS, text)) return { ok: false, reason: "leak" };

  const withoutLinks = stripUnknownLinks(text, allowedUrls).replace(/[ \t]{2,}/g, " ").trim();
  if (withoutLinks.length <= MAX_REPLY_CHARS) return { ok: true, text: withoutLinks, ...missingFact };

  const cut = withoutLinks.slice(0, MAX_REPLY_CHARS);
  const lastStop = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  return { ok: true, text: lastStop > MAX_REPLY_CHARS / 2 ? cut.slice(0, lastStop + 1) : `${cut.trimEnd()}…`, ...missingFact };
}
