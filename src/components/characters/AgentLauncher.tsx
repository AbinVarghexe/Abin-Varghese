"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useJarvisStore } from "@/store/useJarvisStore";

export const AGENT_AVATAR_SRC = "/characters/abin-avatar-192.webp";

const LAUNCHER_CHARACTER_SRC = "/characters/abin-portrait-256.webp";
/** Greet once shortly after load, then only on hover/focus. */
const GREET_DELAY_MS = 2500;
const GREET_DURATION_MS = 3500;
/** Share of the screen to scroll before the launcher appears on the phone home page. */
const HERO_CLEAR_RATIO = 0.4;

/** True while the home hero is on screen; its buttons need the space on phones. */
function useIsOverHero(): boolean {
  const isHome = usePathname() === "/";
  const [isAtTop, setIsAtTop] = useState(true);

  useEffect(() => {
    if (!isHome) return;
    const update = () => setIsAtTop(window.scrollY < window.innerHeight * HERO_CLEAR_RATIO);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [isHome]);

  return isHome && isAtTop;
}

/**
 * The personal agent's entry point: just Abin's character, no pill or label.
 * It bobs at rest, leans in on hover with a speech bubble, and opens the
 * assistant on click. Fixed bottom-right; above the dock on phones.
 */
export default function AgentLauncher() {
  const isOpen = useJarvisStore((state) => state.isOpen);
  const openJarvis = useJarvisStore((state) => state.openJarvis);
  const reduceMotion = useReducedMotion();
  const isOverHero = useIsOverHero();
  const [isActive, setIsActive] = useState(false);
  const [isGreeting, setIsGreeting] = useState(false);

  useEffect(() => {
    const start = window.setTimeout(() => setIsGreeting(true), GREET_DELAY_MS);
    const stop = window.setTimeout(() => setIsGreeting(false), GREET_DELAY_MS + GREET_DURATION_MS);
    return () => {
      window.clearTimeout(start);
      window.clearTimeout(stop);
    };
  }, []);

  if (isOpen) return null;

  const showBubble = isActive || isGreeting;

  return (
    <div className={`fixed bottom-24 right-3 z-[60] transition-[opacity,visibility] duration-300 md:bottom-6 md:right-6 ${isOverHero ? "max-md:invisible max-md:opacity-0" : ""}`}>
      {/* Speech bubble */}
      <AnimatePresence>
        {showBubble ? (
          <motion.div
            key="bubble"
            initial={{ opacity: 0, y: 6, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 380, damping: 24 }}
            className="pointer-events-none absolute bottom-[calc(100%-4px)] right-20 origin-bottom-right whitespace-nowrap rounded-2xl rounded-br-sm bg-white px-3.5 py-2 text-sm font-medium text-black shadow-[0_10px_28px_rgba(0,0,0,0.14)] md:right-28"
            role="status"
          >
            {isGreeting && !isActive ? "Hi! Ask me about Abin" : "Ask my AI"}
          </motion.div>
        ) : null}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => openJarvis()}
        onHoverStart={() => setIsActive(true)}
        onHoverEnd={() => setIsActive(false)}
        onFocus={() => setIsActive(true)}
        onBlur={() => setIsActive(false)}
        aria-label="Ask Abin's AI assistant"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, type: "spring", stiffness: 260, damping: 20 }}
        whileHover={reduceMotion ? undefined : { scale: 1.08, rotate: -8 }}
        whileTap={{ scale: 0.92 }}
        className="relative block w-24 origin-bottom md:w-32 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0020d7] rounded-2xl"
      >
        {/* Idle bob */}
        <motion.span
          className="block"
          animate={reduceMotion ? undefined : { y: [0, -6, 0], rotate: [-2, 2, -2] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        >
          <Image
            src={LAUNCHER_CHARACTER_SRC}
            alt=""
            width={256}
            height={270}
            sizes="(max-width: 768px) 96px, 128px"
            draggable={false}
            className="h-auto w-full select-none drop-shadow-[0_8px_14px_rgba(0,0,0,0.22)]"
          />
        </motion.span>

        {/* Online dot */}
        <span className="absolute right-2 top-2 flex h-3.5 w-3.5 md:right-3 md:top-3" aria-hidden>
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#0020d7] opacity-50 motion-reduce:animate-none" />
          <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-white bg-[#0020d7]" />
        </span>
      </motion.button>
    </div>
  );
}
