import { CREDENTIALS, EDUCATION, EXPERIENCE, PROFILE_URLS } from "@/lib/profile";
import type { Achievement } from "@/lib/achievements";
import type { HeroContent } from "@/lib/hero-content-defaults";
import type { SiteCopyContent } from "@/types/site-copy";
import type { CardSource, FactItem, LinkSite, ProfileLink, SkillGroup } from "./answer-cards";

/** Fills the agent's answer cards from the profile facts and the content set in the admin panel. */

export interface SiteContent {
  hero: Pick<HeroContent, "heroName" | "heroAvailabilityText" | "heroCtaSecondaryUrl">;
  copy: Pick<SiteCopyContent, "footerLocation" | "footerEmail" | "homeTools" | "homeToolCategories">;
  achievements: ReadonlyArray<Pick<Achievement, "title" | "date" | "category">>;
}

const SITE_NAMES: Readonly<Partial<Record<LinkSite, string>>> = {
  linkedin: "LinkedIn",
  github: "GitHub",
  behance: "Behance",
  instagram: "Instagram",
};

function profileLinks({ hero, copy }: SiteContent): ProfileLink[] {
  const profiles = PROFILE_URLS.flatMap((url): ProfileLink[] => {
    const site = (Object.keys(SITE_NAMES) as LinkSite[]).find((name) => url.includes(`${name}.`));
    const handle = url.replace(/\/$/, "").split("/").at(-1) ?? "";
    return site ? [{ site, label: SITE_NAMES[site] ?? site, handle, url }] : [];
  });
  const email = copy.footerEmail.trim();
  const calendar = hero.heroCtaSecondaryUrl.trim();
  return [
    ...(email ? [{ site: "email" as const, label: "Email", handle: email, url: `mailto:${email}` }] : []),
    ...(calendar.startsWith("https://cal.com/") ? [{ site: "calendar" as const, label: "Book a call", handle: "15 minutes", url: calendar }] : []),
    ...profiles,
  ];
}

function skillGroups({ copy }: SiteContent): SkillGroup[] {
  return copy.homeToolCategories.map(({ id, name }) => ({
    id,
    title: name,
    items: copy.homeTools.filter((tool) => tool.category === id).map((tool) => ({ name: tool.name, icon: tool.icon })),
  }));
}

function awardItem({ title, category, date }: SiteContent["achievements"][number]): FactItem {
  const day = date ? new Date(date) : null;
  const isValid = day !== null && !Number.isNaN(day.getTime());
  return { title, detail: category, period: isValid ? day.toLocaleDateString("en", { month: "short", year: "numeric", timeZone: "UTC" }) : "" };
}

export function buildCardSource(content: SiteContent): CardSource {
  const { hero, copy, achievements } = content;
  return {
    profile: {
      name: hero.heroName.trim().replace(/\.$/, ""),
      role: hero.heroAvailabilityText.trim(),
      location: copy.footerLocation.trim(),
      studying: EDUCATION.school,
    },
    experience: EXPERIENCE.map(({ title, organization, period }) => ({ title, detail: organization, period })),
    education: [{ title: EDUCATION.degree, detail: `${EDUCATION.school}, CGPA ${EDUCATION.cgpa}`, period: EDUCATION.period }],
    awards: achievements.map(awardItem),
    certificates: CREDENTIALS.map(({ name, issuer, issued }) => ({ title: name, detail: issuer, period: issued })),
    skills: skillGroups(content),
    links: profileLinks(content),
  };
}
