"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { useMediaQuery } from "@/lib/performance";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

/* ───────────── Selection frame: the headline as a selected Figma layer ───────────── */

interface FrameBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

/** Glyph overhang around the line box, as a share of the font size (descenders, cap height). */
const FRAME_PAD_TOP = 0.02;
const FRAME_PAD_BOTTOM = 0.16;
const FRAME_PAD_X = 0.1;

/**
 * Measures the element marked `data-frame-target` inside the wrapper using
 * offset geometry, which ignores the reveal transform, so the frame lands on
 * the text's resting position.
 */
function useFrameBox(): [RefObject<HTMLSpanElement | null>, FrameBox | null] {
  const ref = useRef<HTMLSpanElement>(null);
  const [box, setBox] = useState<FrameBox | null>(null);

  useEffect(() => {
    const wrapper = ref.current;
    if (!wrapper) return;
    const findTargets = () => Array.from(wrapper.querySelectorAll<HTMLElement>("[data-frame-target]"));

    const measure = () => {
      // Looked up on every run: a re-render can replace the node, and a stale or
      // hidden one would collapse the frame to a dot.
      const target = findTargets().find((element) => element.offsetWidth > 0);
      if (!target) {
        setBox(null);
        return;
      }
      let top = 0;
      let left = 0;
      let node: HTMLElement | null = target;
      while (node && node !== wrapper) {
        top += node.offsetTop;
        left += node.offsetLeft;
        node = node.offsetParent as HTMLElement | null;
      }
      const fontSize = parseFloat(getComputedStyle(target).fontSize) || 16;
      setBox({
        top: Math.round(top - fontSize * FRAME_PAD_TOP),
        left: Math.round(left - fontSize * FRAME_PAD_X),
        width: Math.round(target.offsetWidth + fontSize * FRAME_PAD_X * 2),
        height: Math.round(target.offsetHeight + fontSize * (FRAME_PAD_TOP + FRAME_PAD_BOTTOM)),
      });
    };

    measure();
    const observer = new ResizeObserver(measure);
    [wrapper, ...findTargets()].forEach((element) => observer.observe(element));
    // A viewport change can move the line without resizing it.
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  return [ref, box];
}

const HANDLE_POSITIONS = ["-left-[5px] -top-[5px]", "-right-[5px] -top-[5px]", "-bottom-[5px] -left-[5px]", "-bottom-[5px] -right-[5px]"] as const;

interface SelectionFrameProps {
  children: ReactNode;
  /** Seconds to wait before the frame draws in (after the headline reveal). */
  delay?: number;
}

/** Wraps inline content in a blue selection box with corner handles and a live W × H badge. */
export function SelectionFrame({ children, delay = 0.9 }: SelectionFrameProps) {
  const [ref, box] = useFrameBox();
  const reduceMotion = useReducedMotion();

  return (
    <span ref={ref} data-sound-hover className="group relative inline-block">
      {children}
      {box ? (
        <motion.span
          aria-hidden
          initial={reduceMotion ? false : { opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, delay, ease: EASE }}
          className="pointer-events-none absolute border-[1.5px] border-[#0020d7]"
          style={{ top: box.top, left: box.left, width: box.width, height: box.height }}
        >
          {HANDLE_POSITIONS.map((position) => (
            <span
              key={position}
              className={`absolute h-[9px] w-[9px] border-[1.5px] border-[#0020d7] bg-white transition-transform duration-200 group-hover:scale-125 ${position}`}
            />
          ))}
          <span className="absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap rounded-[4px] bg-[#0020d7] px-1.5 py-0.5 font-mono text-[11px] font-medium leading-none tracking-normal text-white">
            {box.width} × {box.height}
          </span>
        </motion.span>
      ) : null}
    </span>
  );
}

/* ───────────── Multiplayer cursors: one per role Abin plays ───────────── */

interface RoleCursor {
  label: string;
  /** Position inside the hero, in %. */
  x: number;
  y: number;
  color: string;
  textColor: string;
  /** Idle drift amplitude in px. */
  drift: number;
  /** Parallax strength against the pointer. */
  depth: number;
  flip?: boolean;
}

const ROLE_CURSORS: readonly RoleCursor[] = [
  { label: "UI/UX Designer", x: 14, y: 30, color: "var(--story-act-blue)", textColor: "#ffffff", drift: 10, depth: 18 },
  { label: "Frontend dev", x: 80, y: 24, color: "var(--story-act-ink)", textColor: "#ffffff", drift: 12, depth: 26, flip: true },
  { label: "✦ AI tool builder", x: 84, y: 62, color: "var(--story-act-highlight)", textColor: "#ffffff", drift: 9, depth: 14, flip: true },
  { label: "Figma → Next.js", x: 11, y: 66, color: "var(--story-act-sky)", textColor: "var(--story-act-ink)", drift: 11, depth: 22 },
];

function CursorArrow({ color }: { color: string }) {
  return (
    <svg width="18" height="20" viewBox="0 0 18 20" aria-hidden className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.25)]">
      <path d="M1 1.5 16.5 9 9.4 10.6 6.2 18.5Z" fill={color} stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

function Cursor({ cursor, index, pointerX, pointerY }: { cursor: RoleCursor; index: number; pointerX: MotionValue<number>; pointerY: MotionValue<number> }) {
  const reduceMotion = useReducedMotion();
  const x = useTransform(pointerX, (value) => value * cursor.depth);
  const y = useTransform(pointerY, (value) => value * cursor.depth);

  return (
    <motion.div
      className="pointer-events-none absolute"
      style={{ left: `${cursor.x}%`, top: `${cursor.y}%`, x: reduceMotion ? 0 : x, y: reduceMotion ? 0 : y }}
      initial={reduceMotion ? false : { opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: 1.1 + index * 0.15, ease: EASE }}
    >
      <motion.div
        className={`flex items-start gap-0.5 ${cursor.flip ? "flex-row-reverse" : ""}`}
        animate={reduceMotion ? undefined : { x: [0, cursor.drift, -cursor.drift / 2, 0], y: [0, -cursor.drift / 2, cursor.drift, 0] }}
        transition={{ duration: 7 + index, repeat: Infinity, ease: "easeInOut" }}
      >
        <span className={cursor.flip ? "-scale-x-100" : ""}>
          <CursorArrow color={cursor.color} />
        </span>
        <span
          className="mt-4 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium shadow-[0_8px_20px_rgba(0,0,0,0.12)]"
          style={{ background: cursor.color, color: cursor.textColor }}
        >
          {cursor.label}
        </span>
      </motion.div>
    </motion.div>
  );
}

/**
 * Collaborator-style cursors floating around the hero, each labelled with a
 * role. Desktop only (they need room), decorative, and still under reduced motion.
 */
export function RoleCursors() {
  const isWide = useMediaQuery("(min-width: 1024px)");
  return isWide ? <RoleCursorField /> : null;
}

function RoleCursorField() {
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const springX = useSpring(pointerX, { stiffness: 60, damping: 20 });
  const springY = useSpring(pointerY, { stiffness: 60, damping: 20 });

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      pointerX.set(event.clientX / window.innerWidth - 0.5);
      pointerY.set(event.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [pointerX, pointerY]);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-10 hidden lg:block">
      {ROLE_CURSORS.map((cursor, index) => (
        <Cursor key={cursor.label} cursor={cursor} index={index} pointerX={springX} pointerY={springY} />
      ))}
    </div>
  );
}

/* ───────────── Chip line: the one-line intro, as stickers ───────────── */

interface IntroChip {
  text: string;
  href?: string;
  tone: "ink" | "blue" | "paper";
}

const CHIP_TONES: Record<IntroChip["tone"], string> = {
  ink: "bg-black text-white",
  blue: "bg-[#0020d7] text-white",
  paper: "border border-black/15 bg-white text-black",
};

interface IntroChipsProps {
  name: string;
  linkedinUrl?: string;
}

export function IntroChips({ name, linkedinUrl }: IntroChipsProps) {
  const reduceMotion = useReducedMotion();
  const chips: IntroChip[] = [
    { text: name, tone: "ink" },
    { text: "designs", tone: "ink" },
    { text: "& builds", tone: "ink" },
    { text: "from Kerala", tone: "blue" },
    ...(linkedinUrl ? [{ text: "LinkedIn ↗", href: linkedinUrl, tone: "paper" as const }] : []),
  ];

  return (
    <ul aria-label="In short" className="mb-6 flex flex-wrap items-center justify-center gap-1.5 md:mb-8">
      {chips.map((chip, index) => (
        <motion.li
          key={chip.text}
          initial={reduceMotion ? false : { opacity: 0, y: 12, rotate: index % 2 === 0 ? -6 : 6 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 18, delay: 0.35 + index * 0.07 }}
        >
          {chip.href ? (
            <a
              href={chip.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex min-h-8 items-center rounded-full px-3 text-sm font-medium transition-transform hover:-rotate-3 hover:scale-[1.04] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0020d7] ${CHIP_TONES[chip.tone]}`}
            >
              {chip.text}
            </a>
          ) : (
            <span data-sound-hover className={`inline-flex min-h-8 items-center rounded-full px-3 text-sm font-medium ${CHIP_TONES[chip.tone]}`}>
              {chip.text}
            </span>
          )}
        </motion.li>
      ))}
    </ul>
  );
}
