"use client";

import { MessageCircle } from "lucide-react";
import { useJarvisStore } from "@/store/useJarvisStore";

interface AskAgentButtonProps {
  question: string;
  label: string;
}

/** Opens the agent and asks `question` for the visitor, so a page can hand over its own context. */
export default function AskAgentButton({ question, label }: AskAgentButtonProps) {
  const askJarvis = useJarvisStore((state) => state.askJarvis);
  return (
    <button
      type="button"
      onClick={() => askJarvis(question)}
      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-black/10 bg-white px-5 text-sm font-medium text-black hover:border-[var(--story-act-blue)] hover:text-[var(--story-act-blue)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--story-act-blue)]"
    >
      <MessageCircle aria-hidden className="h-4 w-4" />
      {label}
    </button>
  );
}
