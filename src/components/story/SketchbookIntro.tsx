"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { playUiSound } from "@/lib/ui-sound";

const EASE = [0.22, 1, 0.36, 1] as const;
const SESSION_KEY = "abin:intro-seen";
/** How long the page stays open before it turns itself. */
const AUTO_CLOSE_MS = 2900;
/** Safety net: never hold the page longer than this. */
const FAILSAFE_MS = 4500;

function hasSeenIntro(): boolean {
  try {
    return window.sessionStorage.getItem(SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

function markIntroSeen(): void {
  try {
    window.sessionStorage.setItem(SESSION_KEY, "1");
  } catch {
    /* storage blocked: the intro may show again, which is harmless */
  }
}

function Cloud({ side }: { side: "left" | "right" }) {
  const reduceMotion = useReducedMotion();
  const fromLeft = side === "left";
  return (
    <motion.span
      aria-hidden
      className={`absolute top-1/2 h-[46vh] w-[70vw] -translate-y-1/2 rounded-full bg-white blur-2xl ${fromLeft ? "-left-[12vw]" : "-right-[12vw]"}`}
      initial={{ x: "0%", opacity: 0.95 }}
      animate={reduceMotion ? undefined : { x: fromLeft ? "-38%" : "38%", opacity: 0.85 }}
      transition={{ duration: 2.4, delay: 0.5, ease: EASE }}
    />
  );
}

/**
 * Runs during HTML parsing, before the overlay paints: hides it for returning
 * (this session) and reduced-motion visitors so they never see a flash.
 */
const PRE_PAINT_SCRIPT = `try{if(sessionStorage.getItem("${SESSION_KEY}")==="1"||matchMedia("(prefers-reduced-motion: reduce)").matches){var s=document.createElement("style");s.textContent=".sketchbook-intro{display:none!important}";document.head.appendChild(s)}}catch(e){}`;

/**
 * The first page of the sketchbook: sky, two clouds drifting apart, and a
 * welcome line. Shown once per session on the home page. Click, tap or any key
 * skips it. The hero HTML is already rendered underneath, so nothing waits.
 */
export default function SketchbookIntro() {
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(true);
  /** Skipped visitors unmount at once, with no exit animation. */
  const [skipped, setSkipped] = useState(false);

  const close = useCallback(() => {
    markIntroSeen();
    setOpen(false);
  }, []);

  useEffect(() => {
    if (reduceMotion || hasSeenIntro()) {
      const frame = window.requestAnimationFrame(() => setSkipped(true));
      return () => window.cancelAnimationFrame(frame);
    }
    playUiSound("chime");
    const auto = window.setTimeout(close, AUTO_CLOSE_MS);
    const failsafe = window.setTimeout(close, FAILSAFE_MS);
    const onKey = () => close();
    window.addEventListener("keydown", onKey, { once: true });
    return () => {
      window.clearTimeout(auto);
      window.clearTimeout(failsafe);
      window.removeEventListener("keydown", onKey);
    };
  }, [close, reduceMotion]);

  useEffect(() => {
    if (!open || skipped) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open, skipped]);

  if (skipped) return null;

  return (
    <>
    <script dangerouslySetInnerHTML={{ __html: PRE_PAINT_SCRIPT }} />
    <AnimatePresence>
      {open ? (
        <motion.div
          key="sketchbook-intro"
          onClick={close}
          exit={{ opacity: 0, scale: 1.06 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="sketchbook-intro fixed inset-0 z-[120] cursor-pointer overflow-hidden"
          style={{ background: "radial-gradient(120% 90% at 50% 40%, #ffffff 0%, var(--story-act-sky) 48%, var(--story-act-blue) 100%)" }}
          aria-hidden="true"
        >
          <Cloud side="left" />
          <Cloud side="right" />

          <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-3 px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-4 font-mono text-[10px] uppercase tracking-[0.12em] text-white sm:text-[11px] sm:tracking-[0.14em] md:px-10 md:py-5">
            <span>Abin&apos;s sketchbook · p. 01</span>
            <span className="shrink-0">Tap anywhere to skip</span>
          </div>

          <div className="relative flex h-full flex-col items-center justify-center gap-5 px-5 pt-12 pb-16 text-center sm:gap-6 sm:px-6">
            <motion.div
              initial={{ y: 40, opacity: 0, rotate: -8 }}
              animate={{ y: 0, opacity: 1, rotate: [-8, 6, 0] }}
              transition={{ duration: 0.9, delay: 0.9, ease: EASE }}
              className="h-20 w-20 sm:h-24 sm:w-24 md:h-28 md:w-28"
            >
              <Image src="/characters/abin-head-320.webp" alt="" width={320} height={319} sizes="112px" priority className="h-full w-full object-contain drop-shadow-[0_16px_28px_rgba(0,32,215,0.35)]" />
            </motion.div>
            <p className="text-[clamp(1.75rem,7.2vw,4rem)] font-semibold leading-[1.08] tracking-[-0.04em] text-black md:leading-[1.04] md:tracking-[-0.045em]">
              <motion.span className="block" initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6, delay: 0.25, ease: EASE }}>
                Welcome to my <span className="font-serif font-medium text-[#0020d7]">corner</span>
              </motion.span>
              <motion.span className="block" initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6, delay: 0.4, ease: EASE }}>
                of the internet.
              </motion.span>
            </p>
          </div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 0.5 }}
            className="absolute inset-x-0 bottom-[max(1.75rem,env(safe-area-inset-bottom))] px-5 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-white sm:text-[11px] sm:tracking-[0.16em]"
          >
            Abin&apos;s little world · Kerala, India
          </motion.p>
        </motion.div>
      ) : null}
    </AnimatePresence>
    </>
  );
}
