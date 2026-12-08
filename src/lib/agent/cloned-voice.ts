import { createHmac, timingSafeEqual } from "node:crypto";
import { splitForSpeech, type SpeechChunk } from "./speech-chunks";

/**
 * Abin's own voice, cloned in ElevenLabs. Server only.
 * It speaks nothing but text this server signed, so the endpoint cannot be used
 * to put words in his mouth.
 */

const MODEL = process.env.ELEVENLABS_MODEL || "eleven_flash_v2_5";
const TIMEOUT_MS = 8_000;

function config(): { key: string; voiceId: string } | null {
  const key = process.env.ELEVENLABS_API_KEY?.trim();
  const voiceId = process.env.ELEVENLABS_VOICE_ID?.trim();
  return key && voiceId ? { key, voiceId } : null;
}

function sign(text: string, secret: string): string {
  return createHmac("sha256", secret).update(text).digest("base64url");
}

/** Signed chunks for a reply, or undefined when no cloned voice is set up. */
export function signSpeech(reply: string): SpeechChunk[] | undefined {
  const voice = config();
  if (!voice) return undefined;
  return splitForSpeech(reply).map((text) => ({ text, token: sign(text, voice.key) }));
}

/** MP3 in the cloned voice, or null when it is not set up or the text was not signed here. */
export async function speakCloned(text: string, token: unknown): Promise<ArrayBuffer | null> {
  const voice = config();
  if (!voice || typeof token !== "string") return null;
  const expected = Buffer.from(sign(text, voice.key));
  const given = Buffer.from(token);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;

  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voice.voiceId)}?output_format=mp3_44100_64`,
    {
      method: "POST",
      headers: { "xi-api-key": voice.key, "Content-Type": "application/json" },
      body: JSON.stringify({ text, model_id: MODEL }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    }
  );
  if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return res.arrayBuffer();
}
