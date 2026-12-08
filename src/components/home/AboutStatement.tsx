'use client';

import { Fragment, useRef, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import FloatingIsland from './FloatingIsland';

type Token =
  | { kind: 'word'; text: string; accent?: boolean }
  | { kind: 'sticker'; text: string; rotate: number };

/**
 * The statement, as words plus inline stickers. Accent words finish in royal
 * blue. Edit the copy here; stickers sit between words so they stay in place
 * at every screen width.
 */
const STATEMENT: Token[] = [
  ...'I'.split(' ').map((text) => ({ kind: 'word' as const, text })),
  { kind: 'sticker', text: 'Professional pixel-pusher', rotate: -5 },
  ...'design and build my own work, so nothing gets lost between Figma and production. Now I’m'.split(' ').map((text) => ({ kind: 'word' as const, text })),
  { kind: 'sticker', text: 'Nerding out on AI', rotate: 4 },
  ...'building AI tools too,'.split(' ').map((text) => ({ kind: 'word' as const, text })),
  ...'from first sketch to the last line of code.'.split(' ').map((text) => ({ kind: 'word' as const, text, accent: true })),
];

const WORD_COUNT = STATEMENT.filter((token) => token.kind === 'word').length;

/* Reveal tuning: the statement is pinned while the visitor scrolls through a
   taller section; this slice of that scroll drives the sweep. */
const REVEAL_START = 0.04;
const REVEAL_END = 0.78; // leaves the last ~20% of the pin to hold the finished statement before release
/** How many words are mid-transition at once (the visible colour "wave"). */
const WAVE_WORDS = 5;
const WAVE = (REVEAL_END - REVEAL_START) * (WAVE_WORDS / WORD_COUNT);

// Same colour format everywhere so framer can interpolate between them.
const COLOR_UNREAD = 'rgba(0, 32, 215, 0.2)';
const COLOR_WAVE = 'rgba(0, 32, 215, 1)';
const COLOR_WAVE_ACCENT = 'rgba(91, 116, 255, 1)';
const COLOR_READ = 'rgba(10, 10, 10, 1)';
const COLOR_READ_ACCENT = 'rgba(0, 32, 215, 1)';

function RevealWord({ text, accent, progress, index }: { text: string; accent?: boolean; progress: MotionValue<number>; index: number }) {
  // Each word starts pale, passes through royal blue, then settles: black, or blue for the closing phrase.
  const start = REVEAL_START + (REVEAL_END - REVEAL_START - WAVE) * (index / Math.max(WORD_COUNT - 1, 1));
  const color = useTransform(
    progress,
    [start, start + WAVE / 2, start + WAVE],
    accent ? [COLOR_UNREAD, COLOR_WAVE_ACCENT, COLOR_READ_ACCENT] : [COLOR_UNREAD, COLOR_WAVE, COLOR_READ]
  );

  return <motion.span style={{ color }}>{text}</motion.span>;
}

function Sticker({ text, rotate }: { text: string; rotate: number }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.span
      initial={reduceMotion ? false : { scale: 0.4, opacity: 0, rotate: 0 }}
      whileInView={{ scale: 1, opacity: 1, rotate }}
      viewport={{ once: true, margin: '-10% 0px' }}
      whileHover={reduceMotion ? undefined : { rotate: rotate * -1, scale: 1.05 }}
      transition={{ type: 'spring', stiffness: 260, damping: 14 }}
      className="relative z-10 mx-[0.12em] inline-block whitespace-nowrap rounded-full bg-[#0020d7] px-[0.9em] py-[0.45em] align-middle text-[0.875rem] md:text-[clamp(0.75rem,1.25vw,1.125rem)] font-medium leading-none tracking-normal text-white shadow-[0_8px_24px_rgba(0,32,215,0.35)] md:mx-[-0.35em]"
    >
      {text}
    </motion.span>
  );
}

function Statement({ progress }: { progress: MotionValue<number> }): ReactNode {
  let wordIndex = 0;
  // The spaces let phones justify the words as running text; the desktop flex row ignores them.
  return STATEMENT.map((token, i) => (
    <Fragment key={i}>
      {token.kind === 'sticker' ? (
        <Sticker text={token.text} rotate={token.rotate} />
      ) : (
        <RevealWord text={token.text} accent={token.accent} progress={progress} index={wordIndex++} />
      )}{' '}
    </Fragment>
  ));
}

const MOBILE_DOTS = [
  '12% 18%',
  '82% 14%',
  '18% 78%',
  '86% 74%',
  '48% 12%',
  '54% 86%',
] as const;

function MobileDecorations() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-clip md:hidden">
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 50%, rgba(125,163,246,0.16), transparent 62%)',
        }}
      />
      {MOBILE_DOTS.map((pos, index) => {
        const [left, top] = pos.split(' ');
        return (
          <span
            key={index}
            className="absolute h-[5px] w-[5px] rounded-full bg-[rgba(124,108,255,0.5)]"
            style={{ left, top }}
          />
        );
      })}
      <FloatingIsland
        className="left-[4%] top-[10%] w-[64px]"
        parallax={-0.04}
        delay={0.3}
        duration={6.8}
        amplitude={10}
        tilt={-5}
      />
      <FloatingIsland
        className="bottom-[13%] right-[5%] w-[72px]"
        parallax={0.04}
        flip
        delay={0.6}
        duration={7.4}
        amplitude={12}
        tilt={4}
      />
    </div>
  );
}

/**
 * "A bit about me": the statement stays pinned on screen while the visitor
 * scrolls through a taller section, and a colour wave sweeps through it word
 * by word. With reduced motion it is a normal one-screen section, fully shown.
 */
export default function AboutStatement() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  const fullyShown = useTransform(scrollYProgress, () => 1);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="about-statement-label"
      className={`relative z-20 w-full bg-transparent ${reduceMotion ? '' : 'h-[135svh] md:h-[260svh]'}`}
    >
      <div className="sticky top-0 flex min-h-[76svh] w-full flex-col items-center justify-center px-5 pt-12 pb-12 md:min-h-[100svh] md:px-10 md:pt-32 md:pb-20">
        <MobileDecorations />
        <span aria-hidden="true" className="mb-2 inline-flex text-[#0020d7]/75 md:hidden">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2L8 0Z" />
          </svg>
        </span>
        <p
          id="about-statement-label"
          className="relative z-10 mb-5 text-center font-['Poppins',sans-serif] text-sm font-semibold tracking-tight text-zinc-800 md:mb-10 md:text-lg"
        >
          A bit{" "}
          <span className="text-[#0020d7]">
            about me
          </span>
        </p>
        <p className="relative z-10 mx-auto max-w-[1180px] text-justify [text-align-last:center] text-[clamp(1.75rem,8.4vw,2.5rem)] font-semibold leading-[1.22] tracking-[-0.04em] md:flex md:flex-wrap md:items-center md:justify-center md:text-center md:gap-x-[0.24em] md:gap-y-[0.08em] md:text-[clamp(1.625rem,4.8vw,4.5rem)] md:leading-[1.04] md:tracking-[-0.045em]">
          <Statement progress={reduceMotion ? fullyShown : scrollYProgress} />
        </p>
      </div>
    </section>
  );
}
