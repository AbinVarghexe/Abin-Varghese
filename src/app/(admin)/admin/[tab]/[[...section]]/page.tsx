"use client";

import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import SectionEditor from "@/components/admin/SectionEditor";
import { ADMIN_TABS, pageHref, type AdminPage } from "@/components/admin/tabs";
import Assistant from "@/components/admin/views/Assistant";
import Backup from "@/components/admin/views/Backup";
import Bookings from "@/components/admin/views/Bookings";
import LinkedInImport from "@/components/admin/views/LinkedInImport";
import Messages from "@/components/admin/views/Messages";
import ProjectsManager from "@/components/admin/views/ProjectsManager";
import { cx } from "@/utils/cx";

const VIEWS = { messages: Messages, projects: ProjectsManager, bookings: Bookings, assistant: Assistant, backup: Backup, linkedin: LinkedInImport };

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
    // The title, tabs and content share one column, so their edges line up.
    <div className="mx-auto flex w-full max-w-[44rem] flex-col">
      <p className="text-title-2-medium text-text-primary">{tab.label}</p>
      {tab.pages.length > 1 ? (
        <nav aria-label={`${tab.label} pages`} className="mt-3 max-w-full self-start overflow-x-auto rounded-xl bg-background-full p-1 [scrollbar-width:none]">
          <ul className="flex gap-0.5">
            {tab.pages.map((item) => (
              <li key={item.slug} className="shrink-0">
                <Link
                  href={pageHref(tab, item)}
                  aria-current={item === page ? "page" : undefined}
                  className={cx(
                    "flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-body-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-500",
                    item === page ? "bg-background-primary-default text-accent-500 shadow-xs" : "text-text-secondary hover:bg-background-secondary-hover hover:text-text-primary"
                  )}
                >
                  <item.icon className="size-4 shrink-0" aria-hidden />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
      <div className="pt-7">
        {/* The key gives each page its own state. */}
        <PageView key={`${tab.id}/${page.slug}`} page={page} />
      </div>
    </div>
  );
}
