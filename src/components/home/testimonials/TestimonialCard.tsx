import { ArrowUpRight, Plus, Star } from "lucide-react";
import type { SiteCopyTestimonial as Testimonial } from "@/types/site-copy";
import { CAPTION, LABEL } from "@/lib/typography";
import { cn } from "@/lib/utils";

export const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--story-act-blue)]";

/** System serif: no font file is loaded for quotes. */
const QUOTE = "text-pretty font-[family-name:var(--testimonial-quote-font)] text-lg leading-[1.3] text-black md:text-xl";
const AVATAR = "flex h-9 w-9 shrink-0 items-center justify-center rounded-full";
const MAX_STARS = 5;

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function companyLabel(item: Testimonial): string {
  if (item.company) return item.company;
  const parts = item.role.split(/,|\bat\s+|\bof\s+/i);
  return parts[parts.length - 1]?.trim() || "Client";
}

function StarRow({ count }: { count: number }) {
  return (
    <div className="flex items-center gap-0.5" role="img" aria-label={count > 0 ? `${count} out of ${MAX_STARS} stars` : "Not rated yet"}>
      {Array.from({ length: MAX_STARS }, (_, i) => (
        <Star
          key={i}
          aria-hidden
          strokeWidth={0}
          className={cn("h-3 w-3 shrink-0", i < count ? "fill-[var(--testimonial-star)]" : "fill-black/10")}
        />
      ))}
    </div>
  );
}

function CardHeader({ label, stars }: { label: string; stars: number }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm text-black">{label}</span>
      <StarRow count={stars} />
    </div>
  );
}

interface QuoteCardProps {
  item: Testimonial;
  isActive: boolean;
}

export function QuoteCard({ item, isActive }: QuoteCardProps) {
  const rating = Math.max(1, Math.min(MAX_STARS, Math.round(item.rating ?? MAX_STARS)));
  return (
    <>
      <div className="flex flex-col gap-4">
        <CardHeader label={companyLabel(item)} stars={rating} />
        <blockquote className={QUOTE}>&ldquo;{item.quote}&rdquo;</blockquote>
      </div>
      <div className="mt-6 flex items-center justify-between gap-3 border-t border-black/10 pt-4">
        <div className="flex items-center gap-3">
          <span aria-hidden className={cn(AVATAR, CAPTION, "bg-[var(--color-indigo)] text-white")}>
            {getInitials(item.name)}
          </span>
          <div className="flex flex-col">
            <span className="text-sm text-black">{item.name}</span>
            <span className="text-sm text-black/55">{item.role}</span>
          </div>
        </div>
        {item.link && isActive ? (
          <a href={item.link} target="_blank" rel="noopener noreferrer" aria-label={`Source for ${item.name}`} className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-black/55 hover:text-[var(--story-act-blue)]", FOCUS)}>
            <ArrowUpRight aria-hidden className="h-4 w-4" />
          </a>
        ) : null}
      </div>
    </>
  );
}

interface OpenSlotCardProps {
  prompt: string;
  href: string;
  isActive: boolean;
}

/** An unfilled card: an invitation, never a stand-in testimonial. */
export function OpenSlotCard({ prompt, href, isActive }: OpenSlotCardProps) {
  return (
    <>
      <div className="flex flex-col gap-4">
        <CardHeader label="Open slot" stars={0} />
        <p className={QUOTE}>{prompt}</p>
      </div>
      <div className="mt-6 flex items-center gap-3 border-t border-black/10 pt-4">
        <span aria-hidden className={cn(AVATAR, "border border-dashed border-black/25 text-black/55")}>
          <Plus className="h-4 w-4" />
        </span>
        <a href={href} tabIndex={isActive ? 0 : -1} className={cn(LABEL, "inline-flex min-h-11 items-center gap-1.5 text-black hover:text-[var(--story-act-blue)]", FOCUS)}>
          Send a testimonial <ArrowUpRight aria-hidden className="h-4 w-4" />
        </a>
      </div>
    </>
  );
}
