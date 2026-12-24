/**
 * Splits a reply into plain, bold and link pieces for the chat. Only web, email and
 * same-site links come out as links; anything else stays text. Pure for tests.
 */

export interface RichTextPart {
  text: string;
  isBold: boolean;
  href?: string;
}

const BOLD = /(\*\*[^*]+\*\*)/g;
const LINK = /\[([^\]]+)\]\(([^)\s]+)\)|(https?:\/\/[^\s<>]*[^\s<>.,;:!?)\]'"’”])|([\w.%+-]+@[\w-]+(?:\.[\w-]+)+)|(?<![\w/])(\/#[a-z][\w-]*)/gi;
/** "//host" would leave the site, so a path needs exactly one leading slash. */
const SAFE_HREF = /^(?:https?:\/\/|mailto:|\/(?!\/))/i;

function sectionName(path: string): string {
  const name = path.slice(2).replace(/-/g, " ");
  return `${name.charAt(0).toUpperCase()}${name.slice(1)}`;
}

function toLink(match: RegExpMatchArray): { text: string; href?: string } {
  const [whole, label, target, url, email, section] = match;
  if (label) return SAFE_HREF.test(target) ? { text: label, href: target } : { text: label };
  if (url) return { text: url.replace(/^https?:\/\/(?:www\.)?/i, "").replace(/\/$/, ""), href: url };
  if (email) return { text: email, href: `mailto:${email}` };
  if (section) return { text: sectionName(section), href: section };
  return { text: whole };
}

function splitLinks(text: string, isBold: boolean): RichTextPart[] {
  const parts: RichTextPart[] = [];
  let end = 0;
  for (const match of text.matchAll(LINK)) {
    if (match.index > end) parts.push({ text: text.slice(end, match.index), isBold });
    parts.push({ ...toLink(match), isBold });
    end = match.index + match[0].length;
  }
  return end < text.length ? [...parts, { text: text.slice(end), isBold }] : parts;
}

export function parseRichText(reply: string): RichTextPart[] {
  // Move bold outside a link label, so "[**name**](url)" reads the same as "**[name](url)**".
  return reply
    .replace(/\[\*\*([^\]*]+)\*\*\]\(([^)\s]+)\)/g, "**[$1]($2)**")
    .split(BOLD)
    .filter(Boolean)
    .flatMap((part) => (part.startsWith("**") && part.endsWith("**") && part.length > 4 ? splitLinks(part.slice(2, -2), true) : splitLinks(part, false)));
}
