"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { RiTimeLine } from "@remixicon/react";
import AdminArtwork from "@/components/admin/AdminArtwork";
import { Chip } from "@/components/base/badges/chip";
import { PillTab, PillTabList } from "@/components/base/tabs/pill-tab";
import { ADMIN_NAV_GROUPS } from "@/components/admin/AdminSidebar";

interface Message {
  id: string;
  name: string;
  subject: string | null;
  message: string;
  status: string;
  created_at: string;
}

/** null while loading, or when that source could not be read. */
interface Dashboard {
  messages: Message[] | null;
  projects: number | null;
  bookings: number | null;
}

const RECENT_LIMIT = 4;

async function readJson<T>(url: string): Promise<T | null> {
  try {
    const response = await fetch(url, { cache: "no-store" });
    return response.ok ? ((await response.json()) as T) : null;
  } catch {
    return null;
  }
}

function useDashboard() {
  const [data, setData] = useState<Dashboard>({ messages: null, projects: null, bookings: null });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void Promise.all([
      readJson<{ submissions: Message[] }>("/api/admin/forms/submissions"),
      readJson<{ projects: unknown[] }>("/api/admin/projects"),
      readJson<{ bookings: unknown[] }>("/api/cal/bookings"),
    ]).then(([inbox, projects, bookings]) => {
      setData({
        messages: inbox?.submissions ?? null,
        projects: projects?.projects.length ?? null,
        bookings: bookings?.bookings.length ?? null,
      });
      setLoading(false);
    });
  }, []);

  return { ...data, loading };
}

type Filter = "page" | "operations";

const FILTERS: readonly { id: Filter; label: string }[] = [
  { id: "page", label: "Your page" },
  { id: "operations", label: "Manage" },
];

export default function AdminOverviewPage() {
  const { messages, projects, bookings, loading } = useDashboard();
  const [filter, setFilter] = useState<Filter>("page");
  const unread = messages?.filter((m) => m.status === "unread").length;
  const [pageGroup, operationsGroup] = ADMIN_NAV_GROUPS;
  const cards = filter === "page" ? pageGroup.items : operationsGroup.items;

  /** Page cards say where they sit on the page; the others show a live number. */
  const metaFor = (href: string): { group: string; detail: string } => {
    const position = pageGroup.items.findIndex((item) => item.href === href);
    if (position >= 0) return { group: "Your page", detail: `Section ${position + 1} of ${pageGroup.items.length}` };
    const group = "Manage";
    if (loading) return { group, detail: "Loading…" };
    if (href === "/admin/projects" && projects !== null) return { group, detail: `${projects} projects` };
    if (href === "/admin/bookings" && bookings !== null) return { group, detail: `${bookings} upcoming` };
    return { group, detail: "Open" };
  };

  return (
    <div className="flex flex-col gap-6 pb-16">
      <header>
        <h1 className="text-3xl font-medium tracking-tight text-text-primary">Dashboard</h1>
        <p className="mt-2 text-body-regular text-text-secondary">Your page, section by section, in the order visitors see it.</p>
        <PillTabList aria-label="Filter sections" className="mt-5 flex flex-wrap gap-2">
          {FILTERS.map(({ id, label }) => (
            <PillTab key={id} variant="gray" isSelected={filter === id} onSelect={() => setFilter(id)} className="border border-border-default px-3.5 py-2">
              {label}
            </PillTab>
          ))}
        </PillTabList>
      </header>

      <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3 border-t border-separator-border pt-7">
        {cards.map(({ label, href, description }) => {
          const meta = metaFor(href);
          const answered = href === "/admin/contact" && messages?.length ? Math.round(((messages.length - (unread ?? 0)) / messages.length) * 100) : null;
          return (
            <li key={href}>
              <Link href={href} className="flex h-full flex-col rounded-2xl border border-border-default p-[18px] transition-[border-color,box-shadow] hover:border-accent-300 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-accent-500">
                <AdminArtwork href={href} />
                <span className="mt-4 flex items-center gap-2 text-body-semibold text-text-primary">
                  {label}
                  {href === "/admin/contact" && unread ? <Chip variant="caption" color="blue">{unread} new</Chip> : null}
                </span>
                <span className="mt-1.5 line-clamp-2 min-h-10 text-body-regular text-text-secondary">{description}</span>
                <span className="mt-auto flex items-center gap-2 pt-4 text-caption-1-regular text-text-tertiary">
                  {answered === null ? (
                    <>
                      {meta.group}
                      <span aria-hidden>•</span>
                      <RiTimeLine className="size-3.5" aria-hidden />
                      {meta.detail}
                    </>
                  ) : (
                    <>
                      <span aria-hidden className="h-1.5 w-20 overflow-hidden rounded-full bg-background-secondary-default">
                        <span className="block h-full rounded-full bg-accent-500" style={{ width: `${answered}%` }} />
                      </span>
                      {answered}% read
                      <span aria-hidden>•</span>
                      {messages?.length} messages
                    </>
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <section aria-labelledby="recent-heading" className="rounded-2xl border border-border-default p-5">
          <div className="flex items-center justify-between">
            <h2 id="recent-heading" className="text-title-3-semibold text-text-primary">Recent messages</h2>
            <Link href="/admin/contact" className="text-body-medium text-accent-500 hover:underline">View all</Link>
          </div>
          {messages?.length ? (
            <ul className="mt-3 divide-y divide-separator-border">
              {messages.slice(0, RECENT_LIMIT).map((message) => (
                <li key={message.id} className="flex items-start gap-3 py-3">
                  <span aria-hidden className={`mt-2 size-2 shrink-0 rounded-full ${message.status === "unread" ? "bg-accent-500" : "bg-border-default"}`} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-body-semibold text-text-primary">
                      {message.name}
                      {message.status === "unread" ? <span className="sr-only"> (unread)</span> : null}
                    </p>
                    <p className="truncate text-body-regular text-text-secondary">{message.subject || message.message}</p>
                  </div>
                  <time className="shrink-0 text-caption-1-regular text-text-tertiary">
                    {new Date(message.created_at).toLocaleDateString(undefined, { day: "numeric", month: "short" })}
                  </time>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-8 text-center text-body-regular text-text-secondary">
              {loading ? "Loading…" : messages ? "No messages yet." : "Messages could not be loaded."}
            </p>
          )}
      </section>
    </div>
  );
}
