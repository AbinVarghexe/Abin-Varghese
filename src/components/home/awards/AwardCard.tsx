'use client';

import { useEffect, useState } from 'react';
import { motion, useReducedMotion, type PanInfo } from 'framer-motion';
import { ArrowUpRight, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { SiteCopyReviewItem } from '@/types/site-copy';
import { ITEM_TITLE } from "@/lib/typography";

export type AwardItem = SiteCopyReviewItem & {
  date?: string;
  link?: string;
};

const NOISE = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`;

function PaperClip() {
  return (
    <svg aria-hidden width="40" height="80" viewBox="0 0 40 80" fill="none" className="absolute -left-4 -top-8 z-50 rotate-12 drop-shadow-md">
      <path d="M12 25V55C12 60.5228 16.4772 65 22 65C27.5228 65 32 60.5228 32 55V15C32 9.47715 27.5228 5 22 5C16.4772 5 12 9.47715 12 15V50C12 52.7614 14.2386 55 17 55C19.7614 55 22 52.7614 22 50V25" stroke="var(--story-act-blue)" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

/** Blank lines and single breaks in the admin text both start a new paragraph. */
function toParagraphs(content: string): string[] {
  return content.split(/\n+/).map((line) => line.trim()).filter(Boolean);
}

/** Only web links are rendered; anything else from the CMS is ignored. */
function webLink(link: string | undefined): string | undefined {
  return link && /^https?:\/\//i.test(link) ? link : undefined;
}

interface AwardCardProps {
  item: AwardItem;
  /** Distance from the top of the stack: 0 is in front, negative has been dealt away. */
  position: number;
  total: number;
  /** False until the stack has scrolled into view. */
  isDealt: boolean;
  /** True while the entrance is playing. */
  isDealing: boolean;
  /** Opens the pile a little while someone is looking at it. */
  isSpread: boolean;
  onAdvance: () => void;
}

export default function AwardCard({ item, position, total, isDealt, isDealing, isSpread, onAdvance }: AwardCardProps) {
  const reduceMotion = useReducedMotion();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, []);

  const isTop = position === 0;
  const depth = Math.abs(position);
  const spread = isSpread ? 1.6 : 1;
  const xStep = isMobile ? 12 : 40;
  const link = webLink(item.link);
  const meta = [item.designation, item.date?.match(/\d{4}/)?.[0]].filter(Boolean).join(' · ');

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 55 || Math.abs(info.velocity.x) > 300) {
      onAdvance();
    }
  };

  return (
    <motion.article
      initial={false}
      drag={isTop && !reduceMotion ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.22}
      onDragEnd={isTop ? handleDragEnd : undefined}
      whileTap={isTop && !reduceMotion ? { scale: 0.98 } : undefined}
      // Waits below the pile, then the back cards land first
      animate={{
        scale: isDealt ? 1 - depth * 0.05 : 0.9,
        x: isDealt ? position * xStep * spread : 0,
        y: isDealt ? position * 10 - (isTop && isSpread ? 10 : 0) : 120,
        rotate: isDealt ? position * -2 * spread : 8,
        opacity: !isDealt || position < 0 ? 0 : 1,
        zIndex: total - depth,
      }}
      transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 26, delay: isDealing ? Math.max(0, total - 1 - depth) * 0.14 : 0 }}
      onClick={isTop ? onAdvance : undefined}
      aria-hidden={!isTop}
      inert={!isTop}
      className={cn(
        'relative flex min-h-[340px] w-[92%] max-w-[560px] flex-col justify-between gap-6 rounded-md border border-black/10 bg-[var(--story-act-canvas)] px-6 py-7 shadow-[0_10px_40px_rgba(0,0,0,0.08)] [grid-area:1/1] select-none md:min-h-[400px] md:gap-8 md:px-12 md:py-10',
        isTop ? 'cursor-grab active:cursor-grabbing md:cursor-pointer' : 'pointer-events-none',
      )}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 rounded-md opacity-[0.03] mix-blend-multiply" style={{ backgroundImage: NOISE }} />
      {isTop ? <PaperClip /> : null}

      <div className="relative flex grow flex-col items-center justify-center gap-6">
        {item.rating > 0 ? (
          <div role="img" aria-label="Featured award" className="flex gap-1.5">
            {Array.from({ length: item.rating }, (_, index) => (
              <Star key={index} aria-hidden className="h-5 w-5 fill-[var(--story-act-blue)] text-[var(--story-act-blue)]" />
            ))}
          </div>
        ) : null}
        <div className="flex max-w-[28rem] flex-col gap-3">
          {toParagraphs(item.content).map((paragraph) => (
            <p key={paragraph} className="text-pretty text-center text-base leading-relaxed text-black/80">{paragraph}</p>
          ))}
        </div>
      </div>

      <div className="relative flex flex-col items-end gap-1 border-t border-black/10 pt-4 text-right">
        <h3 className={ITEM_TITLE}>{item.name}</h3>
        {meta ? <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-black/55">{meta}</span> : null}
        {link ? (
          <a href={link} target="_blank" rel="noopener noreferrer" onClick={(event) => event.stopPropagation()} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-black hover:text-[var(--story-act-blue)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--story-act-blue)]">
            See the announcement <ArrowUpRight aria-hidden className="h-4 w-4" />
          </a>
        ) : null}
      </div>
    </motion.article>
  );
}
