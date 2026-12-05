'use client';

import { memo, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

import { HeroContent } from '@/lib/hero-content-defaults';
import { usePreview } from '@/lib/contexts/PreviewContext';
import type { HomeContent } from '@/lib/home-content-defaults';
import { ResumeDropdown } from '@/components/common/ResumeDropdown';
import type { SiteCopyContent } from '@/types/site-copy';
import { useJarvisStore } from '@/store/useJarvisStore';
import { SelectionFrame } from '@/components/story/HeroDesignLayer';
import FloatingIsland from './FloatingIsland';

const EASE = [0.22, 1, 0.36, 1] as const;

/* ─────────── Original hero background (kept as-is) ─────────── */
const dotPositions = [
  '10% 16%', '21% 38%', '36% 22%', '62% 28%',
  '74% 14%', '84% 40%', '15% 72%', '32% 84%',
  '54% 76%', '69% 88%', '88% 68%',
];

function FloatingDots() {
  return (
    <>
      {dotPositions.map((pos, i) => {
        const [lx, ly] = pos.split(' ');
        return (
          <span
            key={i}
            className="pointer-events-none absolute h-[5px] w-[5px] rounded-full bg-[rgba(124,108,255,0.55)]"
            style={{ left: lx, top: ly }}
          />
        );
      })}
    </>
  );
}

function HeroBackground() {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-0"
      style={{
        maskImage: 'linear-gradient(to bottom, black 80%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(to bottom, black 80%, transparent 100%)',
      }}
    >
      <div className="absolute inset-0 bg-transparent" />

      {/* soft radial glows */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            radial-gradient(circle at 20% 20%, rgba(125,163,246,0.13), transparent 32%),
            radial-gradient(circle at 80% 25%, rgba(0,32,215,0.08), transparent 30%),
            radial-gradient(circle at 50% 80%, rgba(125,163,246,0.09), transparent 38%)
          `,
        }}
      />

      <FloatingDots />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(125,163,246,0.09),transparent_40%)]" />
    </div>
  );
}

/* ─────────── Foreground islands: three small drifting flower clouds ─────────── */
function HeroIslands() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-10 overflow-clip">
      <FloatingIsland className="left-[4%] top-[24%] w-[66px] sm:w-[78px] md:left-[7%] md:top-[30%] md:w-[120px] lg:w-[150px]" parallax={-0.08} delay={0.5} duration={6.5} tilt={-4} />
      <FloatingIsland className="right-[4%] top-[21%] w-[58px] sm:w-[68px] md:right-[8%] md:top-[22%] md:w-[104px] lg:w-[130px]" parallax={0.06} flip delay={0.8} duration={7.5} amplitude={12} tilt={5} />
      <FloatingIsland className="bottom-[7%] right-[10%] hidden w-[110px] md:block lg:w-[140px]" parallax={-0.05} delay={1.1} duration={7} tilt={3} />
    </div>
  );
}

/* ─────────── One headline line that slides up out of a mask ─────────── */
function RevealLine({ children, delay, className = '' }: { children: ReactNode; delay: number; className?: string }) {
  const reduceMotion = useReducedMotion();
  return (
    <span className={`block overflow-hidden pt-[0.32em] -mt-[0.32em] pb-[0.24em] -mb-[0.32em] ${className}`}>
      <motion.span
        className="flex flex-wrap items-center justify-center gap-x-[0.18em]"
        initial={reduceMotion ? false : { y: '105%' }}
        animate={{ y: '0%' }}
        transition={{ duration: 0.9, delay, ease: EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/* ─────────── Original waving hand (same motion as the old hero) ─────────── */
function WavingHand() {
  const reduceMotion = useReducedMotion();
  return (
    <motion.span
      aria-hidden
      style={{ display: 'inline-block' }}
      animate={reduceMotion ? undefined : { rotate: [0, 14, -8, 14, -4, 10, 0] }}
      transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 1, ease: 'easeInOut' }}
      className="origin-bottom-right text-[0.88em] leading-none"
    >
      👋
    </motion.span>
  );
}

/* ─────────── Inline character head set into the headline (no box) ─────────── */
function InlineCharacter({ onClick }: { onClick: () => void }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label="Ask Abin's AI agent"
      whileHover={reduceMotion ? undefined : { scale: 1.08, rotate: -6 }}
      whileTap={{ scale: 0.95 }}
      className="relative z-10 -my-[0.26em] inline-block h-[1.35em] w-[1.35em] shrink-0 align-middle focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0020d7]"
    >
      <motion.span
        className="block h-full w-full"
        animate={reduceMotion ? undefined : { y: ['0%', '-5%', '0%'], rotate: [-4, 4, -4] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Image
          src="/characters/abin-head-320.webp"
          alt=""
          width={320}
          height={319}
          sizes="(max-width: 768px) 72px, 160px"
          priority
          draggable={false}
          className="h-full w-full select-none object-contain"
        />
      </motion.span>
    </motion.button>
  );
}

/* ─────────── Original pill buttons (from the old hero) ─────────── */
const PILL_BASE =
  "group inline-flex items-center gap-2.5 rounded-full border-[2.5px] border-[#929292] py-1.5 pl-5 pr-1.5 font-['Poppins',sans-serif] text-[14.5px] font-medium transition-transform active:scale-[0.96] sm:gap-3 sm:pl-6 md:py-2 md:pl-8 md:pr-2 md:text-[15px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0020d7]";
const PILL_PRIMARY = 'btn-liquid-primary text-white hover:shadow-[0_22px_52px_rgba(0,32,215,0.38)]';
const PILL_PRIMARY_STYLE = { background: 'linear-gradient(180deg, #7da3f6 0%, #0020d7 100%)' } as const;
const PILL_SECONDARY = 'btn-liquid-secondary bg-white text-slate-800';
const PILL_ICON =
  'flex h-8 w-8 items-center justify-center rounded-full transition-transform group-hover:rotate-45 md:h-10 md:w-10';

/* ═══════════════════════════ Section ════════════════════════════ */
const Herosection = ({
  data: initialData,
  homeLinks,
  siteCopy,
}: {
  data: HeroContent;
  homeLinks: Pick<HomeContent, 'socialLinks' | 'otherSocialLinks' | 'pageLinks'>;
  statusLine?: string;
  siteCopy: Pick<
    SiteCopyContent,
    'heroMobileCtaLabel' | 'heroMobileResumeLabel' | 'designerResumeLabel' | 'designerResumeDesc' | 'developerResumeLabel' | 'developerResumeDesc' | 'resumeDropdownTitle'
  >;
}) => {
  const { previewData, isPreviewing } = usePreview();
  const openJarvis = useJarvisStore((state) => state.openJarvis);
  const reduceMotion = useReducedMotion();

  // Real-time override from admin panel
  const data = isPreviewing ? { ...initialData, ...previewData } : initialData;
  const name = data.heroName.replace(/\.$/, '').trim();
  // "Abin Varghese" → first name before the head, the rest after it
  const [firstName, ...restOfName] = name.split(' ');
  const lastName = restOfName.join(' ');

  const handleProjectsScroll = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById('projects');
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      window.history.replaceState(null, '', '/#projects');
    }
  };

  return (
    <section className="relative flex w-full flex-col bg-transparent text-black md:min-h-[100svh]">
      <HeroBackground />
      <HeroIslands />

      {/* ── Headline block ─────────────────────────────────────── */}
      <div className="relative z-20 flex flex-1 flex-col items-center justify-center px-4 pt-[33svh] pb-12 sm:px-6 md:px-8 md:pt-32 md:pb-10">
        <h1 className="text-center text-[42px] font-semibold leading-[1.05] tracking-[-0.04em] sm:text-[52px] md:text-[clamp(2.25rem,6.2vw,5.75rem)] md:leading-[0.82] md:tracking-[-0.05em]">
          <RevealLine delay={0.05} className="text-[0.68em] font-medium text-black/80 md:text-[1em] md:font-semibold md:text-black">
            <span>Hi,</span>
            <WavingHand />
            <span>I&apos;m</span>
          </RevealLine>
          <RevealLine delay={0.15} className="relative z-20 mt-[0.14em] text-[0.88em] whitespace-nowrap text-[#0020d7] md:mt-0 md:text-[1em]">
            <span>{firstName}</span>
            <InlineCharacter onClick={() => openJarvis()} />
            {lastName ? <span>{lastName}</span> : null}
          </RevealLine>
          <span className="mt-[0.34em] block md:mt-[0.28em]">
            <SelectionFrame>
              <RevealLine delay={0.25}>
                <span data-frame-target className="whitespace-nowrap text-[0.76em] font-semibold text-black/90 md:text-[1em] md:text-black">designer &amp; developer</span>
              </RevealLine>
            </SelectionFrame>
          </span>
        </h1>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.45, ease: EASE }}
          className="mt-6 flex flex-col items-center gap-2.5 text-center text-[15px] leading-[1.55] md:mt-10 md:gap-1.5 md:text-[17px] md:leading-snug"
        >
          <p className="max-w-[32ch] text-black/75 sm:max-w-none">I design interfaces and build them in React and Next.js, from Kerala, India.</p>
          <p className="text-[14px] text-black/75 md:text-[16px]">
            <button
              type="button"
              onClick={() => openJarvis()}
              className="font-medium text-[#0020d7] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0020d7]"
            >
              Ask my AI agent
            </button>{' '}
            anything about my work.
          </p>

          <div className="mt-4 flex flex-col items-center gap-2.5 md:mt-8 md:flex-row md:justify-center md:gap-4">
            <Link href="/#projects" onClick={handleProjectsScroll} className={`${PILL_BASE} ${PILL_PRIMARY} w-[196px] justify-between py-1 pl-4 pr-1 text-[13.5px] md:w-auto md:py-2 md:pl-8 md:pr-2 md:text-[15px]`} style={PILL_PRIMARY_STYLE}>
              <span className="flex-1 whitespace-nowrap text-center md:min-w-[88px] md:flex-none">{data.heroCtaPrimaryLabel}</span>
              <span className={`${PILL_ICON} shrink-0 bg-white`}>
                <ArrowUpRight className="h-[15px] w-[15px] text-[#0020d7] md:h-[18px] md:w-[18px]" strokeWidth={2.4} />
              </span>
            </Link>
            <ResumeDropdown
              align="center"
              designerResumeLabel={siteCopy.designerResumeLabel}
              designerResumeDesc={siteCopy.designerResumeDesc}
              developerResumeLabel={siteCopy.developerResumeLabel}
              developerResumeDesc={siteCopy.developerResumeDesc}
              dropdownTitle={siteCopy.resumeDropdownTitle}
            >
              <button type="button" className={`${PILL_BASE} ${PILL_SECONDARY} w-[196px] justify-between py-1 pl-4 pr-1 text-[13.5px] md:w-auto md:py-2 md:pl-8 md:pr-2 md:text-[15px]`}>
                <span className="flex-1 whitespace-nowrap text-center md:min-w-[80px] md:flex-none">{siteCopy.heroMobileResumeLabel}</span>
                <span className={`${PILL_ICON} shrink-0 bg-slate-100`}>
                  <ArrowUpRight className="h-[15px] w-[15px] text-slate-800 md:h-[18px] md:w-[18px]" strokeWidth={2.2} />
                </span>
              </button>
            </ResumeDropdown>
          </div>
        </motion.div>
      </div>

    </section>
  );
};

export default memo(Herosection);
