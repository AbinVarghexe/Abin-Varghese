import { NextResponse } from "next/server";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import { speakCloned } from "@/lib/agent/cloned-voice";
import { clientKey, createRateLimiter } from "@/lib/agent/rate-limit";

export const runtime = "nodejs";

const MAX_TTS_CHARS = 1200;
const SYNTHESIS_TIMEOUT_MS = 8_000;
/** Warm, relaxed male voices: the fallback must not change who seems to be speaking. */
const PRIMARY_VOICE = "en-US-AndrewMultilingualNeural";
const FALLBACK_VOICE = "en-US-BrianMultilingualNeural";

/** One reply is a few requests, so this is looser than the chat limit. */
const limiter = createRateLimiter([
  { windowMs: 60_000, max: 60 },
  { windowMs: 60 * 60_000, max: 400 },
]);

function audioResponse(audio: ArrayBuffer | Uint8Array<ArrayBuffer>): Response {
  return new Response(audio, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" } });
}

function sanitizeForSpeech(raw: string): string {
  return raw
    .replace(/&/g, " and ")
    .replace(/[<>]/g, " ")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_TTS_CHARS);
}

export async function POST(request: Request) {
  if (!limiter.hit(clientKey(request.headers))) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }
  try {
    const body = (await request.json().catch(() => null)) as { text?: unknown; token?: unknown } | null;
    const raw = typeof body?.text === "string" ? body.text : "";
    const text = sanitizeForSpeech(raw);
    if (!text) {
      return NextResponse.json({ error: "Text is required" }, { status: 400 });
    }

    try {
      const cloned = await speakCloned(raw, body?.token);
      if (cloned) return audioResponse(cloned);
    } catch (error) {
      // Out of credits or ElevenLabs is down: the stock male voice still answers.
      console.warn("[tts] cloned voice failed:", error instanceof Error ? error.message : error);
    }

    const synthesize = async (voice: string) => {
      const instance = new MsEdgeTTS();
      try {
        await instance.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
        const { audioStream } = instance.toStream(text, { rate: 1.0 });
        const chunks: Buffer[] = [];
        return await new Promise<Buffer>((resolve, reject) => {
          const timer = setTimeout(() => reject(new Error("Speech synthesis timed out")), SYNTHESIS_TIMEOUT_MS);
          audioStream.on("data", (chunk: Buffer) => chunks.push(chunk));
          audioStream.on("end", () => {
            clearTimeout(timer);
            resolve(Buffer.concat(chunks));
          });
          audioStream.on("error", (err: Error) => {
            clearTimeout(timer);
            reject(err);
          });
        });
      } finally {
        instance.close();
      }
    };

    let audioBuffer: Buffer;
    try {
      audioBuffer = await synthesize(PRIMARY_VOICE);
    } catch (error) {
      console.warn("[tts] primary voice failed, using fallback:", error instanceof Error ? error.message : error);
      audioBuffer = await synthesize(FALLBACK_VOICE);
    }

    if (audioBuffer.length === 0) {
      return NextResponse.json({ error: "Empty audio stream" }, { status: 502 });
    }

    return audioResponse(new Uint8Array(audioBuffer));
  } catch (error) {
    console.error("TTS synthesis failed:", error);
    return NextResponse.json({ error: "Speech synthesis failed" }, { status: 500 });
  }
}
