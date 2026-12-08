"use client";

import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import SectionEditor from "@/components/admin/SectionEditor";
import { ADMIN_TABS, pageHref, type AdminPage } from "@/components/admin/tabs";
import Assistant from "@/components/admin/views/Assistant";
import Backup from "@/components/admin/views/Backup";
import Bookings from "@/components/admin/views/Bookings";
import Messages from "@/components/admin/views/Messages";
import ProjectsManager from "@/components/admin/views/ProjectsManager";
import { cx } from "@/utils/cx";

const VIEWS = { messages: Messages, projects: ProjectsManager, bookings: Bookings, assistant: Assistant, backup: Backup };

function PageView({ page }: { page: AdminPage }) {
  if (page.view === "section") return <SectionEditor id={page.sectionId ?? ""} />;
  const View = VIEWS[page.view];
  return <View />;
}

export default function AdminTabPage() {
  const params = useParams<{ tab: string; section?: string[] }>();
  const tab = ADMIN_TABS.find((item) => item.id === params.tab);
  const slug = params.section?.join("/");
  const page = slug ? tab?.pages.find((item) => item.slug === slug) : tab?.pages[0];
  if (!tab || !page) notFound();

  return (
    <div className="flex flex-col">
      <p className="text-title-2-medium text-text-primary">{tab.label}</p>
      <nav aria-label={`${tab.label} pages`} className="mt-3 flex gap-5 overflow-x-auto overflow-y-hidden [scrollbar-width:none] border-b border-separator-border">
        {tab.pages.map((item) => (
          <Link
            key={item.slug}
            href={pageHref(tab, item)}
            aria-current={item === page ? "page" : undefined}
            className={cx(
              "-mb-px flex h-10 shrink-0 items-center gap-1.5 border-b-2 text-body-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-500",
              item === page ? "border-accent-500 text-accent-500" : "border-transparent text-text-secondary hover:text-text-primary"
            )}
          >
            <item.icon className="size-4" aria-hidden />
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="mx-auto w-full max-w-[44rem] pt-6">
        {/* The key gives each page its own state. */}
        <PageView key={`${tab.id}/${page.slug}`} page={page} />
      </div>
    </div>
  );
}
