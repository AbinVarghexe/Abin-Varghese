"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { RiChat3Line, RiGlobalLine, RiLayoutGridLine, RiSideBarLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { ADMIN_TABS, pageHref } from "./tabs";
import { CloseButton } from "@/components/base/buttons/close-button";
import { cx } from "@/utils/cx";
import Image from "next/image";
import AdminSearch from "./AdminSearch";

/** Every page by name, for the search dialog. */
export const ADMIN_NAV_ITEMS = ADMIN_TABS.flatMap((tab) =>
  tab.pages.map((page) => ({
    href: pageHref(tab, page),
    label: page.label,
    description: `${tab.label} · ${page.description}`,
    icon: page.icon,
  }))
);

interface AdminSidebarProps {
  activeTab: string;
  /** The signed-in account, pinned to the bottom of the rail. */
  footer?: React.ReactNode;
  /** Given inside the mobile drawer: shows a close button and closes on navigation. */
  onClose?: () => void;
  /** Given on desktop: hides the rail. */
  onCollapse?: () => void;
}

export default function AdminSidebar({ activeTab, footer, onClose, onCollapse }: AdminSidebarProps) {
  const onMessages = usePathname() === "/admin/contact";
  const segments = [
    { label: "Site", href: "/", icon: RiGlobalLine, active: false, external: true },
    { label: "Inbox", href: "/admin/contact", icon: RiChat3Line, active: onMessages, external: false },
    { label: "Studio", href: "/admin/home", icon: RiLayoutGridLine, active: !onMessages, external: false },
  ];

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col gap-3 overflow-y-auto rounded-2xl border border-border-default bg-background-full p-3 shadow-xs">
      <nav aria-label="Areas" className="flex shrink-0 rounded-full bg-background-secondary-hover p-0.5">
        {segments.map(({ label, href, icon: Icon, active, external }) => (
          <Link
            key={label}
            href={href}
            target={external ? "_blank" : undefined}
            onClick={onClose}
            aria-label={label}
            title={label}
            className={cx(
              "flex h-8 flex-1 items-center justify-center gap-1.5 rounded-full text-body-medium focus-visible:outline-2 focus-visible:outline-accent-500",
              active ? "bg-background-primary-default text-text-primary shadow-xs" : "text-text-secondary hover:text-text-primary"
            )}
          >
            <Icon className="size-4" aria-hidden />
            {active ? label : null}
          </Link>
        ))}
      </nav>

      <div className="flex h-8 shrink-0 items-center gap-2 px-1">
        <span className="flex size-7 items-center justify-center rounded-full bg-accent-500">
          <Image src="/Logo.svg" alt="" width={16} height={15} className="h-3.5 w-auto brightness-0 invert" />
        </span>
        <span className="text-body-medium text-text-primary">Abin Studio</span>
        {onClose ? <CloseButton aria-label="Close navigation" onClick={onClose} className="ms-auto" /> : null}
        {onCollapse ? <Button variant="ghost" size="small" iconOnly leadingIcon={RiSideBarLine} aria-label="Hide sidebar" className="ms-auto" onClick={onCollapse} /> : null}
      </div>
      <AdminSearch />

      <nav aria-label="Admin" className="flex flex-col gap-0.5">
        {ADMIN_TABS.map(({ id, label, icon: Icon }) => (
          <Link
            key={id}
            href={`/admin/${id}`}
            onClick={onClose}
            aria-current={activeTab === id ? "page" : undefined}
            className={cx(
              "flex h-9 shrink-0 items-center gap-2.5 rounded-2lg px-3 text-body-medium transition-colors",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500",
              activeTab === id ? "bg-accent-500 text-white shadow-xs" : "text-text-secondary hover:bg-background-primary-default hover:text-text-primary"
            )}
          >
            <Icon className="size-[18px] shrink-0" aria-hidden />
            {label}
          </Link>
        ))}
      </nav>
      {footer ? <div className="mt-auto">{footer}</div> : null}
    </aside>
  );
}
