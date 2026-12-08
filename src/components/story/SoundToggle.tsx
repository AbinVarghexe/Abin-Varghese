"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";
import { useUiSound } from "@/lib/ui-sound";

interface SoundToggleProps {
  className?: string;
}

/** Turns the synthesized UI sounds on/off. Off until the visitor opts in. */
export function SoundToggle({ className }: SoundToggleProps) {
  const { enabled, toggle } = useUiSound();
  const reduceMotion = useReducedMotion();
  const Icon = enabled ? Volume2 : VolumeX;

  return (
    <motion.button
      type="button"
      onClick={toggle}
      aria-pressed={enabled}
      aria-label="Interface sounds"
      title={enabled ? "Sounds on" : "Sounds off"}
      whileHover={reduceMotion ? undefined : { scale: 1.06 }}
      whileTap={{ scale: 0.94 }}
      className={cn(
        "relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-black/10 bg-white text-black transition-colors",
        "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0020d7]",
        enabled && "border-transparent bg-[#0020d7] text-white",
        className
      )}
    >
      <Icon className="h-[18px] w-[18px]" strokeWidth={2.2} aria-hidden />
      {enabled && !reduceMotion ? (
        <motion.span
          aria-hidden
          className="absolute inset-0 rounded-full border-2 border-[#0020d7]"
          initial={{ scale: 1, opacity: 0.6 }}
          animate={{ scale: 1.5, opacity: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        />
      ) : null}
    </motion.button>
  );
}
