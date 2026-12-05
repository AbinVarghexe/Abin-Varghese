"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import GlassShape, { type GlassKind } from "./GlassShape";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Faint star-field, white dots on the blue panel. */
const STARFIELD =
  "radial-gradient(rgba(255,255,255,0.55) 1px, transparent 1.5px), radial-gradient(rgba(255,255,255,0.3) 1px, transparent 1.5px)";

interface IntroAction {
  label: string;
  href: string;
}

export interface SectionIntroProps {
  /** Mono chip hanging from the top edge, e.g. "Act 02 · The toolbox". */
  chip: string;
  /** Headline split around one highlighted word that becomes a sticker. */
  title: { before: string; sticker: string; after?: string };
  body: string;
  primary: IntroAction;
  secondary?: IntroAction;
  /** Left side: Abin's portrait card. Right side: a glass tile. Swap with `flip`. */
  flip?: boolean;
  /** Glass shapes scattered in the panel; first one is used in the tile. */
  shapes: readonly [GlassKind, GlassKind, GlassKind];
  /** Section the intro belongs to; used for the anchor id on the intro itself. */
  id: string;
}

function SideCard({ children, flip, className }: { children: React.ReactNode; flip: boolean; className: string }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      aria-hidden
      className={`absolute hidden h-[clamp(11rem,19vw,15rem)] w-[clamp(8.5rem,14vw,11rem)] overflow-hidden rounded-[28px] border-[6px] border-white bg-[#eef1ff] shadow-[0_24px_48px_rgba(0,12,110,0.35)] lg:block ${className}`}
      initial={reduceMotion ? false : { opacity: 0, y: 40, rotate: flip ? 6 : -6 }}
      whileInView={{ opacity: 1, y: 0, rotate: flip ? 4 : -4 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.65, ease: EASE, delay: 0.15 }}
    >
      {children}
    </motion.div>
  );
}

/**
 * The intro panel that opens every section: blue star-field card, a sticker word in the
 * headline, a portrait card and a glass tile floating beside it, and a CTA dock on the bottom edge.
 */
export default function SectionIntro({ chip, title, body, primary, secondary, flip = false, shapes, id }: SectionIntroProps) {
  const reduceMotion = useReducedMotion();
  const portraitSide = flip ? "right-[4%] lg:right-[8%]" : "left-[4%] lg:left-[8%]";
  const tileSide = flip ? "left-[4%] lg:left-[8%]" : "right-[4%] lg:right-[8%]";

  return (
    <div id={id} className="mx-auto w-full max-w-[1200px] scroll-mt-24 px-3 md:px-6">
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 28, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6, ease: EASE }}
        className="relative isolate flex min-h-[34rem] flex-col items-center justify-center overflow-hidden rounded-[28px] px-5 pb-28 pt-24 text-center text-white md:min-h-[44rem] md:rounded-[36px]"
        style={{
          background:
            "radial-gradient(120% 80% at 50% 0%, #3b5bff 0%, var(--story-act-blue) 55%, #00127f 100%)",
        }}
      >
        <div
          aria-hidden
          className="absolute inset-0 -z-10 opacity-60"
          style={{ backgroundImage: STARFIELD, backgroundSize: "90px 90px, 47px 47px", backgroundPosition: "0 0, 23px 31px" }}
        />

        <span className="absolute left-1/2 top-0 -translate-x-1/2 whitespace-nowrap rounded-b-2xl bg-[var(--story-act-ink)] px-3 py-2.5 md:px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-white">
          {chip}
        </span>

        <GlassShape kind={shapes[1]} className="left-[6%] top-[18%] h-14 w-14 md:left-[14%] md:top-[14%] md:h-24 md:w-24" duration={7} rotate={-12} />
        <GlassShape kind={shapes[2]} className="bottom-[26%] right-[6%] h-12 w-12 md:bottom-[22%] md:right-[16%] md:h-20 md:w-20" duration={5.5} delay={0.8} rotate={14} />

        <SideCard flip={flip} className={`top-[20%] ${portraitSide}`}>
          <Image src="/characters/abin-portrait-256.webp" alt="" fill sizes="176px" className="object-cover object-top" draggable={false} />
        </SideCard>
        <SideCard flip={!flip} className={`bottom-[24%] ${tileSide} !bg-white/15 backdrop-blur-md`}>
          <GlassShape kind={shapes[0]} className="inset-6 h-[calc(100%-3rem)] w-[calc(100%-3rem)]" duration={6.5} delay={0.4} rotate={-6} />
        </SideCard>

        <h2
          className="max-w-[13ch] text-balance font-semibold leading-[0.95] tracking-[-0.05em] !text-white"
          style={{ fontSize: "clamp(2.75rem, 7vw, 6rem)" }}
        >
          {title.before}
          <span className="relative mx-auto mt-[0.12em] block w-fit -rotate-2 rounded-[0.35em] border-[3px] border-black bg-white px-[0.22em] font-serif font-medium !text-black shadow-[0_10px_0_rgba(0,0,0,0.9)]">
            {title.sticker}
          </span>
          {title.after ? <span className="block">{title.after}</span> : null}
        </h2>
        <p className="mt-6 max-w-[30rem] text-pretty text-sm text-white/80 md:text-base">{body}</p>

        <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-[22px] bg-white p-1.5 shadow-[0_16px_40px_rgba(0,12,110,0.4)]">
          <Link
            href={primary.href}
            data-sound-hover
            className="group inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-2xl bg-[var(--story-act-ink)] px-4 md:px-5 text-sm font-medium text-white transition-transform hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            {primary.label}
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:rotate-45" strokeWidth={2.4} aria-hidden />
          </Link>
          {secondary ? (
            <Link
              href={secondary.href}
              className="inline-flex min-h-11 items-center whitespace-nowrap rounded-2xl px-4 md:px-5 text-sm font-medium text-black/70 transition-colors hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0020d7]"
            >
              {secondary.label}
            </Link>
          ) : null}
        </div>
      </motion.div>
    </div>
  );
}
