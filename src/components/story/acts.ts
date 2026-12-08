/**
 * The home page is told as acts. Each act maps to one section (by anchor id)
 * and wears one colour from the mono + blue palette (tokens in globals.css).
 */

export type ActTone = "ink" | "paper" | "sky" | "blue" | "canvas" | "night";

export interface StoryAct {
  /** Two-digit act number, also the `data-act` value on the section. */
  number: string;
  title: string;
  /** Mono caption on the deck card. */
  caption: string;
  tone: ActTone;
}

export const STORY_ACTS: readonly StoryAct[] = [
  { number: "01", title: "Hello", caption: "who I am", tone: "ink" },
  { number: "02", title: "The toolbox", caption: "what I reach for", tone: "paper" },
  { number: "03", title: "Design to code", caption: "how I got here", tone: "sky" },
  { number: "04", title: "The making", caption: "what I shipped", tone: "blue" },
  { number: "05", title: "What I do", caption: "how I can help", tone: "canvas" },
  { number: "06", title: "Receipts", caption: "proof, not vibes", tone: "night" },
];

export const ACT_COUNT = STORY_ACTS.length;

export function actAnchorId(number: string): string {
  return `act-${number}`;
}

interface ToneStyle {
  background: string;
  foreground: string;
  /** Muted text on this background. */
  muted: string;
  /** Colour of the indicator dot / small accents. */
  dot: string;
  border: string;
}

export const ACT_TONES: Record<ActTone, ToneStyle> = {
  ink: { background: "var(--story-act-ink)", foreground: "#ffffff", muted: "rgba(255,255,255,0.62)", dot: "var(--story-act-sky)", border: "transparent" },
  paper: { background: "var(--story-act-paper)", foreground: "var(--story-act-ink)", muted: "rgba(11,11,12,0.55)", dot: "var(--story-act-blue)", border: "rgba(11,11,12,0.12)" },
  sky: { background: "var(--story-act-sky)", foreground: "var(--story-act-ink)", muted: "rgba(11,11,12,0.62)", dot: "var(--story-act-ink)", border: "transparent" },
  blue: { background: "var(--story-act-blue)", foreground: "#ffffff", muted: "rgba(255,255,255,0.7)", dot: "#ffffff", border: "transparent" },
  canvas: { background: "var(--story-act-canvas)", foreground: "var(--story-act-ink)", muted: "rgba(11,11,12,0.55)", dot: "var(--story-act-blue)", border: "rgba(11,11,12,0.12)" },
  night: { background: "var(--story-act-night)", foreground: "#ffffff", muted: "rgba(255,255,255,0.62)", dot: "var(--story-act-highlight)", border: "transparent" },
};
