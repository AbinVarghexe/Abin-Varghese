import { TriangleAlert, X } from "lucide-react";

export interface AgentNoticeProps {
  message: string;
  actionLabel: string;
  onAction: () => void;
  onDismiss: () => void;
}

/** An error above the composer, with the one thing the visitor can do about it. */
export default function AgentNotice({ message, actionLabel, onAction, onDismiss }: AgentNoticeProps) {
  return (
    <div role="alert" className="mb-2.5 flex items-center gap-2 rounded-2xl border border-black/[0.08] bg-[#f6f7fb] py-1 pl-3 pr-1 text-xs text-neutral-700">
      <TriangleAlert size={15} aria-hidden className="shrink-0 text-[#0020d7]" />
      <p className="min-w-0 flex-1 py-1.5 leading-snug">{message}</p>
      <button type="button" onClick={onAction} className="min-h-11 shrink-0 rounded-full px-3 font-semibold text-[#0020d7] hover:bg-[#0020d7]/[0.06] focus-visible:outline-2 focus-visible:outline-[#0020d7]">
        {actionLabel}
      </button>
      <button type="button" onClick={onDismiss} aria-label="Dismiss error" className="flex h-11 w-9 shrink-0 items-center justify-center rounded-full text-neutral-500 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-[#0020d7]">
        <X size={14} />
      </button>
    </div>
  );
}
