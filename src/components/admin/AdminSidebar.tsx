"use client";

import Link from "next/link";
import { ADMIN_TABS, pageHref } from "./tabs";
import { CloseButton } from "@/components/base/buttons/close-button";
import { cx } from "@/utils/cx";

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
  /** Given inside the mobile drawer: shows a close button and closes on navigation. */
  onClose?: () => void;
}

export default function AdminSidebar({ activeTab, onClose }: AdminSidebarProps) {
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
        {ADMIN_TABS.map(({ id, label, icon: Icon }) => (
          <Link
            key={id}
            href={`/admin/${id}`}
            onClick={onClose}
            aria-current={activeTab === id ? "page" : undefined}
            className={cx(
              "flex min-h-11 shrink-0 items-center gap-3 rounded-xl px-4 text-body-medium transition-colors",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500",
              activeTab === id ? "bg-background-primary-default text-text-primary shadow-xs" : "text-text-secondary hover:bg-background-primary-default/60 hover:text-text-primary"
            )}
          >
            <Icon className="size-5 shrink-0" aria-hidden />
            {label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
