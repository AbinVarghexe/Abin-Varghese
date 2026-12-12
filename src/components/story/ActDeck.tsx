"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Hand, PenTool, Rocket, Sparkles, Trophy, Wrench, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { ACT_COUNT, ACT_TONES, STORY_ACTS, actAnchorId, type StoryAct } from "./acts";

const EASE = [0.22, 1, 0.36, 1] as const;
/** Resting tilt per card, so the deck looks hand-dealt. */
const TILTS = [-4, 3, -2, 4, -3, 2, -1] as const;

const ACT_ICONS: Record<string, LucideIcon> = {
  "01": Hand,
  "02": Wrench,
  "03": PenTool,
  "04": Rocket,
  "05": Sparkles,
  "06": Trophy,
};

const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight"] as const;

const CARD_CLASS =
  "group relative flex h-[200px] w-[148px] shrink-0 snap-center flex-col justify-between rounded-[22px] border p-4 text-left shadow-[0_12px_32px_rgba(0,0,0,0.12)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0020d7] md:h-[232px] md:w-[164px]";

function scrollToAct(number: string): void {
  const target = document.getElementById(actAnchorId(number));
  target?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function DeckCard({ act, index }: { act: StoryAct; index: number }) {
  const reduceMotion = useReducedMotion();
  const tone = ACT_TONES[act.tone];
  const Icon = ACT_ICONS[act.number] ?? Sparkles;

  return (
    <motion.button
      type="button"
      data-sound-hover
      onClick={() => scrollToAct(act.number)}
      aria-label={`Act ${act.number}: ${act.title}. Jump to this part of the story`}
      initial={reduceMotion ? false : { opacity: 0, y: 40, rotate: 0 }}
      whileInView={{ opacity: 1, y: 0, rotate: TILTS[index] }}
      whileHover={reduceMotion ? undefined : { y: -14, rotate: 0, scale: 1.04 }}
      whileTap={{ scale: 0.97 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, delay: index * 0.06, ease: EASE }}
      className={CARD_CLASS}
      style={{ background: tone.background, color: tone.foreground, borderColor: tone.border }}
    >
      <span className="text-[2.75rem] font-semibold leading-none tracking-[-0.05em] md:text-5xl">{act.number}</span>
      <span className="flex flex-col gap-3">
        <span className="text-base font-semibold leading-tight">{act.title}</span>
        <span className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em]" style={{ color: tone.muted }}>
            {act.caption}
          </span>
          <Icon className="h-5 w-5 shrink-0 transition-transform duration-300 group-hover:rotate-12" strokeWidth={2} aria-hidden />
        </span>
      </span>
    </motion.button>
  );
}

function WorkWithMeCard() {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0, rotate: TILTS[ACT_COUNT] }}
      whileHover={reduceMotion ? undefined : { y: -14, rotate: 0, scale: 1.04 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, delay: ACT_COUNT * 0.06, ease: EASE }}
      className="shrink-0 snap-center"
    >
      <Link
        href="/#contact"
        data-sound-hover
        className={cn(CARD_CLASS, "border-2 border-dashed border-black/30 bg-white/70 text-black shadow-none backdrop-blur-sm")}
      >
        <ArrowRight className="h-9 w-9 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={2} aria-hidden />
        <span className="flex flex-col gap-3">
          <span className="text-base font-semibold leading-tight">Work with me</span>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-black/55">open to projects</span>
        </span>
      </Link>
    </motion.div>
  );
}

/**
 * "The story, in six acts": a dealt deck of act cards. Each card jumps to its
 * act; the colour of a card is the colour that act wears on the page.
 */
export default function ActDeck() {
  return (
    <section aria-labelledby="act-deck-title" className="relative z-20 w-full py-16 md:py-24">
      <div className="mx-auto flex max-w-[1200px] flex-col items-center gap-3 px-4 text-center md:px-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-black/55">Table of contents</p>
        <h2 id="act-deck-title" className="text-balance text-4xl font-semibold tracking-tight text-black md:text-5xl">
          The story, in <span className="font-serif font-medium text-[#0020d7]">{NUMBER_WORDS[ACT_COUNT]} acts</span>.
        </h2>
        <p className="max-w-[46rem] text-pretty text-base text-black/70 md:text-lg">
          Each act has its own colour. When the colour changes, you&apos;ve turned the page.
        </p>
      </div>

      <div className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-8 pt-6 [scrollbar-width:none] md:mt-14 md:flex-wrap md:justify-center md:gap-5 md:overflow-visible md:px-8 [&::-webkit-scrollbar]:hidden">
        {STORY_ACTS.map((act, index) => (
          <DeckCard key={act.number} act={act} index={index} />
        ))}
        <WorkWithMeCard />
      </div>
    </section>
  );
}
