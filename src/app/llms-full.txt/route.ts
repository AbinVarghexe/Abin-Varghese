import { CASE_STUDIES } from "@/lib/case-studies";
import { getAllProjects } from "@/lib/github-projects";
import { CREDENTIALS, EDUCATION, EXPERIENCE, OPEN_SOURCE, PROFILE_FAQ, PROFILE_URLS, repositoryUrl } from "@/lib/profile";
import { getServicesContent } from "@/lib/services-content";
import { getSiteCopyContent } from "@/lib/site-copy-content";
import { TESTIMONIALS } from "@/lib/testimonials";
import { getAbsoluteUrl, siteConfig, siteUrl } from "@/seo/config";

export const revalidate = 3600;

const oneLine = (value: string): string => value.replace(/\s+/g, " ").trim();

async function loadOrEmpty<T>(label: string, load: () => Promise<T[]>): Promise<T[]> {
  try {
    return await load();
  } catch (error) {
    console.error(`llms-full.txt: unable to load ${label}.`, error);
    return [];
  }
}

/** Full plain-text Markdown twin of Abin Varghese's portfolio for AI agents. */
export async function GET(): Promise<Response> {
  const [copy, services, projects] = await Promise.all([
    getSiteCopyContent(),
    loadOrEmpty("services", getServicesContent),
    loadOrEmpty("projects", getAllProjects),
  ]);

  const sections: string[] = [
    `# ${siteConfig.name} — Full Text Edition`,
    `> ${oneLine(copy.seoDescription)}`,
    `Canonical: ${siteUrl}\nAgents view: ${getAbsoluteUrl("/agents")}\nIndex: ${getAbsoluteUrl("/llms.txt")}`,
    `## About\n\n${copy.aboutIntroBody.trim()}`,
    `## Timeline\n\n${copy.aboutTimelineEntries
      .map(
        (entry) =>
          `### ${oneLine(entry.role)} — ${oneLine(entry.organization)} (${oneLine(entry.duration)})\n\n${oneLine(entry.copy)}`
      )
      .join("\n\n")}`,
    CASE_STUDIES.length > 0
      ? `## Case Studies\n\n${CASE_STUDIES.map(
          (study) =>
            `### ${oneLine(study.name)} (${getAbsoluteUrl(`/work/${study.slug}`)})\n\n${oneLine(study.summary)}`
        ).join("\n\n")}`
      : "",
    projects.length > 0
      ? `## Projects\n\n${projects
          .slice(0, 20)
          .map(
            (project) =>
              `- **${oneLine(project.title)}** (${getAbsoluteUrl(`/projects/${encodeURIComponent(project.slug)}`)}): ${oneLine(project.description)}`
          )
          .join("\n")}`
      : "",
    services.length > 0
      ? `## Services\n\n${services
          .map(
            (service) =>
              `- **${oneLine(service.title)}** (${getAbsoluteUrl(`/services/${service.id}`)}): ${oneLine(service.description)}`
          )
          .join("\n")}`
      : "",
    TESTIMONIALS.length > 0
      ? `## Testimonials\n\n${TESTIMONIALS.map(
          (item) => `> "${oneLine(item.quote)}"\n> — ${oneLine(item.name)}, ${oneLine(item.role)}`
        ).join("\n\n")}`
      : "",
    `## Education\n\n- ${EDUCATION.degree}, ${EDUCATION.school} (${EDUCATION.period})`,
    `## Experience\n\n${EXPERIENCE.map((r) => `- ${r.title}, ${r.organization} (${r.period})`).join("\n")}`,
    `## Certifications\n\n${CREDENTIALS.map((c) => `- ${c.name}, ${c.issuer} (${c.issued})`).join("\n")}`,
    `## Open Source\n\n${OPEN_SOURCE.map((p) => `- [${p.name}](${repositoryUrl(p.name)}): ${p.summary}`).join("\n")}`,
    `## Frequently Asked Questions\n\n${[...PROFILE_FAQ, ...copy.servicesFaqItems]
      .map((faq) => `### ${oneLine(faq.question)}\n\n${oneLine(faq.answer)}`)
      .join("\n\n")}`,
    `## Contact & Profiles\n\n- Email: ${copy.footerEmail}\n${PROFILE_URLS.map((url) => `- ${url}`).join("\n")}`,
  ];

  return new Response(`${sections.filter(Boolean).join("\n\n")}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
