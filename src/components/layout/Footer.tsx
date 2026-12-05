"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { IconBrandBehance, IconBrandGithub, IconBrandInstagram, IconBrandLinkedin, IconMail } from "@tabler/icons-react";
import FooterScene from "@/components/layout/FooterScene";
import { CASE_STUDIES } from "@/lib/case-studies";
import { homeContentDefaults } from "@/lib/home-content-defaults";
import { fetchSiteShellCached } from "@/lib/site-shell-client";
import { contactSectionDefaults } from "@/types/contact";
import { siteCopyDefaults, type PublicSiteShellContent } from "@/types/site-copy";

interface FooterLink {
  label: string;
  href: string;
}

interface FooterColumn {
  title: string;
  links: FooterLink[];
}

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--story-act-blue)]";
const LINK = `inline-flex min-h-10 items-center text-[15px] text-black/55 transition-all duration-200 hover:translate-x-0.5 hover:text-black ${FOCUS}`;

const DEFAULT_SHELL: PublicSiteShellContent = {
  siteCopy: siteCopyDefaults,
  socialLinks: homeContentDefaults.socialLinks,
  contactSettings: contactSectionDefaults,
};

/** Admin content points "Skills" and "About" at old anchors; map them to the current homepage sections. */
const navHref = (path: string) => {
  if (path === "/#skills") return "/#act-02";
  if (path === "/#about" || path === "/about") return "/#about-me";
  return path;
};

const NAV_ORDER: Record<string, number> = {
  home: 0,
  skills: 1,
  services: 1,
  projects: 2,
  project: 2,
  work: 2,
  about: 3,
  "about me": 3,
  contact: 4,
};

function buildColumns({ siteCopy }: PublicSiteShellContent, email: string): FooterColumn[] {
  return [
    {
      title: "Explore",
      links: [...siteCopy.navLinks]
        .sort((a, b) => (NAV_ORDER[a.name.trim().toLowerCase()] ?? 99) - (NAV_ORDER[b.name.trim().toLowerCase()] ?? 99))
        .map((link) => ({ label: link.name, href: navHref(link.path) })),
    },
    {
      title: "Work",
      links: [
        { label: "All projects", href: "/projects" },
        { label: "Design", href: "/#design" },
        ...CASE_STUDIES.map((study) => ({ label: study.name, href: `/work/${study.slug}` })),
      ],
    },
    {
      title: "More",
      links: [
        { label: "About me", href: "/#about-me" },
        { label: "Services", href: "/services" },
        { label: "Contact", href: "/#contact" },
        { label: "Text for agents", href: "/agents" },
      ],
    },
    {
      title: "Hire me",
      links: [
        { label: siteCopy.developerResumeLabel, href: siteCopy.aboutResumeUrl },
        { label: siteCopy.designerResumeLabel, href: siteCopy.aboutDesignResumeUrl },
        { label: "Email me", href: `mailto:${email}` },
      ],
    },
  ];
}

function useShellContent() {
  const [shell, setShell] = useState<PublicSiteShellContent>(DEFAULT_SHELL);

  useEffect(() => {
    let mounted = true;
    fetchSiteShellCached()
      .then((data) => {
        if (!mounted) return;
        setShell({
          siteCopy: data.siteCopy || DEFAULT_SHELL.siteCopy,
          socialLinks: data.socialLinks || DEFAULT_SHELL.socialLinks,
          contactSettings: data.contactSettings || DEFAULT_SHELL.contactSettings,
        });
      })
      .catch((error: unknown) => {
        // The defaults stay on screen; the failure is still worth seeing.
        console.warn("Footer content could not be loaded", error);
      });
    return () => {
      mounted = false;
    };
  }, []);

  return shell;
}

function Brand({ shell, email }: { shell: PublicSiteShellContent; email: string }) {
  const { siteCopy, socialLinks } = shell;
  const reduced = useReducedMotion() ?? false;
  const socials = [
    { label: "GitHub", href: socialLinks.github, Icon: IconBrandGithub },
    { label: "LinkedIn", href: socialLinks.linkedin, Icon: IconBrandLinkedin },
    { label: "Behance", href: socialLinks.behance, Icon: IconBrandBehance },
    { label: "Instagram", href: socialLinks.instagram, Icon: IconBrandInstagram },
    { label: "Email", href: `mailto:${email}`, Icon: IconMail },
  ].filter((social) => Boolean(social.href));

  return (
    <div className="flex max-w-sm flex-col items-start gap-4">
      <Link href="/" aria-label="Abin Varghese, home" className={`group flex min-h-11 items-center gap-2.5 ${FOCUS}`}>
        <Image src="/Logo.svg" alt="" width={36} height={32} className="h-8 w-auto transition-transform duration-200 group-hover:-rotate-3 group-hover:scale-105" />
        <span className="text-2xl font-semibold tracking-tight text-black">Abin Varghese</span>
      </Link>
      <p className="text-pretty text-[15px] leading-relaxed text-black/70">{siteCopy.footerSupportCopy}</p>
      <ul className="-ml-3 flex flex-wrap">
        {socials.map(({ label, href, Icon }) => (
          <motion.li
            key={label}
            whileHover={reduced ? undefined : { y: -3, scale: 1.12 }}
            whileTap={reduced ? undefined : { scale: 0.92 }}
            transition={{ type: "spring", stiffness: 380, damping: 18 }}
          >
            <a href={href} aria-label={label} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})} className={`flex h-11 w-11 items-center justify-center rounded-full text-black/80 transition-colors hover:text-[var(--story-act-blue)] ${FOCUS}`}>
              <Icon aria-hidden size={20} stroke={1.8} />
            </a>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

function LinkColumn({ title, links }: FooterColumn) {
  return (
    <nav aria-label={title} className="flex flex-col items-start gap-2">
      <p className="text-[15px] font-semibold text-black">{title}</p>
      <ul className="flex flex-col items-start">
        {links.map((link) => (
          <li key={`${link.label}-${link.href}`}>
            <Link href={link.href} className={LINK}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function Footer() {
  const shell = useShellContent();
  const { siteCopy, contactSettings } = shell;
  const email = siteCopy.footerEmail || contactSettings.contactEmail;
  const wordmark = (siteCopy.footerLargeText.trim().split(/\s+/)[0] || "abin").toLowerCase();

  return (
    <footer className="relative z-20 w-full overflow-hidden bg-white pb-20 md:pb-0">
      {/* Sky, fading up into the white of the page */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[78%]">
        <Image src="/Home/hero-bg-sky.webp" alt="" fill sizes="100vw" className="object-cover object-bottom" />
        <div className="absolute inset-x-0 top-0 h-3/5 bg-gradient-to-b from-white via-white/75 to-transparent" />
      </div>

      <div className="relative mx-auto flex w-full max-w-[1280px] flex-col gap-12 px-6 pt-16 md:px-11 lg:flex-row lg:justify-between">
        <Brand shell={shell} email={email} />
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4 lg:gap-x-16">
          {buildColumns(shell, email).map((column) => (
            <LinkColumn key={column.title} {...column} />
          ))}
        </div>
      </div>

      <div className="relative mt-12 flex flex-col items-center gap-1 px-6 text-center text-sm font-medium text-black/75">
        <p>{siteCopy.footerCopyright}</p>
        {siteCopy.footerCredit ? <p>{siteCopy.footerCredit}</p> : null}
      </div>

      <div className="relative">
        <FooterScene wordmark={wordmark} />
      </div>
    </footer>
  );
}
