"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, Calendar, Check, Send } from "lucide-react";
import { useJarvisStore } from "@/store/useJarvisStore";
import type { AgentAction } from "@/lib/agent/tools";
import { openBooking } from "./openBooking";

interface AgentActionCardsProps {
  actions: readonly AgentAction[];
}

type SendState = "idle" | "sending" | "sent" | "failed";

const MIN_MESSAGE_CHARS = 10;
const cardClass = "rounded-3xl border border-black/[0.07] bg-[#f5f7ff] p-4";
const fieldClass =
  "w-full rounded-xl border border-black/[0.12] bg-white px-3 py-2.5 text-base text-neutral-900 placeholder:text-neutral-500 focus-visible:border-[#0020d7] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0020d7]/40 sm:text-sm";
const buttonClass =
  "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0020d7] px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0020d7] disabled:opacity-50";

function MessageForm({ draft }: { draft: string }) {
  const [state, setState] = useState<SendState>("idle");

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setState("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.get("name"), email: form.get("email"), subject: "Sent from the AI assistant", message: form.get("message") }),
      });
      if (!response.ok) throw new Error(`Contact request failed (${response.status})`);
      setState("sent");
    } catch (error) {
      console.warn("Agent message form failed:", error);
      setState("failed");
    }
  }

  if (state === "sent") {
    return (
      <p role="status" className={`${cardClass} flex items-center gap-2 text-sm text-neutral-800`}>
        <Check size={16} className="shrink-0 text-[#0020d7]" aria-hidden />
        Sent. Abin will reply by email.
      </p>
    );
  }

  return (
    <form onSubmit={(event) => void submit(event)} className={`${cardClass} flex flex-col gap-2.5`}>
      <p className="text-sm font-semibold text-neutral-900">Message Abin</p>
      <input name="name" required maxLength={100} autoComplete="name" aria-label="Your name" placeholder="Your name" className={fieldClass} />
      <input name="email" type="email" required autoComplete="email" aria-label="Your email" placeholder="Your email" className={fieldClass} />
      <textarea name="message" required minLength={MIN_MESSAGE_CHARS} maxLength={5000} rows={4} defaultValue={draft} aria-label="Your message" placeholder="What would you like to tell him?" className={`${fieldClass} resize-none`} />
      {state === "failed" ? <p role="alert" className="text-sm text-red-700">That didn&apos;t send. Try again, or book a call instead.</p> : null}
      <button type="submit" disabled={state === "sending"} className={buttonClass}>
        <Send size={15} aria-hidden />
        {state === "sending" ? "Sending…" : "Send to Abin"}
      </button>
    </form>
  );
}

/** What the agent's tools put under its reply. The visitor always does the sending and booking. */
export default function AgentActionCards({ actions }: AgentActionCardsProps) {
  const closeJarvis = useJarvisStore((state) => state.closeJarvis);

  return (
    <div className="mt-4 flex flex-col gap-3">
      {actions.map((action) => {
        if (action.type === "draft_message") return <MessageForm key={action.type} draft={action.message} />;
        if (action.type === "book_call") {
          return (
            <button
              key={action.type}
              type="button"
              className={buttonClass}
              onClick={() => {
                closeJarvis();
                void openBooking();
              }}
            >
              <Calendar size={15} aria-hidden />
              Book a 15-min call
            </button>
          );
        }
        return (
          <Link
            key={action.type}
            href={action.url}
            onClick={closeJarvis}
            className={`${cardClass} group flex items-start justify-between gap-3 transition-colors hover:border-[#0020d7]/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0020d7]`}
          >
            <span className="min-w-0">
              <span className="block text-base font-medium text-neutral-900">{action.title}</span>
              {action.summary ? <span className="mt-1 block text-sm leading-relaxed text-neutral-600">{action.summary}</span> : null}
            </span>
            <ArrowUpRight size={16} className="mt-1 shrink-0 text-neutral-400 transition-colors group-hover:text-[#0020d7]" aria-hidden />
          </Link>
        );
      })}
    </div>
  );
}
