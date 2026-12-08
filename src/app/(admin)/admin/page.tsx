"use client";

import Link from "next/link";
import { RiArrowRightUpLine } from "@remixicon/react";
import AdminSectionWorkspace from "@/components/admin/AdminSectionWorkspace";
import { ADMIN_NAV_GROUPS } from "@/components/admin/AdminSidebar";

export default function AdminOverviewPage() {
  return (
    <AdminSectionWorkspace
      sectionLabel="Overview"
      sectionTitle="What do you want to change?"
      sectionDescription="Each row edits one part of the public site. Save, then open the site to check it."
    >
      {ADMIN_NAV_GROUPS.map((group) => (
        <section key={group.title} aria-label={group.title}>
          <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-text-tertiary">{group.title}</h2>
          <ol className="mt-3 border-t border-separator-border">
            {group.items.map((item, index) => (
              <li key={item.href} className="border-b border-separator-border">
                <Link
                  href={item.href}
                  className="group flex items-center gap-4 py-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500 sm:gap-8"
                >
                  <span aria-hidden className="w-6 shrink-0 font-mono text-[11px] text-text-tertiary">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-8">
                    <span className="text-xl font-semibold tracking-tight text-text-primary group-hover:text-accent-500 sm:w-56 sm:shrink-0">
                      {item.label}
                    </span>
                    <span className="text-body-regular text-text-secondary">{item.description}</span>
                  </span>
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border-default text-text-primary transition-colors group-hover:border-accent-500 group-hover:bg-accent-500 group-hover:text-white">
                    <RiArrowRightUpLine className="size-4" aria-hidden />
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </AdminSectionWorkspace>
  );
}
