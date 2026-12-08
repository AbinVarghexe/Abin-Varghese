"use client";

import Image from "next/image";
import Link from "next/link";
import {
  RiCalendarLine,
  RiDashboardLine,
  RiDatabase2Line,
  RiFileTextLine,
  RiFolderLine,
  RiHomeLine,
  RiMailLine,
  RiSparklingLine,
  RiStackLine,
  RiUserSmileLine,
  type RemixiconComponentType,
} from "@remixicon/react";
import { CloseButton } from "@/components/base/buttons/close-button";
import { cx } from "@/utils/cx";

export interface AdminNavItem {
  label: string;
  href: string;
  icon: RemixiconComponentType;
  description: string;
}

interface AdminNavGroup {
  title: string;
  items: readonly AdminNavItem[];
}

export const ADMIN_OVERVIEW: AdminNavItem = {
  label: "Overview",
  href: "/admin",
  icon: RiDashboardLine,
  description: "Every part of the site in one list.",
};

export const ADMIN_NAV_GROUPS: readonly AdminNavGroup[] = [
  {
    title: "Pages",
    items: [
      { label: "Home", href: "/admin/home", icon: RiHomeLine, description: "Hero, toolbox, projects and brand logos." },
      { label: "About", href: "/admin/about", icon: RiUserSmileLine, description: "Biography, experience and the scrapbook." },
      { label: "Projects", href: "/admin/projects", icon: RiFolderLine, description: "Development and design work." },
      { label: "Services", href: "/admin/services", icon: RiStackLine, description: "What you offer, with showcases." },
      { label: "Contact", href: "/admin/contact", icon: RiMailLine, description: "Contact details and social links." },
      { label: "Site copy", href: "/admin/content", icon: RiFileTextLine, description: "SEO text, FAQ and shared wording." },
    ],
  },
  {
    title: "Operations",
    items: [
      { label: "Bookings", href: "/admin/bookings", icon: RiCalendarLine, description: "Calls booked through Cal.com." },
      { label: "AI assistant", href: "/admin/jarvis", icon: RiSparklingLine, description: "What the assistant knows." },
      { label: "Import / export", href: "/admin/import", icon: RiDatabase2Line, description: "Back up and restore content." },
    ],
  },
];

export const ADMIN_NAV_ITEMS: readonly AdminNavItem[] = [ADMIN_OVERVIEW, ...ADMIN_NAV_GROUPS.flatMap((group) => group.items)];

interface NavLinkProps {
  item: AdminNavItem;
  isActive: boolean;
  onNavigate?: () => void;
}

function NavLink({ item, isActive, onNavigate }: NavLinkProps) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={isActive ? "page" : undefined}
      className={cx(
        "flex min-h-11 items-center gap-3 rounded-full px-3 text-body-medium transition-colors",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500",
        isActive ? "bg-accent-500 text-white" : "text-text-secondary hover:bg-background-secondary-hover hover:text-text-primary"
      )}
    >
      <Icon className="size-[18px] shrink-0" aria-hidden />
      {item.label}
    </Link>
  );
}

interface AdminSidebarProps {
  activeHref: string;
  /** Given inside the mobile drawer: shows a close button and closes on navigation. */
  onClose?: () => void;
}

export default function AdminSidebar({ activeHref, onClose }: AdminSidebarProps) {
  return (
    <aside className="flex h-full w-64 shrink-0 flex-col gap-4 overflow-y-auto rounded-3xl border border-border-default bg-background-primary-default p-4">
      <div className="flex items-center justify-between px-2 py-1">
        <Link href="/admin" onClick={onClose} className="flex items-center gap-2.5">
          <Image src="/Logo.svg" alt="" width={27} height={24} className="h-6 w-auto" />
          <span className="text-body-semibold text-text-primary">
            Abin <span className="text-accent-500">Studio</span>
          </span>
        </Link>
        {onClose ? <CloseButton aria-label="Close navigation" onClick={onClose} /> : null}
      </div>

      <nav aria-label="Admin" className="flex flex-col gap-1">
        <NavLink item={ADMIN_OVERVIEW} isActive={activeHref === ADMIN_OVERVIEW.href} onNavigate={onClose} />
        {ADMIN_NAV_GROUPS.map((group) => (
          <div key={group.title} className="mt-3 flex flex-col gap-1 border-t border-separator-border pt-3">
            <p className="px-3 pb-1 font-mono text-[11px] uppercase tracking-[0.16em] text-text-tertiary">{group.title}</p>
            {group.items.map((item) => (
              <NavLink key={item.href} item={item} isActive={activeHref === item.href} onNavigate={onClose} />
            ))}
          </div>
        ))}
      </nav>
    </aside>
  );
}
