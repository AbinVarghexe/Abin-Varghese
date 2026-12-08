'use client';

import Image from 'next/image';
import { canOptimizeImage } from '@/lib/image-source';
import { motion, useReducedMotion } from 'framer-motion';

const DEMO_CELL_COUNT = 4;

function SingleDemoLogo() {
  return (
    <svg
      viewBox="0 0 160 36"
      className="h-8 w-auto max-w-full fill-current sm:h-10 md:h-12"
      aria-hidden="true"
    >
      <rect
        x="4"
        y="6"
        width="24"
        height="24"
        rx="6"
        className="fill-none stroke-current"
        strokeWidth="2.2"
      />
      <path
        d="M11 18L16 13L21 18L16 23Z"
        className="fill-current"
      />
      <text
        x="36"
        y="24"
        fontSize="17"
        fontWeight="600"
        letterSpacing="-0.02em"
      >
        DemoBrand
      </text>
    </svg>
  );
}

function GridCrosshair({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute z-10 flex h-3 w-3 items-center justify-center text-neutral-400 ${className}`}
    >
      <svg viewBox="0 0 12 12" className="h-3 w-3 stroke-current" strokeWidth="1.25">
        <path d="M6 1v10M1 6h10" />
      </svg>
    </span>
  );
}

function deriveLabel(src: string, index: number): string {
  const filename = src.split('/').pop()?.replace(/\.[a-z0-9]+$/i, '') ?? '';
  const cleaned = filename.replace(/^\d+-/, '').replace(/[-_]+/g, ' ').trim();
  return cleaned ? `${cleaned} logo` : `Company logo ${index + 1}`;
}

export default function TrustedByStrip({ logos = [], heading }: { logos?: string[]; heading: string }) {
  const reduceMotion = useReducedMotion();

  const validLogos = logos.filter((logo) => Boolean(logo.trim()));
  const hasCustomLogos = validLogos.length > 0;

  return (
    <motion.section
      aria-label="Companies and startups I have worked with"
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-20 mx-auto w-full max-w-[1140px] px-5 pt-10 pb-12 md:px-8 md:pt-16 md:pb-12"
    >
      <p className="text-center text-[clamp(1.375rem,6.6vw,1.75rem)] font-semibold leading-tight tracking-tight text-zinc-900 md:text-xl md:leading-snug">
        {heading}
      </p>

      {/* Shell-dev style architectural grid with hairline cell dividers and corner crosshairs */}
      <div className="relative mt-7 md:mt-9">
        <GridCrosshair className="-left-1.5 -top-1.5" />
        <GridCrosshair className="-right-1.5 -top-1.5" />
        <GridCrosshair className="-bottom-1.5 -left-1.5" />
        <GridCrosshair className="-bottom-1.5 -right-1.5" />

        {/* Cells stretch to fill each row, so any number of logos leaves no gap. */}
        <ul className="flex flex-wrap border-l border-t border-black/10">
          {hasCustomLogos
            ? validLogos.map((logo, index) => (
                <li
                  key={`${index}-${logo}`}
                  className="group relative flex grow basis-1/2 sm:basis-1/4 h-28 items-center justify-center border-b border-r border-black/10 bg-white px-5 transition-colors duration-200 hover:bg-neutral-50/70 md:h-40 md:px-6"
                >
                  <div className="relative h-12 w-full max-w-[160px] md:h-16 md:max-w-[200px]">
                    <Image
                      src={logo}
                      unoptimized={!canOptimizeImage(logo)}
                      alt={deriveLabel(logo, index)}
                      fill
                      sizes="200px"
                      draggable={false}
                      className="select-none object-contain opacity-75 grayscale brightness-0 transition-all duration-300 group-hover:scale-105 group-hover:opacity-100"
                    />
                  </div>
                </li>
              ))
            : Array.from({ length: DEMO_CELL_COUNT }, (_, index) => (
                <li
                  key={`demo-logo-${index}`}
                  aria-label={`DemoBrand partner ${index + 1}`}
                  className="group relative flex grow basis-1/2 sm:basis-1/4 h-28 items-center justify-center border-b border-r border-black/10 bg-white px-5 text-neutral-700 transition-colors duration-200 hover:bg-neutral-50/80 hover:text-neutral-950 sm:px-6 md:h-40"
                >
                  <div className="flex w-full items-center justify-center opacity-75 transition-all duration-300 group-hover:scale-105 group-hover:opacity-100">
                    <SingleDemoLogo />
                  </div>
                </li>
              ))}
        </ul>
      </div>
    </motion.section>
  );
}
