"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type AudioWindow = Window & { webkitAudioContext?: typeof AudioContext };

type SpeechRecognitionEvent = Event & {
  results: SpeechRecognitionResultList;
  resultIndex: number;
};

interface SpeechRecognitionInstance extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onresult: ((e: SpeechRecognitionEvent) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: Event) => void) | null;
}

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
  }
}

const METER_INTERVAL_MS = 66; // ~15fps is plenty for a decorative meter
const SILENCE_SUBMIT_MS = 900;

const MIC_ERRORS: Record<string, string> = {
  "not-allowed": "The microphone is blocked. Allow it from the address bar, then try again.",
  "service-not-allowed": "This browser doesn't allow voice input here. You can type instead.",
  "audio-capture": "No microphone was found. Plug one in or check your sound settings.",
  network: "Voice recognition couldn't connect. Check your internet and try again.",
  "no-speech": "I didn't catch anything. Try again and speak a little closer.",
};
const MIC_ERROR_FALLBACK = "Voice input stopped unexpectedly. Try again.";

interface VoiceInput {
  isListening: boolean;
  isSupported: boolean;
  level: number;
  transcript: string;
  /** Why listening stopped, in words for the visitor. */
  error: string | null;
  clearError: () => void;
  toggle: () => void;
  stop: () => void;
}

/**
 * Microphone level meter + browser speech recognition. Calls `onFinal` with
 * the recognised text when the user stops talking.
 */
export function useVoiceInput(enabled: boolean, onFinal: (text: string) => void): VoiceInput {
  const [isListening, setIsListening] = useState(false);
  const [isSupported] = useState(
    () => typeof window !== "undefined" && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)
  );
  const [level, setLevel] = useState(0);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);
  const onFinalRef = useRef(onFinal);
  const rafRef = useRef(0);
  const streamRef = useRef<MediaStream | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const silenceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    onFinalRef.current = onFinal;
  }, [onFinal]);

  /** Releases the mic, audio graph and recogniser. Touches refs only, so it is safe in cleanups. */
  const teardown = useCallback(() => {
    if (silenceTimer.current) clearTimeout(silenceTimer.current);
    silenceTimer.current = null;
    const rec = recognitionRef.current;
    recognitionRef.current = null;
    if (rec) {
      rec.onend = null;
      rec.onresult = null;
      rec.onerror = null;
      rec.stop();
    }
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((track) => track.stop());
    void ctxRef.current?.close().catch(() => undefined);
    streamRef.current = null;
    ctxRef.current = null;
  }, []);

  const stop = useCallback(() => {
    teardown();
    setIsListening(false);
    setLevel(0);
    setTranscript("");
  }, [teardown]);

  const startAudio = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!recognitionRef.current) {
        // Stopped while the permission prompt was open.
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      const Ctx = window.AudioContext || (window as AudioWindow).webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      ctxRef.current = ctx;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const buf = new Uint8Array(analyser.frequencyBinCount);
      let last = 0;
      const tick = (now: number) => {
        if (!ctxRef.current) return;
        if (now - last >= METER_INTERVAL_MS) {
          last = now;
          analyser.getByteFrequencyData(buf);
          const avg = buf.reduce((sum, v) => sum + v, 0) / buf.length;
          setLevel(Math.min(avg / 128, 1));
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch (cause) {
      // Recognition may still work without the meter; its own onerror reports a blocked mic.
      console.warn("Microphone meter unavailable:", cause);
      setLevel(0);
    }
  }, []);

  const finish = useCallback(
    (text: string) => {
      stop();
      if (text.trim()) onFinalRef.current(text.trim());
    },
    [stop]
  );

  const start = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR();
    rec.continuous = false;
    rec.interimResults = true;
    rec.lang = "en-US";
    rec.onresult = (e) => {
      const result = e.results[e.resultIndex];
      const text = result[0].transcript;
      setTranscript(text);
      if (silenceTimer.current) clearTimeout(silenceTimer.current);
      if (result.isFinal) finish(text);
      else silenceTimer.current = setTimeout(() => finish(text), SILENCE_SUBMIT_MS);
    };
    rec.onend = stop;
    rec.onerror = (e) => {
      const code = (e as Event & { error?: string }).error ?? "";
      stop();
      if (code === "aborted") return;
      console.warn("Speech recognition error:", code);
      setError(MIC_ERRORS[code] ?? MIC_ERROR_FALLBACK);
    };
    recognitionRef.current = rec;
    setError(null);
    setIsListening(true);
    try {
      rec.start();
    } catch (cause) {
      console.warn("Speech recognition failed to start:", cause);
      stop();
      setError(MIC_ERROR_FALLBACK);
      return;
    }
    void startAudio();
  }, [finish, stop, startAudio]);

  // Closing the panel or unmounting releases the mic; state is reset by the caller's stop().
  useEffect(() => {
    if (!enabled) teardown();
  }, [enabled, teardown]);
  useEffect(() => teardown, [teardown]);

  const active = isListening && enabled;
  return {
    isListening: active,
    isSupported,
    level: active ? level : 0,
    transcript: active ? transcript : "",
    error,
    clearError: () => setError(null),
    toggle: () => (isListening ? stop() : start()),
    stop,
  };
}
