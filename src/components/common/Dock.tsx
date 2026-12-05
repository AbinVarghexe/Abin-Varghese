'use client';

import React, { useEffect, useState } from 'react';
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

function extractSectionId(link: string): string | null {
  const hashIndex = link.indexOf('#');
  if (hashIndex === -1) return null;
  return link.slice(hashIndex + 1) || null;
}

export const Dock: React.FC<DockProps> = ({ items = [], className = '' }) => {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const [activeSection, setActiveSection] = useState<string>('act-01');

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

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateActiveSection);
    };

    updateActiveSection();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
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
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      window.history.replaceState(null, '', `/#${sectionId}`);
    }
  };

  return (
    <nav
      aria-label="Mobile navigation"
      className={`fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-50 -translate-x-1/2 ${className}`}
    >
      <m.div
        className="flex items-center justify-center gap-1 rounded-full border border-black/10 px-2 py-1.5 shadow-[0_12px_36px_-8px_rgba(11,11,12,0.2)]"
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
      className="relative flex min-h-11 min-w-[54px] flex-col items-center justify-center rounded-full px-2.5 py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b0b0c]"
    >
      {isActive && (
        <m.span
          layoutId="dock-active-pill"
          transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 30 }}
          className="absolute inset-0 rounded-full bg-[#0b0b0c] shadow-[0_4px_14px_rgba(11,11,12,0.24)]"
        />
      )}

      <m.div
        className="relative z-10 flex flex-col items-center justify-center gap-0.5"
        whileTap={reduceMotion ? undefined : { scale: 0.9 }}
        animate={reduceMotion ? undefined : { scale: isActive ? 1.04 : 1 }}
        transition={{ type: 'spring', stiffness: 450, damping: 22 }}
      >
        {item.icon ? (
          <item.icon
            className="h-4 w-4 transition-colors duration-200"
            style={{ color: isActive ? '#ffffff' : '#3f3f46' }}
            strokeWidth={isActive ? 2.15 : 1.8}
          />
        ) : null}
        <span
          className="text-[10px] font-medium leading-none tracking-tight transition-colors duration-200"
          style={{ color: isActive ? '#ffffff' : '#3f3f46' }}
        >
          {item.name}
        </span>
      </m.div>
    </Link>
  );
};
