"use client";

import Link from "next/link";
import {
  RiCalendarLine,
  RiDashboardLine,
  RiDatabase2Line,
  RiFolderLine,
  RiMailLine,
  RiSparklingLine,
  type RemixiconComponentType,
} from "@remixicon/react";
import { PAGE_SECTIONS } from "./sections";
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
  label: "Dashboard",
  href: "/admin",
  icon: RiDashboardLine,
  description: "What is happening and what to edit.",
};

export const ADMIN_NAV_GROUPS: readonly AdminNavGroup[] = [
  {
    title: "Your page",
    items: PAGE_SECTIONS.map(({ id, label, description, icon }) => ({ label, description, icon, href: `/admin/page/${id}` })),
  },
  {
    title: "Manage",
    items: [
      { label: "Messages", href: "/admin/contact", icon: RiMailLine, description: "Contact form messages and settings." },
      { label: "Projects", href: "/admin/projects", icon: RiFolderLine, description: "Add and edit your coding and design work." },
      { label: "Bookings", href: "/admin/bookings", icon: RiCalendarLine, description: "Calls booked through Cal.com." },
      { label: "AI assistant", href: "/admin/jarvis", icon: RiSparklingLine, description: "What the assistant knows." },
      { label: "Backup", href: "/admin/import", icon: RiDatabase2Line, description: "Back up and restore content." },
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
        "flex min-h-10 shrink-0 items-center gap-3 rounded-xl px-4 text-body-medium transition-colors",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500",
        isActive ? "bg-background-primary-default text-text-primary shadow-xs" : "text-text-secondary hover:bg-background-primary-default/60 hover:text-text-primary"
      )}
    >
      <Icon className={cx("size-[18px] shrink-0", isActive && "text-accent-500")} aria-hidden />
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
    <aside className={cx("flex h-full w-60 shrink-0 flex-col gap-3 overflow-y-auto bg-admin-rail p-3", onClose ? "" : "rounded-tl-3xl")}>
      {onClose ? (
        <div className="flex items-center justify-between px-2 py-1">
          <span className="text-body-semibold text-text-primary">
            Abin <span className="text-accent-500">Studio</span>
          </span>
          <CloseButton aria-label="Close navigation" onClick={onClose} />
        </div>
      ) : null}

      <nav aria-label="Admin" className="flex flex-col gap-1">
        <NavLink item={ADMIN_OVERVIEW} isActive={activeHref === ADMIN_OVERVIEW.href} onNavigate={onClose} />
        {ADMIN_NAV_GROUPS.map((group) => (
          <div key={group.title} className="mt-4 flex flex-col gap-1">
            <p className="flex items-center gap-3 px-4 pb-1 text-caption-1-medium uppercase text-text-tertiary after:h-px after:flex-1 after:bg-separator-border">
              {group.title}
            </p>
            {group.items.map((item) => (
              <NavLink key={item.href} item={item} isActive={activeHref === item.href} onNavigate={onClose} />
            ))}
          </div>
        ))}
      </nav>
    </aside>
  );
}
