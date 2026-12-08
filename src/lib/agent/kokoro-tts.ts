"use client";

import { splitForSpeech, type SpeechChunk } from "./speech-chunks";

let sharedCtx: AudioContext | null = null;
let activeSource: AudioBufferSourceNode | null = null;
let activeAbort: AbortController | null = null;
let speechGeneration = 0;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (sharedCtx && sharedCtx.state !== "closed") return sharedCtx;
  const AudioCtx =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  sharedCtx = new AudioCtx();
  return sharedCtx;
}

/** Unlock the persistent AudioContext synchronously inside the user's send gesture. */
export function unlockAudio(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      void ctx.resume().catch(() => undefined);
    }
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);
  } catch {
    // Ignore if audio context is unavailable
  }
}

export function stopNeuralAudio(): void {
  speechGeneration += 1;
  activeAbort?.abort();
  activeAbort = null;
  const source = activeSource;
  activeSource = null;
  try {
    // Fires `ended`, which releases the playback loop waiting on this clip.
    source?.stop();
    source?.disconnect();
  } catch {
    // Already stopped
  }
}

async function fetchClip(chunk: SpeechChunk, ctx: AudioContext, signal: AbortSignal): Promise<AudioBuffer> {
  const res = await fetch("/api/tts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(chunk),
    signal,
  });
  if (!res.ok) throw new Error(`Speech request failed (${res.status})`);
  return ctx.decodeAudioData(await res.arrayBuffer());
}

function playClip(clip: AudioBuffer, ctx: AudioContext): Promise<void> {
  return new Promise((resolve) => {
    const source = ctx.createBufferSource();
    source.buffer = clip;
    source.connect(ctx.destination);
    source.onended = () => resolve();
    activeSource = source;
    source.start(0);
  });
}

interface SpeechHandlers {
  onStart: () => void;
  onEnd: () => void;
  onError: () => void;
}

/** Speaks `text` (or the server's signed chunks of it); a newer call or stopNeuralAudio() silently cancels it. */
export async function speakNeuralTts(text: string, signed: readonly SpeechChunk[] | undefined, { onStart, onEnd, onError }: SpeechHandlers): Promise<void> {
  stopNeuralAudio();
  const gen = speechGeneration;
  const controller = new AbortController();
  activeAbort = controller;

  try {
    const ctx = getAudioContext();
    if (!ctx) throw new Error("Audio playback is not supported");
    if (ctx.state === "suspended") await ctx.resume();

    const chunks = signed ?? splitForSpeech(text).map((part) => ({ text: part }));
    // The first sentence is requested alone: parallel requests slow each other down.
    let firstClip: Promise<AudioBuffer> | null = null;
    const clips = chunks.map((chunk) => {
      const clip = firstClip
        ? firstClip.then(() => fetchClip(chunk, ctx, controller.signal))
        : fetchClip(chunk, ctx, controller.signal);
      firstClip ??= clip;
      // The loop below reports the failure; this stops an unhandled rejection meanwhile.
      clip.catch(() => undefined);
      return clip;
    });

    for (const [index, pending] of clips.entries()) {
      const clip = await pending;
      if (gen !== speechGeneration) return;
      if (index === 0) onStart();
      await playClip(clip, ctx);
      if (gen !== speechGeneration) return;
    }
    activeSource = null;
    onEnd();
  } catch (error) {
    if (gen !== speechGeneration) return;
    console.warn("Neural TTS playback failed:", error);
    stopNeuralAudio();
    onEnd();
    onError();
  }
}
