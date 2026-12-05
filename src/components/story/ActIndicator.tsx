"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ACT_TONES, STORY_ACTS, type StoryAct } from "./acts";
import { playUiSound } from "@/lib/ui-sound";

const EASE = [0.22, 1, 0.36, 1] as const;
/** A section becomes "current" when it crosses the middle band of the viewport. */
const OBSERVER_MARGIN = "-45% 0px -50% 0px";

function useCurrentAct(): StoryAct {
  const [current, setCurrent] = useState<StoryAct>(STORY_ACTS[0]);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-act]"));
    if (sections.length === 0) return;

    const inBand = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const number = entry.target.getAttribute("data-act");
          if (!number) return;
          if (entry.isIntersecting) inBand.add(number);
          else inBand.delete(number);
        });
        // Several can arrive at once after a jump: the latest act in the band wins.
        const latest = [...inBand].sort().at(-1);
        const act = STORY_ACTS.find((item) => item.number === latest);
        if (act) setCurrent(act);
      },
      { rootMargin: OBSERVER_MARGIN }
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return current;
}

/** The pill is always ink, so light/dark act colours need a visible stand-in. */
function indicatorDotColor(act: StoryAct): string {
  if (act.tone === "ink" || act.tone === "night") return "var(--story-act-sky)";
  if (act.tone === "paper" || act.tone === "canvas") return "var(--story-act-blue)";
  return ACT_TONES[act.tone].background;
}

/**
 * The page-turn marker: shows which act the visitor is reading. Changes act
 * with a small slide (and a "page" sound when sounds are on).
 */
export default function ActIndicator() {
  const act = useCurrentAct();
  const reduceMotion = useReducedMotion();
  const previousAct = useRef(act.number);

  useEffect(() => {
    if (previousAct.current === act.number) return;
    previousAct.current = act.number;
    playUiSound("page");
  }, [act.number]);

  return (
    <div className="pointer-events-none fixed left-3 top-3 z-[105] flex items-center gap-2 md:bottom-6 md:left-6 md:top-auto">
      <div
        aria-label={`Reading act ${act.number}: ${act.title}`}
        className="pointer-events-auto flex h-11 items-center gap-2.5 overflow-hidden rounded-full py-1 pl-3 pr-4 shadow-[0_12px_32px_rgba(0,0,0,0.12)] transition-colors duration-500"
        style={{ background: "var(--story-act-ink)", color: "#ffffff" }}
      >
        <span
          aria-hidden
          className="h-2 w-2 shrink-0 rounded-full transition-colors duration-500"
          style={{ background: indicatorDotColor(act) }}
        />
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/60">Act {act.number}</span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={act.number}
            initial={reduceMotion ? false : { y: "110%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { y: "-110%", opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="whitespace-nowrap text-sm font-semibold"
          >
            {act.title}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}
