"use client";

import { MotionConfig, motion } from "framer-motion";
import type { SiteCopyTestimonial } from "@/types/site-copy";
import { SECTION_TITLE, TITLE_ACCENT } from "@/lib/typography";
import { splitAccentHeading } from "@/lib/accent-heading";
import TestimonialCarousel, { type CarouselSlide } from "@/components/home/testimonials/TestimonialCarousel";
import { OpenSlotCard, QuoteCard } from "@/components/home/testimonials/TestimonialCard";

interface TestimonialsSectionProps {
  items: readonly SiteCopyTestimonial[];
  email: string;
  heading: string;
  intro: string;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const VIEWPORT = { once: true, amount: 0.15 } as const;

const OPEN_SLOTS = [
  { id: "open-words", prompt: "Have we worked together on a design or a build? Your words could go here." },
  { id: "open-design", prompt: "Did we shape a design together? Tell the next person how it went." },
  { id: "open-build", prompt: "Did I build something for you? Share what shipped, in your own words." },
] as const;

function toSlides(items: readonly SiteCopyTestimonial[], email: string): readonly CarouselSlide[] {
  if (items.length > 0) {
    return items.map((item, index) => ({
      id: `testimonial-${index}`,
      label: `Show testimonial by ${item.name}`,
      render: (isActive) => <QuoteCard item={item} isActive={isActive} />,
    }));
  }
  const href = `mailto:${email}?subject=${encodeURIComponent("A testimonial for your portfolio")}`;
  return OPEN_SLOTS.map((slot, index) => ({
    id: slot.id,
    label: `Show open slot ${index + 1}`,
    render: (isActive) => <OpenSlotCard prompt={slot.prompt} href={href} isActive={isActive} />,
  }));
}

/** Testimonials: the last section before contact. */
export default function TestimonialsSection({ items, email, heading, intro }: TestimonialsSectionProps) {
  return (
    <MotionConfig reducedMotion="user">
      <section aria-labelledby="testimonials-title" className="relative w-full overflow-x-clip bg-white px-5 py-16 md:px-8 md:py-24">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT}
          transition={{ duration: 0.55, ease: EASE }}
          className="mx-auto flex max-w-[1160px] flex-col items-center gap-8"
        >
          <div className="flex flex-col items-center gap-3 text-center">
            <h2 id="testimonials-title" className={SECTION_TITLE}>
              {splitAccentHeading(heading).before}<span className={TITLE_ACCENT}>{splitAccentHeading(heading).accent}</span>{splitAccentHeading(heading).after}
            </h2>
            <p className="max-w-[36rem] text-pretty text-sm leading-relaxed text-black/75 md:text-[15px]">{intro}</p>
          </div>
          <TestimonialCarousel slides={toSlides(items, email)} />
        </motion.div>
      </section>
    </MotionConfig>
  );
}
