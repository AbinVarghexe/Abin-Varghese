"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { cn } from "@/lib/utils";
import { FOCUS } from "./TestimonialCard";

export interface CarouselSlide {
  id: string;
  /** Accessible name of the slide's pagination dot. */
  label: string;
  render: (isActive: boolean) => ReactNode;
}

const SPRING = { type: "spring", stiffness: 260, damping: 28 } as const;
/** Horizontal distance between neighbouring cards, in % of a card's width. */
const SIDE_SHIFT = 89;
const SIDE_SCALE = 0.86;
const SIDE_TILT_DEG = 2.2;
const SWIPE_DISTANCE = 50;
const SWIPE_VELOCITY = 300;

/** Circular offset from the active index in [-floor(n/2), floor(n/2)]. */
function relativeOffset(index: number, active: number, total: number): number {
  const diff = index - active;
  if (diff > total / 2) return diff - total;
  if (diff < -total / 2) return diff + total;
  return diff;
}

interface SlideCardProps {
  slide: CarouselSlide;
  offset: number;
  canDrag: boolean;
  onSelect: () => void;
  onStep: (delta: number) => void;
}

function SlideCard({ slide, offset, canDrag, onSelect, onStep }: SlideCardProps) {
  const isActive = offset === 0;
  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -SWIPE_DISTANCE || info.velocity.x < -SWIPE_VELOCITY) onStep(1);
    else if (info.offset.x > SWIPE_DISTANCE || info.velocity.x > SWIPE_VELOCITY) onStep(-1);
  };

  return (
    <motion.article
      aria-hidden={!isActive}
      initial={{ opacity: 0, scale: 0.8, x: `${offset * SIDE_SHIFT}%` }}
      animate={{
        opacity: 1,
        scale: isActive ? 1 : SIDE_SCALE,
        x: `${offset * SIDE_SHIFT}%`,
        rotate: offset * SIDE_TILT_DEG,
        zIndex: isActive ? 30 : 10,
      }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={SPRING}
      drag={isActive && canDrag ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.18}
      onDragEnd={isActive ? handleDragEnd : undefined}
      onClick={isActive ? undefined : onSelect}
      className={cn(
        "absolute min-h-[294px] w-[min(86vw,374px)] select-none flex-col justify-between rounded-[20px] border p-6",
        isActive
          ? "flex border-black/[0.08] bg-white shadow-[0_24px_56px_-12px_rgba(0,0,0,0.14)]"
          : "hidden cursor-pointer border-black/[0.03] bg-[var(--testimonial-side-surface)] shadow-[0_18px_40px_-14px_rgba(0,0,0,0.12)] sm:flex",
        isActive && canDrag && "cursor-grab active:cursor-grabbing"
      )}
    >
      {slide.render(isActive)}
      {isActive ? null : (
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute -inset-px rounded-[20px] from-white/75 via-white/20 to-transparent",
            offset < 0 ? "bg-gradient-to-r" : "bg-gradient-to-l"
          )}
        />
      )}
    </motion.article>
  );
}

/** Fanned card carousel: the active quote in front, its neighbours tilted behind it. */
export default function TestimonialCarousel({ slides }: { slides: readonly CarouselSlide[] }) {
  const [active, setActive] = useState(0);
  const total = slides.length;
  const step = (delta: number) => setActive((prev) => (prev + delta + total) % total);

  return (
    <div
      className="flex w-full flex-col items-center gap-6"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") step(-1);
        if (e.key === "ArrowRight") step(1);
      }}
    >
      <div className="relative flex h-[380px] w-full items-center justify-center">
        <AnimatePresence initial={false}>
          {slides.map((slide, index) => {
            const offset = relativeOffset(index, active, total);
            if (Math.abs(offset) > 1) return null;
            return <SlideCard key={slide.id} slide={slide} offset={offset} canDrag={total > 1} onSelect={() => setActive(index)} onStep={step} />;
          })}
        </AnimatePresence>
      </div>

      {total > 1 ? (
        <div className="flex items-center" role="tablist" aria-label="Testimonial slides">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={index === active}
              aria-label={slide.label}
              onClick={() => setActive(index)}
              className={cn("group flex min-h-11 min-w-6 items-center justify-center px-1.5", FOCUS)}
            >
              <span className={cn("block h-1.5 rounded-full transition-colors duration-300", index === active ? "w-3.5 bg-black" : "w-1.5 bg-black/20 group-hover:bg-black/40")} />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
