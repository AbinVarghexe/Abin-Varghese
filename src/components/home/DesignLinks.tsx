"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  IconBrandAdobeIllustrator,
  IconBrandAdobePhotoshop,
  IconBrandBehance,
  IconBrandFigma,
  IconBrandInstagram,
  IconBrandPinterest,
  type Icon,
} from "@tabler/icons-react";

interface Mark {
  name: string;
  icon: Icon;
  /** Only real profile addresses; a mark without one is shown but cannot be clicked. */
  href?: string;
}

const PLATFORMS: readonly Mark[] = [
  { name: "Behance", icon: IconBrandBehance, href: "https://www.behance.net/toabinvarghese" },
  { name: "Instagram", icon: IconBrandInstagram, href: "https://www.instagram.com/abeeeein/" },
  { name: "Pinterest", icon: IconBrandPinterest },
];

const TOOLS: readonly Mark[] = [
  { name: "Figma", icon: IconBrandFigma },
  { name: "Photoshop", icon: IconBrandAdobePhotoshop },
  { name: "Illustrator", icon: IconBrandAdobeIllustrator },
];

const CIRCLE = "flex h-11 w-11 items-center justify-center rounded-full border";
const LINKED = `${CIRCLE} border-black/10 bg-white text-black transition-colors hover:border-[var(--story-act-blue)] hover:text-[var(--story-act-blue)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--story-act-blue)]`;
const STILL = `${CIRCLE} border-transparent bg-black/[0.04] text-black/55`;

const EASE = [0.22, 1, 0.36, 1] as const;

function MarkItem({ mark: { name, icon: MarkIcon, href }, index, reduced }: { mark: Mark; index: number; reduced: boolean }) {
  const picture = <MarkIcon aria-hidden className="h-5 w-5" stroke={1.75} />;
  return (
    <motion.li
      initial={reduced ? false : { opacity: 0, y: 10, scale: 0.88 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.4, delay: reduced ? 0 : 0.12 + index * 0.045, ease: EASE }}
      whileHover={reduced ? undefined : { y: -2, scale: 1.06 }}
      whileTap={reduced ? undefined : { scale: 0.94 }}
    >
      {href ? (
        <a href={href} target="_blank" rel="noopener noreferrer" aria-label={name} title={name} className={LINKED}>
          {picture}
        </a>
      ) : (
        <span role="img" aria-label={name} title={name} className={STILL}>
          {picture}
        </span>
      )}
    </motion.li>
  );
}

/** Where the design work is published, then the tools it is made with. */
export default function DesignLinks() {
  const reduced = useReducedMotion() ?? false;
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <ul aria-label="Design profiles" className="flex gap-2">
        {PLATFORMS.map((mark, index) => (
          <MarkItem key={mark.name} mark={mark} index={index} reduced={reduced} />
        ))}
      </ul>
      <span aria-hidden className="hidden h-6 w-px bg-black/10 sm:block" />
      <ul aria-label="Design tools" className="flex gap-2">
        {TOOLS.map((mark, index) => (
          <MarkItem key={mark.name} mark={mark} index={PLATFORMS.length + index} reduced={reduced} />
        ))}
      </ul>
    </div>
  );
}
