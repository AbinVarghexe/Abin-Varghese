'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion as m, useReducedMotion } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LucideIcon } from 'lucide-react';

interface DockItem {
  name: string;
  link: string;
  icon?: LucideIcon;
}

interface DockProps {
  items?: DockItem[];
  className?: string;
}

const SECTION_IDS = ['act-01', 'act-02', 'projects', 'about-me', 'contact'] as const;

/** Quiet time after the last scroll event before the highlight follows the page again. */
const TAP_SCROLL_SETTLE_MS = 160;
const PILL_SPRING = { type: 'spring', stiffness: 380, damping: 32, mass: 0.8 } as const;

function extractSectionId(link: string): string | null {
  const hashIndex = link.indexOf('#');
  if (hashIndex === -1) return null;
  return link.slice(hashIndex + 1) || null;
}

export const Dock: React.FC<DockProps> = ({ items = [], className = '' }) => {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const [activeSection, setActiveSection] = useState<string>('act-01');
  // Set while a tap is scrolling the page, so the highlight glides straight to the target.
  const tapScrollTimer = useRef(0);

  useEffect(() => {
    if (pathname !== '/') return;

    let rafId = 0;
    const updateActiveSection = () => {
      rafId = 0;
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80;
      if (atBottom && document.getElementById('contact')) {
        setActiveSection('contact');
        return;
      }

      const triggerY = window.innerHeight * 0.38;
      let current: string = SECTION_IDS[0];
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= triggerY) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    const releaseTapScroll = () => {
      tapScrollTimer.current = 0;
      updateActiveSection();
    };

    const onScroll = () => {
      if (tapScrollTimer.current) {
        window.clearTimeout(tapScrollTimer.current);
        tapScrollTimer.current = window.setTimeout(releaseTapScroll, TAP_SCROLL_SETTLE_MS);
        return;
      }
      if (!rafId) rafId = window.requestAnimationFrame(updateActiveSection);
    };

    updateActiveSection();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.clearTimeout(tapScrollTimer.current);
      tapScrollTimer.current = 0;
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [pathname]);

  const activeIndex = items.findIndex((item) => {
    if (pathname === '/') {
      const sectionId = extractSectionId(item.link);
      return sectionId ? sectionId === activeSection : false;
    }
    return item.link === pathname;
  });

  const handleNavigate = (e: React.MouseEvent<HTMLAnchorElement>, link: string) => {
    if (pathname !== '/') return;
    const sectionId = extractSectionId(link);
    if (!sectionId) return;
    const target = document.getElementById(sectionId);
    if (target) {
      e.preventDefault();
      setActiveSection(sectionId);
      window.clearTimeout(tapScrollTimer.current);
      // The fallback releases the highlight if the page is already there and never scrolls.
      tapScrollTimer.current = window.setTimeout(() => {
        tapScrollTimer.current = 0;
      }, TAP_SCROLL_SETTLE_MS * 4);
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      window.history.replaceState(null, '', `/#${sectionId}`);
    }
  };

  return (
    <nav
      aria-label="Mobile navigation"
      className={`fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 mx-auto w-fit ${className}`}
    >
      <m.div
        className="grid auto-cols-fr grid-flow-col gap-0.5 rounded-[20px] border border-black/[0.08] p-1 shadow-[0_8px_24px_-10px_rgba(11,11,12,0.22)]"
        initial={reduceMotion ? false : { y: 80, opacity: 0, scale: 0.92 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 360, damping: 28, delay: 0.15 }}
        style={{
          backgroundColor: 'rgba(244, 244, 246, 0.82)',
          backdropFilter: 'blur(18px) saturate(180%)',
          WebkitBackdropFilter: 'blur(18px) saturate(180%)',
        }}
      >
        {items.map((item, i) => (
          <DockIcon
            key={item.name}
            item={item}
            isActive={activeIndex === i}
            reduceMotion={Boolean(reduceMotion)}
            onNavigate={(e) => handleNavigate(e, item.link)}
          />
        ))}
      </m.div>
    </nav>
  );
};

interface DockIconProps {
  item: DockItem;
  isActive: boolean;
  reduceMotion: boolean;
  onNavigate: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

const DockIcon: React.FC<DockIconProps> = ({
  item,
  isActive,
  reduceMotion,
  onNavigate,
}) => {
  return (
    <Link
      href={item.link}
      onClick={onNavigate}
      aria-label={item.name}
      aria-current={isActive ? 'page' : undefined}
      className="relative flex h-11 min-w-[52px] flex-col items-center justify-center rounded-2xl px-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0020d7]"
    >
      {isActive && (
        <m.span
          layoutId="dock-active-pill"
          transition={reduceMotion ? { duration: 0 } : PILL_SPRING}
          className="absolute inset-0 bg-[linear-gradient(180deg,#3d62f0_0%,#0020d7_100%)] shadow-[0_3px_10px_rgba(0,32,215,0.24)]"
          // inline radius lets framer keep the corners true while the pill stretches
          style={{ borderRadius: 16 }}
        />
      )}

      <m.div
        className="relative z-10 flex flex-col items-center justify-center gap-1"
        whileTap={reduceMotion ? undefined : { scale: 0.88 }}
        animate={reduceMotion ? undefined : { scale: isActive ? 1.02 : 1 }}
        transition={PILL_SPRING}
      >
        {item.icon ? (
          <item.icon
            className="h-[18px] w-[18px] transition-colors duration-300"
            style={{ color: isActive ? '#ffffff' : '#3f3f46' }}
            strokeWidth={isActive ? 2.15 : 1.8}
          />
        ) : null}
        <span
          className="text-[10px] font-medium leading-none tracking-tight transition-colors duration-300"
          style={{ color: isActive ? '#ffffff' : '#3f3f46' }}
        >
          {item.name}
        </span>
      </m.div>
    </Link>
  );
};
