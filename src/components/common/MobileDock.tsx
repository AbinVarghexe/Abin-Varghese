'use client';

import React, { useEffect, useState } from 'react';
import { Dock } from './Dock';
import { Home, User, Briefcase, Zap, Mail, type LucideIcon } from 'lucide-react';
import { siteCopyDefaults, type SiteCopyContent } from '@/types/site-copy';
import { fetchSiteShellCached } from '@/lib/site-shell-client';

const iconMap: Record<string, LucideIcon> = {
  home: Home,
  about: User,
  skills: Zap,
  services: Zap,
  projects: Briefcase,
  contact: Mail,
};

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

function toSinglePageHref(path: string, name: string): string {
  const key = path.toLowerCase();
  if (key === "/" || key === "/#act-01" || key === "#act-01") return "/#act-01";
  if (key === "/about" || key === "/#about" || key === "#about" || key === "/about-me" || key === "/#about-me") return "/#about-me";
  if (key === "/services" || key === "/skills" || key === "/#skills" || name.toLowerCase() === "skills") return "/#act-02";
  if (key === "/projects" || key === "/#projects" || key === "#projects") return "/#projects";
  if (key === "/contact" || key === "/#contact" || key === "#contact") return "/#contact";
  if (path.startsWith("/#") || path.startsWith("#")) return path.startsWith("#") ? `/${path}` : path;
  return path;
}

export const MobileDock: React.FC = () => {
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

  const items = [...siteCopy.navLinks]
    .sort((a, b) => getNavOrder(a.name, a.path) - getNavOrder(b.name, b.path))
    .map(link => ({
    name: link.name === "Services" ? "Skills" : link.name,
    link: toSinglePageHref(link.path, link.name),
    icon: iconMap[link.name.toLowerCase()] || Home,
  }));

  return <Dock items={items} />;
};
