"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Tiny synthesized UI sounds (WebAudio, no audio files).
 * Off by default: a visitor turns them on with the sound toggle, and the
 * choice is remembered per browser. Nothing plays before that opt-in.
 */

export type UiSoundName = "tick" | "pop" | "page" | "chime";

interface ToneStep {
  /** Start frequency in Hz. */
  from: number;
  /** End frequency in Hz (pitch glide). */
  to: number;
  /** Offset from "now" in seconds. */
  at: number;
  /** Length in seconds. */
  length: number;
  gain: number;
  type: OscillatorType;
}

const STORAGE_KEY = "abin:ui-sound";
const MASTER_GAIN = 0.5;

const SOUNDS: Record<UiSoundName, readonly ToneStep[]> = {
  tick: [{ from: 1900, to: 1500, at: 0, length: 0.035, gain: 0.05, type: "square" }],
  pop: [
    { from: 520, to: 880, at: 0, length: 0.08, gain: 0.14, type: "sine" },
    { from: 1320, to: 1320, at: 0.02, length: 0.05, gain: 0.04, type: "triangle" },
  ],
  page: [
    { from: 330, to: 660, at: 0, length: 0.14, gain: 0.08, type: "triangle" },
    { from: 660, to: 990, at: 0.07, length: 0.12, gain: 0.05, type: "sine" },
  ],
  chime: [
    { from: 784, to: 784, at: 0, length: 0.35, gain: 0.08, type: "sine" },
    { from: 1175, to: 1175, at: 0.09, length: 0.4, gain: 0.06, type: "sine" },
    { from: 1568, to: 1568, at: 0.18, length: 0.5, gain: 0.04, type: "sine" },
  ],
};

let enabled = false;
let hydrated = false;
let context: AudioContext | null = null;
const listeners = new Set<() => void>();

function readStoredPreference(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "on";
  } catch {
    return false;
  }
}

function writeStoredPreference(value: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, value ? "on" : "off");
  } catch {
    /* storage blocked (private mode): the toggle still works for this visit */
  }
}

function ensureHydrated(): void {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  enabled = readStoredPreference();
}

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (context) return context;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  context = new Ctor();
  return context;
}

function scheduleStep(ctx: AudioContext, step: ToneStep): void {
  const start = ctx.currentTime + step.at;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = step.type;
  osc.frequency.setValueAtTime(step.from, start);
  osc.frequency.exponentialRampToValueAtTime(step.to, start + step.length);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(step.gain * MASTER_GAIN, start + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + step.length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + step.length + 0.02);
}

/** Play a UI sound if the visitor has sounds on. Safe to call anywhere. */
export function playUiSound(name: UiSoundName): void {
  ensureHydrated();
  if (!enabled) return;
  const ctx = getContext();
  if (!ctx) return;
  if (ctx.state !== "running") {
    // Browsers keep audio paused until a gesture; don't queue sounds that would burst later.
    ctx.resume().catch(() => undefined);
    return;
  }
  SOUNDS[name].forEach((step) => scheduleStep(ctx, step));
}

export function setUiSoundEnabled(value: boolean): void {
  ensureHydrated();
  enabled = value;
  writeStoredPreference(value);
  listeners.forEach((listener) => listener());
  if (value) playUiSound("pop");
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): boolean {
  ensureHydrated();
  return enabled;
}

function getServerSnapshot(): boolean {
  return false;
}

interface UiSoundControls {
  enabled: boolean;
  toggle: () => void;
  play: (name: UiSoundName) => void;
}

export function useUiSound(): UiSoundControls {
  const isEnabled = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const toggle = useCallback(() => setUiSoundEnabled(!getSnapshot()), []);
  return { enabled: isEnabled, toggle, play: playUiSound };
}
