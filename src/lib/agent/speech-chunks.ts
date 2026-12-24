/** How a reply is cut up for speech. Shared so the server signs exactly what the browser sends back. */

/** Later sentences are joined up to this size, to keep the number of requests low. */
const CHUNK_CHARS = 180;

export interface SpeechChunk {
  text: string;
  /** Proof the server wrote this text; needed to speak it in the cloned voice. */
  token?: string;
}

/** Rewrites what reads badly aloud: addresses spelled letter by letter, slashes, dashes. */
function toSpokenText(reply: string): string {
  return reply
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_`#]+(?![^\s]*@)/g, "")
    .replace(/https?:\/\/\S*?(?=[.,!?]?(?:\s|$))/g, "the link in the chat")
    .replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, "the email in the chat")
    .replace(/\bUI\/UX\b/g, "UI and UX")
    .replace(/\s*[—–]\s*/g, ", ")
    .replace(/\s+/g, " ")
    .trim();
}

/** The first sentence goes alone so speech can start while the rest is still being made. */
export function splitForSpeech(reply: string): string[] {
  const [first, ...rest] = toSpokenText(reply).split(/(?<=[.!?])\s+/).filter(Boolean);
  if (!first) return [];
  const chunks = rest.reduce<string[]>((done, sentence) => {
    const last = done[done.length - 1];
    return last && last.length + sentence.length < CHUNK_CHARS
      ? [...done.slice(0, -1), `${last} ${sentence}`]
      : [...done, sentence];
  }, []);
  return [first, ...chunks];
}
