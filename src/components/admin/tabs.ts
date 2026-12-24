import {
  RiCalendarLine,
  RiDatabase2Line,
  RiHome5Line,
  RiToolsLine,
  RiUserSmileLine,
  RiFolderLine,
  RiLinkedinBoxLine,
  RiMailLine,
  RiSparklingLine,
  type RemixiconComponentType,
} from "@remixicon/react";
import { PAGE_SECTIONS } from "./sections";

export type AdminView = "section" | "messages" | "projects" | "bookings" | "assistant" | "backup" | "linkedin";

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
  icon: RemixiconComponentType;
  pages: readonly AdminPage[];
}

function section(sectionId: string, slug = sectionId, label?: string): AdminPage {
  const found = PAGE_SECTIONS.find((item) => item.id === sectionId);
  if (!found) throw new Error(`Unknown section: ${sectionId}`);
  return { slug, sectionId, view: "section", label: label ?? found.label, description: found.description, icon: found.icon };
}

/** The whole admin: five tabs, in the order of the public menu,, each holding the pages that belong to it. */
export const ADMIN_TABS: readonly AdminTab[] = [
  {
    id: "home",
    label: "Home",
    icon: RiHome5Line,
    pages: [
      section("hero"),
      section("banner"),
      section("companies"),
      section("search"),
      { slug: "assistant", label: "AI assistant", description: "How it is doing, and questions it needs you to answer.", icon: RiSparklingLine, view: "assistant" },
      { slug: "backup", label: "Backup", description: "Back up and restore content.", icon: RiDatabase2Line, view: "backup" },
    ],
  },
  { id: "skills", label: "Skills", icon: RiToolsLine, pages: [section("skills")] },
  {
    id: "projects",
    label: "Projects",
    icon: RiFolderLine,
    pages: [
      { slug: "all", label: "All projects", description: "Add and edit your coding and design work.", icon: RiFolderLine, view: "projects" },
      section("projects", "featured"),
      section("github"),
      section("design"),
    ],
  },
  {
    id: "about",
    label: "About",
    icon: RiUserSmileLine,
    pages: [section("about-me"), section("statement"), section("achievements"), section("testimonials"), { slug: "linkedin", label: "LinkedIn import", description: "Bring in new experience and achievements.", icon: RiLinkedinBoxLine, view: "linkedin" }],
  },
  {
    id: "contact",
    label: "Contact",
    icon: RiMailLine,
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
