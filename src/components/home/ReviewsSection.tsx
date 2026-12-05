'use client';

import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useDealIn } from '@/components/effects/useDealIn';
import AwardBackdrop from '@/components/home/awards/AwardBackdrop';
import AwardCard, { type AwardItem } from '@/components/home/awards/AwardCard';
import { splitAccentHeading } from '@/lib/accent-heading';
import { BODY, SECTION_TITLE, TITLE_ACCENT } from "@/lib/typography";

export type { AwardItem };

interface ReviewsSectionProps {
  heading: string;
  intro: string;
  items: AwardItem[];
}

/** Long enough to read a card before the next one is dealt. */
const ADVANCE_MS = 7000;
const ARROW = 'flex h-12 w-12 items-center justify-center rounded-full border border-black/10 bg-white text-black shadow-sm transition-all duration-150 hover:bg-black hover:text-white active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--story-act-blue)]';

/** Awards as a stack of paper-clipped cards that deals itself, and pauses while being read. */
export default function ReviewsSection({ heading, intro, items }: ReviewsSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const reduceMotion = useReducedMotion();
  const { isDealt, isDealing, deal } = useDealIn();
  const count = items.length;

  useEffect(() => {
    if (isPaused || reduceMotion || count <= 1) return;
    const timer = setTimeout(() => setActiveIndex((index) => (index + 1) % count), ADVANCE_MS);
    return () => clearTimeout(timer);
  }, [activeIndex, isPaused, reduceMotion, count]);

  if (count === 0) return null;

  const current = Math.min(activeIndex, count - 1);
  const step = (delta: number) => setActiveIndex((current + delta + count) % count);
  const title = splitAccentHeading(heading);

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="relative z-20 overflow-hidden px-5 py-8 md:px-8 md:py-24">
      <AwardBackdrop />
      <div className="relative mx-auto flex w-full max-w-[1200px] flex-col gap-8 md:gap-12">
        <div className="flex flex-col items-center gap-3 text-center">
          <h2 id="reviews-title" className={SECTION_TITLE}>
            {title.before}
            {title.accent ? <span className={TITLE_ACCENT}>{title.accent}</span> : null}
            {title.after}
          </h2>
          <p className={`${BODY} max-w-[46rem]`}>{intro}</p>
        </div>

        <div
          className="flex flex-col items-center gap-8"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={() => setIsPaused(false)}
        >
          <motion.div onViewportEnter={deal} viewport={{ once: true, amount: 0.4 }} className="grid w-full max-w-[650px] justify-items-center py-8">
            {items.map((item, index) => (
              <AwardCard key={item.id} item={item} position={index - current} total={count} isDealt={isDealt} isDealing={isDealing} isSpread={isPaused} onAdvance={() => step(1)} />
            ))}
          </motion.div>
          {count > 1 ? (
            <div className="flex items-center gap-6">
              <button type="button" onClick={() => step(-1)} aria-label="Previous award" className={ARROW}>
                <ChevronLeft aria-hidden className="h-5 w-5" />
              </button>
              <span aria-live="polite" className="font-mono text-[11px] uppercase tracking-[0.14em] text-black/55">
                {current + 1} / {count}
              </span>
              <button type="button" onClick={() => step(1)} aria-label="Next award" className={ARROW}>
                <ChevronRight aria-hidden className="h-5 w-5" />
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
