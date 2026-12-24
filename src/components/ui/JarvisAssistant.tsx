"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Button, Chip, Input } from "@heroui/react";
import { ArrowUp, ArrowUpRight, Mic, RotateCcw, Square, Volume2, VolumeX, X } from "lucide-react";
import { ThinkingOrb } from "thinking-orbs";
import { VoiceBeam } from "voice-glow";
import { BorderBeam } from "border-beam";
import { BotAvatar } from "bot-avatars";
import { useJarvisStore } from "@/store/useJarvisStore";
import AgentNotice from "@/components/agent/AgentNotice";
import AgentActionCards from "@/components/agent/AgentActionCards";
import AgentFeedback from "@/components/agent/AgentFeedback";
import AgentIntentPanel, { type AssistantIntent, type ProjectPreview } from "@/components/agent/AgentIntentPanel";
import { useVoiceInput } from "@/components/agent/useVoiceInput";
import { useAgentDock } from "@/components/agent/useAgentDock";
import { useScrollLock } from "@/components/agent/useScrollLock";
import { followUpQuestions, starterQuestions } from "@/components/agent/suggestions";
import { speakNeuralTts, stopNeuralAudio, unlockAudio } from "@/lib/agent/kokoro-tts";
import type { SpeechChunk } from "@/lib/agent/speech-chunks";
import type { AgentAction } from "@/lib/agent/tools";
import "@/components/agent/agent-theme.css";

/** Shown in the notice, not as chat bubbles, so failures don't pile up in the thread. */
const CHAT_ERRORS = {
  offline: "I can't reach the server. Check your connection, then retry.",
  blocked: "The site's security check stopped that. Reload the page to continue.",
  server: "The assistant couldn't answer just now.",
} as const;
type ChatError = keyof typeof CHAT_ERRORS;
const METER_BARS = 18;
const CHAT_TIMEOUT_MS = 40_000;

/** Renders the model's **bold** spans as emphasis; everything else stays plain text. */
function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
        part.startsWith("**") && part.endsWith("**") ? (
          <strong key={i} className="font-semibold" style={{ color: "#0020d7" }}>
            {part.slice(2, -2)}
          </strong>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        )
      )}
    </>
  );
}

interface ChatResponse {
  text?: string;
  intent?: string;
  actions?: AgentAction[];
  /** Present when the reply can be rated. */
  turnId?: string;
  followUps?: string[];
  speech?: SpeechChunk[];
  blocked?: string;
  error?: string;
}

/** What came with the latest reply, shown under it. */
interface ReplyExtras {
  actions: AgentAction[];
  turnId?: string;
}

const NO_EXTRAS: ReplyExtras = { actions: [] };

/** Same cap the server's input guard enforces (src/lib/agent/guardrails.ts). */
const MAX_INPUT_CHARS = 600;

function useSpeech(muted: boolean) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  /** The reply that failed to play, so it can be tried again. */
  const [failed, setFailed] = useState<{ text: string; signed?: SpeechChunk[] } | null>(null);

  const speak = useCallback(
    (text: string, signed?: SpeechChunk[]) => {
      setFailed(null);
      if (muted || !text) return;
      unlockAudio();
      void speakNeuralTts(text, signed, {
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
        onError: () => setFailed({ text, signed }),
      });
    },
    [muted]
  );

  const cancel = useCallback(() => {
    stopNeuralAudio();
    setIsSpeaking(false);
    setFailed(null);
  }, []);

  useEffect(() => cancel, [cancel]);

  return { isSpeaking, failed, speak, cancel };
}

/** Bars inside the composer that follow the mic level. */
function VoiceMeter({ level }: { level: number }) {
  return (
    <div className="flex h-6 items-center gap-[3px]" aria-hidden>
      {Array.from({ length: METER_BARS }, (_, i) => {
        const wave = Math.sin((i / METER_BARS) * Math.PI);
        const height = 4 + wave * level * 20 + (i % 3) * 1.5;
        return (
          <span
            key={i}
            className="w-[3px] rounded-full bg-neutral-800/60 transition-[height] duration-75 [&:nth-child(4n)]:bg-[#0020d7]"
            style={{ height }}
          />
        );
      })}
    </div>
  );
}

export default function JarvisAssistant() {
  const { isOpen, closeJarvis, messages, addMessage, isThinking, setThinking, clearHistory, pendingQuestion, clearPendingQuestion } = useJarvisStore();
  const pathname = usePathname();
  const [input, setInput] = useState("");
  const [intent, setIntent] = useState<AssistantIntent>("none");
  const [serverFollowUps, setServerFollowUps] = useState<string[]>([]);
  const [extras, setExtras] = useState<ReplyExtras>(NO_EXTRAS);
  const [projects, setProjects] = useState<ProjectPreview[]>([]);
  const [isMounted, setIsMounted] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const threadRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<AbortController | null>(null);
  const reduceMotion = useReducedMotion();
  const { isSpeaking, failed, speak, cancel: cancelSpeech } = useSpeech(isMuted);
  const [chatError, setChatError] = useState<ChatError | null>(null);

  useEffect(() => setIsMounted(true), []);

  useEffect(() => {
    if (!isOpen) return;
    fetch("/api/projects")
      .then((r) => {
        if (!r.ok) throw new Error(`Projects request failed (${r.status})`);
        return r.json();
      })
      .then((d: unknown) => Array.isArray(d) && setProjects(d as ProjectPreview[]))
      .catch((error: unknown) => {
        // Only the project cards are lost; the chat still works.
        console.warn("Agent project previews unavailable:", error);
        setProjects([]);
      });
  }, [isOpen]);

  const dropPendingReply = useCallback(() => {
    requestRef.current?.abort();
    requestRef.current = null;
    setThinking(false);
  }, [setThinking]);

  useEffect(() => {
    if (isOpen) return;
    dropPendingReply();
    cancelSpeech();
  }, [isOpen, dropPendingReply, cancelSpeech]);

  useEffect(() => {
    threadRef.current?.scrollTo({ top: threadRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isThinking]);

  const send = useCallback(
    async (raw: string, { isRetry = false, spoken = false } = {}) => {
      const text = raw.trim();
      if (!text || isThinking) return;
      setInput("");
      if (typeof unlockAudio === "function") unlockAudio();
      cancelSpeech();
      setChatError(null);
      setExtras(NO_EXTRAS);
      // A retry answers the question already in the thread instead of adding it again.
      const thread = useJarvisStore.getState().messages;
      const turns = isRetry
        ? thread.slice(0, thread.map((m) => m.role).lastIndexOf("user") + 1)
        : [...thread, { role: "user" as const, content: text }];
      // Questions that never got an answer are left out, so roles keep alternating.
      const history = turns.filter((m, i) => !(m.role === "user" && turns[i + 1]?.role === "user"));
      if (!isRetry) addMessage(text, "user");
      setThinking(true);
      const request = new AbortController();
      requestRef.current = request;
      const timeout = setTimeout(() => request.abort(), CHAT_TIMEOUT_MS);
      try {
        const res = await fetch("/api/jarvis/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history, currentIntent: intent }),
          signal: request.signal,
        });
        const data = (await res.json().catch(() => ({}))) as ChatResponse;
        if (requestRef.current !== request) return;
        // The server sends a friendly `text` even for refusals and rate limits.
        const reply = data.text?.trim();
        if (!reply || res.status >= 500) {
          console.warn(`Agent chat failed with status ${res.status}`);
          setIntent("none");
          setChatError(res.status === 403 ? "blocked" : "server");
          return;
        }
        addMessage(reply, "assistant");
        setExtras({ actions: Array.isArray(data.actions) ? data.actions : [], turnId: data.turnId });
        setIntent(res.ok && !data.blocked ? ((data.intent as AssistantIntent) ?? "none") : "none");
        setServerFollowUps(Array.isArray(data.followUps) ? data.followUps : []);
        if (spoken) speak(reply, data.speech);
      } catch (error) {
        // Closed or reset while waiting: nothing to report.
        if (requestRef.current !== request) return;
        console.warn("Agent chat request failed:", error);
        setIntent("none");
        setChatError("offline");
      } finally {
        clearTimeout(timeout);
        if (requestRef.current === request) {
          requestRef.current = null;
          setThinking(false);
        }
      }
    },
    [isThinking, cancelSpeech, addMessage, setThinking, intent, speak]
  );

  const voice = useVoiceInput(isOpen, (text) => void send(text, { spoken: true }));
  const stopVoice = voice.stop;

  const handleClose = useCallback(() => {
    stopVoice();
    cancelSpeech();
    closeJarvis();
  }, [stopVoice, cancelSpeech, closeJarvis]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && handleClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, handleClose]);

  useAgentDock(isOpen, handleClose);
  useScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen || !pendingQuestion || isThinking) return;
    clearPendingQuestion();
    void send(pendingQuestion);
  }, [isOpen, pendingQuestion, isThinking, clearPendingQuestion, send]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void send(input);
  };

  const handleReset = () => {
    dropPendingReply();
    cancelSpeech();
    clearHistory();
    setIntent("none");
    setServerFollowUps([]);
    setExtras(NO_EXTRAS);
    setChatError(null);
    voice.clearError();
  };

  if (!isOpen || !isMounted) return null;

  const hasConversation = messages.some((m) => m.role === "user");
  const lastAssistantIndex = messages.map((m) => m.role).lastIndexOf("assistant");
  const isActive = voice.isListening || isThinking || isSpeaking;
  const status = voice.isListening ? "Listening" : isThinking ? "Thinking" : isSpeaking ? "Speaking" : "Online";

  const followUps =
    serverFollowUps.length > 0
      ? serverFollowUps
      : followUpQuestions(intent, messages.filter((m) => m.role === "user").map((m) => m.content));

  const lastQuestion = [...messages].reverse().find((m) => m.role === "user")?.content;
  const notice = voice.error
    ? { message: voice.error, actionLabel: "Try again", onAction: voice.toggle, onDismiss: voice.clearError }
    : chatError && lastQuestion
      ? {
          message: CHAT_ERRORS[chatError],
          actionLabel: chatError === "blocked" ? "Reload" : "Retry",
          onAction: chatError === "blocked" ? () => window.location.reload() : () => void send(lastQuestion, { isRetry: true }),
          onDismiss: () => setChatError(null),
        }
      : failed
        ? { message: "The voice couldn't play. The reply is written above.", actionLabel: "Play again", onAction: () => speak(failed.text, failed.signed), onDismiss: cancelSpeech }
        : null;

  return createPortal(
    <AnimatePresence>
      <div key="agent-layer" className="fixed inset-0 z-[200] pointer-events-none">
        {/* Mobile backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="pointer-events-auto fixed inset-0 bg-black/25 backdrop-blur-[2px] touch-none sm:hidden"
          aria-hidden
        />

        <motion.div
          key="agent"
          role="dialog"
          aria-modal="false"
          aria-label="Abin's AI assistant"
          initial={{ opacity: 0, y: 28, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 28, scale: 0.97 }}
          transition={{ type: "spring", stiffness: 280, damping: 28 }}
          style={{ transformOrigin: "bottom right" }}
          className="agent-shell pointer-events-auto fixed inset-x-0 bottom-0 flex h-[88dvh] flex-col text-neutral-900 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:h-[min(84dvh,700px)] sm:w-[440px]"
        >
          {/* Full-body caricature leaning on the popup, desktop only */}
          <motion.div
            aria-hidden
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 140, damping: 20 }}
            className="pointer-events-none absolute -left-[114px] bottom-0 hidden w-[124px] lg:block"
          >
            <Image
              src="/characters/abin-full-560.webp"
              alt=""
              width={337}
              height={560}
              className="h-auto w-full drop-shadow-[0_10px_18px_rgba(0,0,0,0.18)]"
            />
          </motion.div>

          <BorderBeam
            size="md"
            colorVariant="ocean"
            theme="light"
            active={isThinking || voice.isListening || isSpeaking}
            borderRadius={28}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="agent-panel relative flex min-h-0 flex-1 flex-col overflow-clip rounded-t-[28px] border border-black/[0.08] bg-white shadow-[0_30px_80px_rgba(0,32,215,0.16)] sm:rounded-[28px]">
              {/* Atmosphere: dotted grid & soft horizon */}
              <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-t-[28px] sm:rounded-[28px]">
                <div className="absolute inset-0 opacity-45 [background-image:radial-gradient(rgba(0,0,0,0.09)_1px,transparent_1px)] [background-size:18px_18px] [mask-image:radial-gradient(ellipse_at_50%_25%,black_5%,transparent_65%)]" />
                <div className="absolute -bottom-[45%] left-1/2 h-[70%] w-[180%] -translate-x-1/2 rounded-[100%] bg-[radial-gradient(ellipse_at_top,rgba(0,32,215,0.1),transparent_60%)]" />
                <div className="agent-grain absolute inset-0 opacity-[0.03] mix-blend-multiply" />
              </div>

              {/* Mobile grab handle */}
              <div className="relative z-10 flex justify-center pt-2.5 sm:hidden" aria-hidden>
                <span className="h-1 w-10 rounded-full bg-black/15" />
              </div>

              {/* Header */}
              <header className="relative z-10 flex items-center justify-between border-b border-black/[0.06] px-4 py-3 sm:pt-4">
                <div className="flex items-center gap-1.5">
                  <Button isIconOnly size="sm" variant="secondary" aria-label="Reset conversation" onPress={handleReset} className="agent-icon-btn">
                    <RotateCcw size={15} />
                  </Button>
                  <Button
                    isIconOnly
                    size="sm"
                    variant="secondary"
                    aria-label={isMuted ? "Unmute voice replies" : "Mute voice replies"}
                    onPress={() => {
                      if (!isMuted) cancelSpeech();
                      setIsMuted((prev) => !prev);
                    }}
                    className="agent-icon-btn"
                  >
                    {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                  </Button>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold tracking-tight text-neutral-900">Abin&apos;s AI</span>
                  <Chip size="sm" variant="secondary" className="agent-status-chip">
                    <span className={`inline-block h-1.5 w-1.5 rounded-full ${isActive ? "animate-pulse bg-[#0020d7]" : "bg-emerald-500"}`} />
                    {status}
                  </Chip>
                </div>

                <Button isIconOnly size="sm" variant="secondary" aria-label="Close agent" onPress={handleClose} className="agent-icon-btn">
                  <X size={16} />
                </Button>
              </header>

              {/* Stage */}
              <section aria-label="Conversation" className="relative z-10 flex min-h-0 w-full flex-1 flex-col px-4">
                {!hasConversation ? (
                  <div className="scrollbar-hide flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto overscroll-contain py-4 text-center">
                    <motion.div
                      initial={reduceMotion ? false : { scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: "spring", stiffness: 220, damping: 22 }}
                      className="relative flex h-32 w-32 items-center justify-center rounded-full bg-[#0020d7]/[0.04] ring-1 ring-[#0020d7]/10"
                    >
                      <BotAvatar
                        type="droid"
                        color="#0020d7"
                        state={isActive ? "working" : "default"}
                        size={108}
                        aria-label="Abin's AI avatar"
                      />
                    </motion.div>

                    <h2 className="mt-5 text-2xl font-semibold leading-tight tracking-tight text-neutral-950">
                      Hi, I&apos;m Abin&apos;s AI.
                      <br />
                      <span className="font-normal text-neutral-500">Ask anything about </span>
                      <span className="font-serif font-medium text-[#0020d7]">his work.</span>
                    </h2>
                    <p className="mt-2.5 max-w-[20rem] text-sm leading-relaxed text-neutral-500">
                      Projects, tech stack, design process, or booking a call. Type or tap the mic.
                    </p>

                    <div className="mt-6 grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
                      {starterQuestions(pathname).map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => void send(s)}
                          className="group flex min-h-11 items-center justify-between gap-2 rounded-2xl border border-black/[0.08] bg-white/85 px-3.5 py-2.5 text-left text-xs font-medium text-neutral-700 transition-all hover:border-[#0020d7]/35 hover:bg-[#f5f7ff] hover:text-[#0020d7] active:scale-[0.98]"
                        >
                          <span className="line-clamp-2">{s}</span>
                          <ArrowUpRight size={14} className="shrink-0 text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0020d7]" />
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div ref={threadRef} className="scrollbar-hide min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain py-4">
                    {messages.map((m, i) =>
                      m.role === "user" ? (
                        <motion.div
                          key={m.timestamp + i}
                          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.25 }}
                          className="flex justify-end"
                        >
                          <p className="max-w-[82%] rounded-2xl rounded-br-sm bg-[#0020d7] px-4 py-2.5 text-sm leading-relaxed text-white shadow-[0_8px_20px_rgba(0,32,215,0.22)]">
                            {m.content}
                          </p>
                        </motion.div>
                      ) : (
                        <motion.div
                          key={m.timestamp + i}
                          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3 }}
                          className="flex items-start gap-2.5"
                        >
                          <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0020d7]/[0.06] ring-1 ring-[#0020d7]/15">
                            <BotAvatar
                              type="droid"
                              color="#0020d7"
                              state={i === lastAssistantIndex && isSpeaking ? "working" : "default"}
                              size={24}
                              aria-hidden
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className={`whitespace-pre-line leading-relaxed ${i === lastAssistantIndex ? "text-[14.5px] text-neutral-800 sm:text-[15px]" : "text-sm text-neutral-500"}`}>
                              <RichText text={m.content} />
                            </p>
                            {i === lastAssistantIndex && extras.actions.length > 0 ? <AgentActionCards key={m.timestamp} actions={extras.actions} /> : null}
                            {i === lastAssistantIndex && extras.actions.length === 0 ? <AgentIntentPanel intent={intent} projects={projects} /> : null}
                            {i === lastAssistantIndex && extras.turnId ? <AgentFeedback key={extras.turnId} turnId={extras.turnId} question={lastQuestion ?? ""} /> : null}
                          </div>
                        </motion.div>
                      )
                    )}
                    {isThinking && (
                      <div className="flex items-center gap-2.5 text-sm text-neutral-500">
                        <ThinkingOrb state="searching" size={20} theme="light" color="#0020d7" aria-label="Thinking" />
                        <span className="agent-shimmer text-xs font-medium">Thinking…</span>
                      </div>
                    )}
                  </div>
                )}
              </section>

              {/* Composer */}
              <footer className="relative z-10 w-full border-t border-black/[0.06] bg-white/80 px-3 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md">
                {hasConversation && !isThinking && followUps.length > 0 ? (
                  <div role="group" aria-label="Keep going" className="scrollbar-hide mb-2.5 flex gap-1.5 overflow-x-auto">
                    {followUps.map((question) => (
                      <Button key={question} size="sm" variant="secondary" className="agent-suggestion shrink-0 text-xs" onPress={() => void send(question)}>
                        {question}
                      </Button>
                    ))}
                  </div>
                ) : null}
                {notice ? <AgentNotice {...notice} /> : null}
                <form onSubmit={handleSubmit} className="flex items-center gap-2">
                  <VoiceBeam
                    type="default"
                    theme="light"
                    colorVariant="ocean"
                    active={voice.isListening || isThinking || isSpeaking}
                    level={voice.isListening ? voice.level : isThinking || isSpeaking ? 0.4 : 0}
                    className="min-w-0 flex-1 rounded-full"
                  >
                    <div className="agent-composer flex h-12 min-w-0 flex-1 items-center gap-1.5 rounded-full border border-black/[0.08] bg-[#f6f7fb] pl-1.5 pr-2">
                      <Button
                        isIconOnly
                        size="sm"
                        variant={voice.isListening ? "primary" : "ghost"}
                        aria-label={voice.isListening ? "Stop listening" : "Talk to the agent"}
                        aria-pressed={voice.isListening}
                        isDisabled={!voice.isSupported}
                        onPress={voice.toggle}
                        className="agent-mic"
                      >
                        {voice.isListening ? <Square size={13} /> : <Mic size={17} />}
                      </Button>
                      {voice.isListening ? (
                        <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                          <span className="truncate text-sm text-neutral-500">{voice.transcript || "Listening…"}</span>
                          <VoiceMeter level={voice.level} />
                        </div>
                      ) : (
                        <Input
                          aria-label="Message"
                          value={input}
                          onChange={(e) => setInput(e.target.value)}
                          placeholder="Ask anything about Abin…"
                          maxLength={MAX_INPUT_CHARS}
                          autoFocus
                          className="agent-input min-w-0 flex-1"
                        />
                      )}
                    </div>
                  </VoiceBeam>
                  <Button
                    type="submit"
                    isIconOnly
                    variant="primary"
                    aria-label="Send message"
                    isDisabled={isThinking || !input.trim()}
                    className="agent-send"
                  >
                    <ArrowUp size={18} />
                  </Button>
                </form>
                <p className="mt-2 text-center text-[11px] leading-snug text-neutral-500">AI can make mistakes. Questions it can&apos;t answer or that you rate badly are saved to improve it.</p>
              </footer>
            </div>
          </BorderBeam>
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
}
