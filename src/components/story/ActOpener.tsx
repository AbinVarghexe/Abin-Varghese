"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { ACT_COUNT, ACT_TONES, type ActTone } from "./acts";

const EASE = [0.22, 1, 0.36, 1] as const;

interface OpenerAction {
  label: string;
  href: string;
}

interface ActOpenerProps {
  number: string;
  /** Short act name shown in the eyebrow chip ("The making"). */
  actTitle: string;
  title: { before: string; accent: string; after: string };
  body: string;
  tone: Extract<ActTone, "blue" | "night" | "ink">;
  primary?: OpenerAction;
  secondary?: OpenerAction;
  /** Show Abin's full-body character on the right (one per viewport). */
  withCharacter?: boolean;
}

/**
 * A full-width coloured panel that opens an act, like a chapter title page:
 * act chip, a big title with one serif accent word, and a giant outline numeral.
 */
export default function ActOpener({ number, actTitle, title, body, tone, primary, secondary, withCharacter = false }: ActOpenerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const colors = ACT_TONES[tone];
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const numeralY = useTransform(scrollYProgress, [0, 1], ["18%", "-18%"]);
  const characterY = useTransform(scrollYProgress, [0, 1], ["12%", "-6%"]);

  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 md:px-8">
      <motion.div
        ref={ref}
        initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6, ease: EASE }}
        className="relative isolate overflow-hidden rounded-[28px] px-6 py-12 md:px-14 md:py-20"
        style={{ background: colors.background, color: colors.foreground }}
      >
        {/* Giant outline numeral, decorative */}
        <motion.span
          aria-hidden
          style={{ y: reduceMotion ? 0 : numeralY, WebkitTextStroke: `2px ${colors.muted}` }}
          className="pointer-events-none absolute -bottom-[0.18em] right-[-0.04em] -z-10 select-none text-[clamp(10rem,30vw,24rem)] font-semibold leading-none tracking-[-0.06em] text-transparent opacity-60"
        >
          {number}
        </motion.span>

        <div className="relative flex max-w-[40rem] flex-col items-start gap-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-black/25 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-white">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-white" />
            Act {number} of {String(ACT_COUNT).padStart(2, "0")} · {actTitle}
          </span>
          {/* Explicit colour: the home shell styles h2s ink by default */}
          <h2 className="text-balance text-[clamp(2.5rem,6vw,4.75rem)] font-semibold leading-[0.98] tracking-[-0.045em]" style={{ color: colors.foreground }}>
            {title.before}
            <span className="font-serif font-medium">{title.accent}</span>
            {title.after}
          </h2>
          <p className="max-w-[34rem] text-pretty text-base md:text-lg" style={{ color: colors.muted }}>
            {body}
          </p>
          {primary || secondary ? (
            <div className="flex flex-wrap items-center gap-3">
              {primary ? (
                <Link
                  href={primary.href}
                  className="group inline-flex min-h-11 items-center gap-3 rounded-full bg-white py-1.5 pl-6 pr-1.5 text-sm font-medium text-black transition-transform hover:scale-[1.04] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white md:text-[15px]"
                >
                  {primary.label}
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-black text-white transition-transform group-hover:rotate-45">
                    <ArrowUpRight className="h-4 w-4" strokeWidth={2.4} aria-hidden />
                  </span>
                </Link>
              ) : null}
              {secondary ? (
                <Link
                  href={secondary.href}
                  className="inline-flex min-h-11 items-center rounded-full border border-white/40 px-6 text-sm font-medium transition-transform hover:scale-[1.04] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white md:text-[15px]"
                >
                  {secondary.label}
                </Link>
              ) : null}
            </div>
          ) : null}
        </div>

        {withCharacter ? (
          <motion.div
            aria-hidden
            style={{ y: reduceMotion ? 0 : characterY }}
            className="pointer-events-none absolute bottom-0 right-[6%] hidden w-[clamp(150px,18vw,230px)] lg:block"
          >
            <Image src="/characters/abin-full-560.webp" alt="" width={337} height={560} sizes="230px" className="h-auto w-full select-none drop-shadow-[0_24px_40px_rgba(0,0,0,0.35)]" draggable={false} />
          </motion.div>
        ) : null}
      </motion.div>
    </div>
  );
}
