import { NextResponse } from "next/server";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";

export const runtime = "nodejs";

const MAX_TTS_CHARS = 1200;
/** Calm, warm conversational AI assistant neural voice. */
const PRIMARY_VOICE = "en-US-AndrewMultilingualNeural";
const FALLBACK_VOICE = "en-US-AriaNeural";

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
  try {
    const body = (await request.json()) as { text?: unknown };
    const raw = typeof body.text === "string" ? body.text : "";
    const text = sanitizeForSpeech(raw);
    if (!text) {
      return NextResponse.json({ error: "Text is required" }, { status: 400 });
    }

    const synthesize = async (voice: string) => {
      const instance = new MsEdgeTTS();
      try {
        await instance.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
        const { audioStream } = instance.toStream(text, { rate: 0.98, pitch: "-1Hz" });
        const chunks: Buffer[] = [];
        return await new Promise<Buffer>((resolve, reject) => {
          audioStream.on("data", (chunk: Buffer) => chunks.push(chunk));
          audioStream.on("end", () => resolve(Buffer.concat(chunks)));
          audioStream.on("error", (err: Error) => reject(err));
        });
      } finally {
        instance.close();
      }
    };

    let audioBuffer: Buffer;
    try {
      audioBuffer = await synthesize(PRIMARY_VOICE);
    } catch {
      audioBuffer = await synthesize(FALLBACK_VOICE);
    }

    if (audioBuffer.length === 0) {
      return NextResponse.json({ error: "Empty audio stream" }, { status: 502 });
    }

    return new Response(new Uint8Array(audioBuffer), {
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Length": String(audioBuffer.length),
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("TTS synthesis failed:", error);
    return NextResponse.json({ error: "Speech synthesis failed" }, { status: 500 });
  }
}
