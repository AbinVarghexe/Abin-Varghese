// Navbar component - Desktop-only floating navigation
// Mobile uses MobileNav (top) and MobileDock (bottom) components instead
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { ChevronDown, Download } from 'lucide-react';
import { siteCopyDefaults, type SiteCopyContent } from '@/types/site-copy';
import { fetchSiteShellCached } from '@/lib/site-shell-client';

const SECTION_IDS = ['act-01', 'act-02', 'projects', 'about-me', 'contact'] as const;

const NAV_ORDER: Record<string, number> = {
  home: 0,
  skills: 1,
  services: 1,
  projects: 2,
  project: 2,
  work: 2,
  about: 3,
  'about me': 3,
  contact: 4,
};

function getNavOrder(name: string, path: string): number {
  const key = name.trim().toLowerCase();
  if (key in NAV_ORDER) return NAV_ORDER[key];
  const p = path.trim().toLowerCase();
  if (p === '/' || p.includes('act-01')) return 0;
  if (p.includes('skill') || p.includes('service') || p.includes('act-02')) return 1;
  if (p.includes('project') || p.includes('work')) return 2;
  if (p.includes('about')) return 3;
  if (p.includes('contact')) return 4;
  return 99;
}

function resolveSinglePageTarget(path: string, name: string): { href: string; sectionId: string | null } {
  const normalized = path.toLowerCase();
  if (normalized === '/' || normalized === '/#act-01' || normalized === '#act-01') {
    return { href: '/#act-01', sectionId: 'act-01' };
  }
  if (normalized === '/about' || normalized === '/#about' || normalized === '#about' || normalized === '/about-me' || normalized === '/#about-me' || normalized === '#about-me') {
    return { href: '/#about-me', sectionId: 'about-me' };
  }
  if (normalized === '/services' || normalized === '/skills' || normalized === '/#skills' || normalized === '#skills' || normalized === '/#act-02' || name.toLowerCase() === 'skills') {
    return { href: '/#act-02', sectionId: 'act-02' };
  }
  if (normalized === '/projects' || normalized === '/work' || normalized === '/#projects' || normalized === '#projects') {
    return { href: '/#projects', sectionId: 'projects' };
  }
  if (normalized === '/design' || normalized === '/#design' || normalized === '#design') {
    return { href: '/#design', sectionId: 'design' };
  }
  if (normalized === '/achievements' || normalized === '/#achievements' || normalized === '#achievements') {
    return { href: '/#achievements', sectionId: 'achievements' };
  }
  if (normalized === '/testimonials' || normalized === '/#testimonials' || normalized === '#testimonials') {
    return { href: '/#testimonials', sectionId: 'testimonials' };
  }
  if (normalized === '/contact' || normalized === '/#contact' || normalized === '#contact') {
    return { href: '/#contact', sectionId: 'contact' };
  }
  return { href: path, sectionId: null };
}

/* ─────────────────── NavLink ─────────────────────── */
interface NavLinkProps {
  href: string;
  label: string;
  isActive: boolean;
  onNavigate?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

function NavLink({ href, label, isActive, onNavigate }: NavLinkProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <li>
      <Link
        href={href}
        onClick={onNavigate}
        className={`relative text-[15px] transition-all duration-200 ${
          isActive ? 'font-semibold' : 'font-normal'
        }`}
        style={{ color: '#111827' }}
        onMouseEnter={(e) => {
          setIsHovered(true);
          e.currentTarget.style.color = '#374151';
        }}
        onMouseLeave={(e) => {
          setIsHovered(false);
          e.currentTarget.style.color = '#111827';
        }}
      >
        <motion.span
          animate={{ scale: isHovered ? 1.1 : 1 }}
          transition={{ type: 'spring', stiffness: 400, damping: 17 }}
          className="inline-block"
        >
          {label}
        </motion.span>

        {/* hover dot */}
        {!isActive && (
          <motion.span
            className="absolute -bottom-1 left-1/2 w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: '#111827' }}
            initial={{ scale: 0, x: '-50%', opacity: 0 }}
            animate={{ scale: isHovered ? 1 : 0, opacity: isHovered ? 1 : 0, x: '-50%' }}
            transition={{ type: 'spring', stiffness: 400, damping: 17 }}
          />
        )}
      </Link>
    </li>
  );
}

/* ─────────────────── Shared Resume Button ─────────────────────── */
import { ResumeDropdown } from '@/components/common/ResumeDropdown';

function ResumeButton() {
  const [siteCopy, setSiteCopy] = useState<SiteCopyContent>(siteCopyDefaults);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const data = await fetchSiteShellCached();
        if (mounted) setSiteCopy(data.siteCopy || siteCopyDefaults);
      } catch { /* keep defaults */ }
    }
    void load();
    return () => { mounted = false; };
  }, []);

  return (
    <ResumeDropdown 
      align="right" 
      resumeUrl={siteCopy.aboutResumeUrl} 
      designResumeUrl={siteCopy.aboutDesignResumeUrl}
      designerResumeLabel={siteCopy.designerResumeLabel}
      designerResumeDesc={siteCopy.designerResumeDesc}
      developerResumeLabel={siteCopy.developerResumeLabel}
      developerResumeDesc={siteCopy.developerResumeDesc}
      dropdownTitle={siteCopy.resumeDropdownTitle}
    >
          <motion.div
            whileHover={{ scale: 1.04, boxShadow: '0 8px 24px rgba(0,32,215,0.35)' }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="inline-flex appearance-none items-center gap-1.5 rounded-full border-none px-3.5 py-2 font-['Poppins',sans-serif] text-[12.5px] font-medium text-white cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-white/40"
            style={{ background: 'linear-gradient(180deg, #5B74FF 0%, #001BB0 100%)' }}
          >
            <Download className="h-4 w-4" strokeWidth={2} />
            {siteCopy.resumeButtonLabel}
            <ChevronDown className="h-3.5 w-3.5" strokeWidth={2.4} />
          </motion.div>
        </ResumeDropdown>
  );
}

/* ═══════════════════════ Navbar ═══════════════════════ */
export default function Navbar() {
  const pathname = usePathname();
  const [siteCopy, setSiteCopy] = useState<SiteCopyContent>(siteCopyDefaults);
  const [activeSection, setActiveSection] = useState<string>('act-01');

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const data = await fetchSiteShellCached();
        if (mounted) setSiteCopy(data.siteCopy || siteCopyDefaults);
      } catch { /* keep defaults */ }
    }
    void load();
    return () => { mounted = false; };
  }, []);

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

  const handleSmoothScroll = (sectionId: string | null) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (pathname === '/' && sectionId) {
      const target = document.getElementById(sectionId);
      if (target) {
        e.preventDefault();
        setActiveSection(sectionId);
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        window.history.replaceState(null, '', `/#${sectionId}`);
      }
    }
  };

  return (
    <>
      <div className="agent-offset fixed top-0 left-0 right-0 z-[110] flex justify-center pointer-events-none">
        <motion.nav
          initial={{ opacity: 0, y: -60, scale: 0.9 }}
          animate={{
            opacity: 1,
            y: 40,
            scale: 1,
          }}
          transition={{ type: 'spring', stiffness: 260, damping: 30, opacity: { duration: 0.5 } }}
          className="w-full pointer-events-auto shadow-lg"
          style={{
            // Final geometry is static — animating width/height/border-width
            // (layout properties) caused a full reflow layout pass on every
            // spring frame. Transform + opacity only now.
            width: '50%',
            minWidth: '600px',
            maxWidth: '740px',
            height: '62px',
            borderRadius: '60px',
            borderStyle: 'solid',
            borderWidth: '1px',
            borderColor: 'rgba(0,0,0,0.1)',
            backgroundColor: 'rgba(236,236,236,0.7)',
            backdropFilter: 'blur(16px) saturate(180%)',
            WebkitBackdropFilter: 'blur(16px) saturate(180%)',
            color: '#111827',
          }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-5 lg:px-6 h-full">
            <div className="flex items-center justify-between h-full">
              {/* Logo + sound toggle */}
              <div className="relative z-10 flex items-center gap-2.5">
              <Link
                href="/#act-01"
                onClick={handleSmoothScroll('act-01')}
                className="relative z-10 transition-opacity hover:opacity-80"
                aria-label="Abin Varghese Home"
              >
                <Image
                  src="/Logo.svg"
                  alt="Abin Varghese logo"
                  width={38}
                  height={32}
                  className="h-8 w-auto"
                  priority
                />
              </Link>
              </div>

              {/* Centered nav links */}
              <ul className="hidden md:flex items-center gap-5 absolute left-1/2 transform -translate-x-1/2">
                {[...siteCopy.navLinks]
                  .sort((a, b) => getNavOrder(a.name, a.path) - getNavOrder(b.name, b.path))
                  .map((link) => {
                  const target = resolveSinglePageTarget(link.path, link.name);
                  const displayLabel = link.name === 'Services' ? 'Skills' : link.name;
                  const isActive =
                    pathname === '/' && target.sectionId
                      ? activeSection === target.sectionId
                      : pathname === link.path;

                  return (
                    <NavLink
                      key={link.path}
                      href={target.href}
                      label={displayLabel}
                      isActive={isActive}
                      onNavigate={handleSmoothScroll(target.sectionId)}
                    />
                  );
                })}
              </ul>

              {/* Gradient resume button */}
              <ResumeButton />
            </div>
          </div>
        </motion.nav>
      </div>
    </>
  );
}
