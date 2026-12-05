'use client';

import Image from 'next/image';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

interface FloatingIslandProps {
  /** Tailwind position + size classes, e.g. "left-[4%] top-[20%] w-[96px] md:w-[140px]". */
  className?: string;
  /** Mirror the island so repeats don't look identical. */
  flip?: boolean;
  /** Float distance in px (up and back). */
  amplitude?: number;
  /** Seconds per float cycle. */
  duration?: number;
  /** Seconds before the first float / fade-in. */
  delay?: number;
  /** Start slightly rotated, in degrees, for variety. */
  tilt?: number;
  /** Extra scroll movement: px moved per px scrolled (negative = drifts up). Gives depth. */
  parallax?: number;
  /** Show the two fluttering butterflies. */
  butterflies?: boolean;
}

/** Butterfly positions as % of the island frame (measured from the source art), shown ~1.6x larger for visibility. */
const BUTTERFLIES = [
  { src: '/characters/butterfly-yellow.webp', height: 123, left: '25%', top: '-8%', width: '11.5%', wander: 'butterfly-wander-a' },
  { src: '/characters/butterfly-orange.webp', height: 92, left: '64%', top: '-3%', width: '12.5%', wander: 'butterfly-wander-b' },
] as const;

/**
 * A small decorative flower-cloud island: it floats and sways, drifts at its
 * own speed as you scroll, and two butterflies flap and wander around it.
 * Purely visual: not interactive, hidden from assistive tech, and static with
 * reduced motion. Position and size come from `className`.
 */
export default function FloatingIsland({
  className = '',
  flip = false,
  amplitude = 16,
  duration = 5.5,
  delay = 0,
  tilt = 0,
  parallax = -0.05,
  butterflies = true,
}: FloatingIslandProps) {
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const scrollOffset = useTransform(scrollY, (value) => (reduceMotion ? 0 : value * parallax));

  return (
    <div aria-hidden className={`pointer-events-none absolute ${className}`}>
      {/* Scroll parallax (outer) */}
      <motion.div style={{ y: scrollOffset }}>
        {/* Float + sway (inner) */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          animate={
            reduceMotion
              ? undefined
              : { opacity: 1, y: [0, -amplitude, 0], rotate: [tilt - 2, tilt + 2, tilt - 2] }
          }
          transition={
            reduceMotion
              ? undefined
              : {
                  opacity: { duration: 0.8, delay },
                  y: { duration, repeat: Infinity, ease: 'easeInOut', delay },
                  rotate: { duration: duration * 1.3, repeat: Infinity, ease: 'easeInOut', delay },
                }
          }
          style={reduceMotion ? { rotate: tilt } : undefined}
          className={`relative ${flip ? '-scale-x-100' : ''}`}
        >
          <Image
            src="/characters/island-640.webp"
            alt=""
            width={640}
            height={402}
            sizes="(max-width: 768px) 110px, 180px"
            draggable={false}
            className="h-auto w-full select-none drop-shadow-[0_14px_18px_rgba(0,32,215,0.16)]"
          />

          {butterflies
            ? BUTTERFLIES.map((butterfly) => (
                <span
                  key={butterfly.src}
                  className={`absolute ${butterfly.wander}`}
                  style={{ left: butterfly.left, top: butterfly.top, width: butterfly.width }}
                >
                  <Image
                    src={butterfly.src}
                    alt=""
                    width={128}
                    height={butterfly.height}
                    sizes="28px"
                    draggable={false}
                    className="butterfly-flap h-auto w-full select-none"
                  />
                </span>
              ))
            : null}
        </motion.div>
      </motion.div>
    </div>
  );
}
