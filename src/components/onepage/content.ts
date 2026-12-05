import type { SectionIntroProps } from "./SectionIntro";
import type { SiteCopyContent } from "@/types/site-copy";
import type { HeroContent } from "@/lib/hero-content-defaults";
import type { WorkspaceProject } from "@/lib/github-projects";
import { services as serviceDefaults } from "@/constants/services";

type IntroContent = Omit<SectionIntroProps, "id">;

export interface OnePageItem {
  title: string;
  text: string;
  href?: string;
}

export interface OnePageSection {
  id: string;
  intro: IntroContent;
  label: string;
  heading: string;
  items: readonly OnePageItem[];
}

interface OnePageSource {
  copy: SiteCopyContent;
  hero: HeroContent;
  projects: readonly WorkspaceProject[];
}

const MAX_PROJECTS = 4;
const SUMMARY_LENGTH = 140;

/** Admin copy marks the accent word as "[like this]"; the one-page headings are plain text. */
function stripAccent(value: string): string {
  return value.replace(/[[\]]/g, "");
}

function firstParagraph(value: string): string {
  return value.split(/\n\s*\n/)[0]?.trim() ?? value;
}

function summarize(value: string): string {
  const text = value.replace(/\s+/g, " ").trim();
  return text.length > SUMMARY_LENGTH ? `${text.slice(0, SUMMARY_LENGTH - 1).trimEnd()}…` : text;
}

function pickProjects(copy: SiteCopyContent, projects: readonly WorkspaceProject[]): WorkspaceProject[] {
  const selected = new Set(copy.homeRecentWebProjectIds);
  const chosen = selected.size > 0 ? projects.filter((p) => selected.has(p.id)) : projects.filter((p) => p.workspace === "coding");
  return chosen.slice(0, MAX_PROJECTS);
}

/** Builds the one-page sections from the same live content the home page uses. */
export function buildOnePageSections({ copy, hero, projects }: OnePageSource): OnePageSection[] {
  const toolboxItems = copy.homeToolCategories.map((category) => {
    const names = copy.homeTools.filter((tool) => tool.category === category.id).map((tool) => tool.name);
    return { title: category.name, text: `${category.description}. ${names.join(", ")}.` };
  });

  const projectItems = pickProjects(copy, projects).map((project) => ({
    title: project.title,
    text: summarize(project.description),
    href: project.liveUrl ?? `/projects/${project.slug}`,
  }));

  const serviceItems = serviceDefaults.map((service) => ({
    title: service.title,
    text: service.description,
    href: service.projectsUrl,
  }));

  const timelineItems = copy.aboutTimelineEntries.slice(0, 3).map((entry) => ({
    title: entry.role,
    text: `${entry.organization} · ${entry.duration}`,
  }));

  return [
    {
      id: "about",
      intro: {
        chip: "Act 01 · Hello",
        title: { before: "Hi, I'm", sticker: "Abin" },
        body: hero.heroSubcopy,
        primary: { label: hero.heroCtaPrimaryLabel, href: "#work" },
        secondary: { label: "About me", href: "#about-body" },
        shapes: ["cursor", "star", "bolt"],
      },
      label: "01 · About",
      heading: hero.heroAvailabilityText.replace(/\.$/, ""),
      items: [{ title: copy.aboutIntroTitle, text: firstParagraph(copy.aboutIntroBody) }, ...timelineItems],
    },
    {
      id: "toolbox",
      intro: {
        chip: "Act 02 · The toolbox",
        title: { before: "My creative", sticker: "toolbox" },
        body: copy.homeToolboxIntro,
        primary: { label: "See the tools", href: "#toolbox-body" },
        secondary: { label: "Skip to work", href: "#work" },
        flip: true,
        shapes: ["code", "cube", "star"],
      },
      label: "02 · Toolbox",
      heading: stripAccent(copy.homeToolboxHeading),
      items: toolboxItems,
    },
    {
      id: "work",
      intro: {
        chip: "Act 03 · The making",
        title: { before: "Recent", sticker: "projects" },
        body: copy.homeRecentIntro,
        primary: { label: copy.homeRecentWebCtaLabel, href: "/projects" },
        secondary: { label: "Jump to list", href: "#work-body" },
        shapes: ["cube", "bolt", "cursor"],
      },
      label: "03 · Work",
      heading: stripAccent(copy.homeRecentHeading),
      items: projectItems,
    },
    {
      id: "services",
      intro: {
        chip: "Act 04 · What I do",
        title: { before: "My", sticker: "services" },
        body: copy.homeServicesIntro,
        primary: { label: "All services", href: "/services" },
        secondary: { label: "Jump to list", href: "#services-body" },
        flip: true,
        shapes: ["star", "code", "cube"],
      },
      label: "04 · Services",
      heading: stripAccent(copy.homeServicesHeading),
      items: serviceItems,
    },
    {
      id: "contact",
      intro: {
        chip: `Act 05 · ${copy.contactEyebrow}`,
        title: { before: "Let's", sticker: "talk" },
        body: copy.contactSupportLine,
        primary: { label: hero.heroCtaSecondaryLabel, href: hero.heroCtaSecondaryUrl },
        secondary: { label: "Contact form", href: "/contact" },
        shapes: ["bolt", "star", "cursor"],
      },
      label: "05 · Contact",
      heading: copy.footerCtaHeading,
      items: [
        { title: copy.contactEmailLabel, text: copy.footerEmail, href: `mailto:${copy.footerEmail}` },
        { title: "Location", text: copy.footerLocation },
        { title: "Resume", text: copy.resumeButtonLabel, href: copy.aboutResumeUrl },
      ],
    },
  ];
}
