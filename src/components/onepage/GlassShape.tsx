"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export type GlassKind = "cursor" | "code" | "star" | "bolt" | "cube";

const PATHS: Record<GlassKind, string> = {
  cursor: "M10 4 L10 38 L19 29 L25 43 L31 40 L25 27 L37 27 Z",
  code: "M18 12 L6 24 L18 36 M30 12 L42 24 L30 36",
  star: "M24 2 C26 16 32 22 46 24 C32 26 26 32 24 46 C22 32 16 26 2 24 C16 22 22 16 24 2 Z",
  bolt: "M28 2 L8 28 H22 L18 46 L40 18 H26 Z",
  cube: "M24 3 L43 14 V34 L24 45 L5 34 V14 Z M5 14 L24 25 L43 14 M24 25 V45",
};

interface GlassShapeProps {
  kind: GlassKind;
  className?: string;
  /** Seconds for one float cycle; vary per shape so they never move in sync. */
  duration?: number;
  delay?: number;
  rotate?: number;
}

/** A frosted-glass 3D-ish shape (decorative). Floats on transform only; static with reduced motion. */
export default function GlassShape({ kind, className, duration = 6, delay = 0, rotate = 0 }: GlassShapeProps) {
  const id = useId();
  const reduceMotion = useReducedMotion();
  const isStroked = kind === "code";

  return (
    <motion.svg
      aria-hidden
      viewBox="0 0 48 48"
      className={cn("pointer-events-none absolute select-none drop-shadow-[0_18px_28px_rgba(0,12,110,0.45)]", className)}
      style={{ rotate }}
      animate={reduceMotion ? undefined : { y: [0, -14, 0], rotate: [rotate, rotate + 4, rotate] }}
      transition={{ duration, delay, repeat: Infinity, ease: "easeInOut" }}
    >
      <defs>
        <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="0.55" stopColor="#bcd0ff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#7da3f6" stopOpacity="0.35" />
        </linearGradient>
      </defs>
      <path
        d={PATHS[kind]}
        fill={isStroked ? "none" : `url(#${id}-fill)`}
        stroke={isStroked ? `url(#${id}-fill)` : "rgba(255,255,255,0.85)"}
        strokeWidth={isStroked ? 7 : 1.2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </motion.svg>
  );
}
