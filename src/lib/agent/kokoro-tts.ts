"use client";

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
  if (activeAbort) {
    activeAbort.abort();
    activeAbort = null;
  }
  if (activeSource) {
    try {
      activeSource.onended = null;
      activeSource.stop();
      activeSource.disconnect();
    } catch {
      // Ignore if already stopped
    }
    activeSource = null;
  }
}

export async function speakNeuralTts(
  text: string,
  {
    onStart,
    onEnd,
  }: {
    onStart: () => void;
    onEnd: () => void;
  }
): Promise<boolean> {
  const gen = ++speechGeneration;
  const controller = new AbortController();
  activeAbort = controller;

  try {
    const res = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
      signal: controller.signal,
    });
    if (!res.ok || gen !== speechGeneration) return false;

    const arrayBuffer = await res.arrayBuffer();
    if (gen !== speechGeneration) return false;

    const ctx = getAudioContext();
    if (!ctx) return false;
    if (ctx.state === "suspended") {
      await ctx.resume();
    }

    const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
    if (gen !== speechGeneration) return false;

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(ctx.destination);
    source.onended = () => {
      if (activeSource === source) {
        activeSource = null;
        onEnd();
      }
    };

    activeSource = source;
    onStart();
    source.start(0);
    return true;
  } catch (err) {
    if ((err as Error)?.name !== "AbortError") {
      console.warn("Neural TTS playback failed:", err);
    }
    stopNeuralAudio();
    onEnd();
    return false;
  }
}
