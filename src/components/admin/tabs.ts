import {
  RiCalendarLine,
  RiDatabase2Line,
  RiFolderLine,
  RiMailLine,
  RiSparklingLine,
  type RemixiconComponentType,
} from "@remixicon/react";
import type { IconType } from "react-icons";
import { FcBriefcase, FcContacts, FcHome, FcServices } from "react-icons/fc";
import { PAGE_SECTIONS } from "./sections";

export type AdminView = "section" | "messages" | "projects" | "bookings" | "assistant" | "backup";

export interface AdminPage {
  /** URL part after the tab. The first page of a tab lives at the tab's own address. */
  slug: string;
  label: string;
  description: string;
  icon: RemixiconComponentType;
  view: AdminView;
  sectionId?: string;
}

export interface AdminTab {
  id: string;
  label: string;
  icon: IconType;
  pages: readonly AdminPage[];
}

function section(sectionId: string, slug = sectionId, label?: string): AdminPage {
  const found = PAGE_SECTIONS.find((item) => item.id === sectionId);
  if (!found) throw new Error(`Unknown section: ${sectionId}`);
  return { slug, sectionId, view: "section", label: label ?? found.label, description: found.description, icon: found.icon };
}

/** The whole admin: four tabs, each holding the pages that belong to it. */
export const ADMIN_TABS: readonly AdminTab[] = [
  {
    id: "home",
    label: "Home",
    icon: FcHome,
    pages: [
      section("hero"),
      section("banner"),
      section("statement"),
      section("companies"),
      section("about-me"),
      section("achievements"),
      section("testimonials"),
      section("search"),
      { slug: "assistant", label: "AI assistant", description: "What the assistant knows.", icon: RiSparklingLine, view: "assistant" },
      { slug: "backup", label: "Backup", description: "Back up and restore content.", icon: RiDatabase2Line, view: "backup" },
    ],
  },
  { id: "skills", label: "Skills", icon: FcServices, pages: [section("skills")] },
  {
    id: "projects",
    label: "Projects",
    icon: FcBriefcase,
    pages: [
      { slug: "all", label: "All projects", description: "Add and edit your coding and design work.", icon: RiFolderLine, view: "projects" },
      section("projects", "featured"),
      section("github"),
      section("design"),
    ],
  },
  {
    id: "contact",
    label: "Contact",
    icon: FcContacts,
    pages: [
      { slug: "messages", label: "Messages", description: "Contact form messages and settings.", icon: RiMailLine, view: "messages" },
      section("contact", "details"),
      { slug: "bookings", label: "Bookings", description: "Calls booked through Cal.com.", icon: RiCalendarLine, view: "bookings" },
    ],
  },
];

export function pageHref(tab: AdminTab, page: AdminPage) {
  return page === tab.pages[0] ? `/admin/${tab.id}` : `/admin/${tab.id}/${page.slug}`;
}
