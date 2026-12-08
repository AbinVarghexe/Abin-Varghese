/** How a reply is cut up for speech. Shared so the server signs exactly what the browser sends back. */

/** Later sentences are joined up to this size, to keep the number of requests low. */
const CHUNK_CHARS = 180;

export interface SpeechChunk {
  text: string;
  /** Proof the server wrote this text; needed to speak it in the cloned voice. */
  token?: string;
}

/** The first sentence goes alone so speech can start while the rest is still being made. */
export function splitForSpeech(reply: string): string[] {
  const clean = reply.replace(/[*_`#]+/g, "").replace(/\s+/g, " ").trim();
  const [first, ...rest] = clean.split(/(?<=[.!?])\s+/).filter(Boolean);
  if (!first) return [];
  const chunks = rest.reduce<string[]>((done, sentence) => {
    const last = done[done.length - 1];
    return last && last.length + sentence.length < CHUNK_CHARS
      ? [...done.slice(0, -1), `${last} ${sentence}`]
      : [...done, sentence];
  }, []);
  return [first, ...chunks];
}
