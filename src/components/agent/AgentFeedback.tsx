"use client";

import { useState } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";

interface AgentFeedbackProps {
  turnId: string;
  question: string;
}

type Rating = 1 | -1;
type FeedbackState = "idle" | "saving" | "saved" | "failed";

const buttonClass =
  "inline-flex h-11 w-11 items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-[#0020d7]/[0.06] hover:text-[#0020d7] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0020d7] disabled:opacity-50";

/** Lets a visitor rate the latest reply. A thumbs down sends the question to Abin's review list. */
export default function AgentFeedback({ turnId, question }: AgentFeedbackProps) {
  const [state, setState] = useState<FeedbackState>("idle");

  async function rate(rating: Rating): Promise<void> {
    setState("saving");
    try {
      const response = await fetch("/api/jarvis/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ turnId, rating, question }),
      });
      if (!response.ok) throw new Error(`Feedback request failed (${response.status})`);
      setState("saved");
    } catch (error) {
      console.warn("Agent feedback failed:", error);
      setState("failed");
    }
  }

  if (state === "saved") return <p role="status" className="mt-2 text-xs text-neutral-500">Thanks, that helps.</p>;

  return (
    <div className="-ml-3 mt-1 flex items-center" role="group" aria-label="Rate this answer">
      <button type="button" className={buttonClass} disabled={state === "saving"} aria-label="Good answer" onClick={() => void rate(1)}>
        <ThumbsUp size={15} aria-hidden />
      </button>
      <button type="button" className={buttonClass} disabled={state === "saving"} aria-label="Bad answer" onClick={() => void rate(-1)}>
        <ThumbsDown size={15} aria-hidden />
      </button>
      {state === "failed" ? <span role="alert" className="text-xs text-neutral-600">That didn&apos;t save.</span> : null}
    </div>
  );
}
