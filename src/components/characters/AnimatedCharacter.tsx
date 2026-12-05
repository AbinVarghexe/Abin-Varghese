"use client";

import Image from "next/image";
import { useEffect } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";

interface AnimatedCharacterProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Rendered size hint for next/image. */
  sizes: string;
  priority?: boolean;
  /** Tilt toward the cursor (desktop only). */
  followPointer?: boolean;
  /** Show a soft ground shadow that breathes with the float. */
  shadow?: boolean;
  className?: string;
  onClick?: () => void;
  ariaLabel?: string;
}

const FLOAT_SECONDS = 4.2;
const MAX_TILT_DEG = 6;

/**
 * A character sticker with a calm idle loop (float + slight sway), a small
 * hop on hover, and an optional cursor-follow tilt. Everything stops when the
 * visitor prefers reduced motion.
 */
export default function AnimatedCharacter({
  src,
  alt,
  width,
  height,
  sizes,
  priority = false,
  followPointer = false,
  shadow = true,
  className = "",
  onClick,
  ariaLabel,
}: AnimatedCharacterProps) {
  const reduceMotion = useReducedMotion();

  // Pointer position normalised to -0.5..0.5 across the viewport.
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const tiltY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-MAX_TILT_DEG, MAX_TILT_DEG]), { stiffness: 120, damping: 18 });
  const tiltX = useSpring(useTransform(pointerY, [-0.5, 0.5], [MAX_TILT_DEG / 2, -MAX_TILT_DEG / 2]), { stiffness: 120, damping: 18 });
  const shiftX = useSpring(useTransform(pointerX, [-0.5, 0.5], [-10, 10]), { stiffness: 120, damping: 18 });

  useEffect(() => {
    if (!followPointer || reduceMotion) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const onMove = (event: PointerEvent) => {
      pointerX.set(event.clientX / window.innerWidth - 0.5);
      pointerY.set(event.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [followPointer, reduceMotion, pointerX, pointerY]);

  const floatAnimation = reduceMotion
    ? undefined
    : { y: [0, -12, 0], rotate: [-1.2, 1.2, -1.2] };

  const Wrapper = onClick ? motion.button : motion.div;

  return (
    <div className={`relative flex flex-col items-center ${className}`} style={{ perspective: 900 }}>
      <Wrapper
        type={onClick ? "button" : undefined}
        onClick={onClick}
        aria-label={onClick ? ariaLabel ?? alt : undefined}
        style={followPointer && !reduceMotion ? { rotateX: tiltX, rotateY: tiltY, x: shiftX } : undefined}
        whileHover={reduceMotion ? undefined : { y: -8, scale: 1.02, transition: { type: "spring", stiffness: 320, damping: 14 } }}
        whileTap={onClick && !reduceMotion ? { scale: 0.97 } : undefined}
        className={`relative z-10 block ${onClick ? "cursor-pointer rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#0020d7]" : ""}`}
      >
        <motion.div
          animate={floatAnimation}
          transition={{ duration: FLOAT_SECONDS, repeat: Infinity, ease: "easeInOut" }}
        >
          <Image
            src={src}
            alt={alt}
            width={width}
            height={height}
            sizes={sizes}
            priority={priority}
            draggable={false}
            className="h-auto w-full select-none"
          />
        </motion.div>
      </Wrapper>

      {shadow ? (
        <motion.div
          aria-hidden
          animate={reduceMotion ? undefined : { scaleX: [1, 0.86, 1], opacity: [0.22, 0.14, 0.22] }}
          transition={{ duration: FLOAT_SECONDS, repeat: Infinity, ease: "easeInOut" }}
          className="-mt-3 h-4 w-3/5 rounded-[100%] bg-black blur-md"
        />
      ) : null}
    </div>
  );
}
