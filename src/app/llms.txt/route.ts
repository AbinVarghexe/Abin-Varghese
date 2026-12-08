import { CASE_STUDIES } from "@/lib/case-studies";
import { getAllProjects } from "@/lib/github-projects";
import { CREDENTIALS, EDUCATION, EXPERIENCE, OPEN_SOURCE, PROFILE_FAQ, PROFILE_URLS, repositoryUrl } from "@/lib/profile";
import { getServicesContent } from "@/lib/services-content";
import { getSiteCopyContent } from "@/lib/site-copy-content";
import { getAbsoluteUrl, siteConfig } from "@/seo/config";

export const revalidate = 3600;

const MAX_PROJECTS = 20;

const oneLine = (value: string): string => value.replace(/\s+/g, " ").trim();

const link = (title: string, path: string, note: string): string =>
  `- [${oneLine(title)}](${getAbsoluteUrl(path)}): ${oneLine(note)}`;

const section = (heading: string, lines: readonly string[]): string =>
  lines.length > 0 ? `## ${heading}\n\n${lines.join("\n")}` : "";

async function loadOrEmpty<T>(label: string, load: () => Promise<T[]>): Promise<T[]> {
  try {
    return await load();
  } catch (error) {
    console.error(`llms.txt: unable to load ${label}.`, error);
    return [];
  }
}

/** Plain-text site summary for answer engines (https://llmstxt.org). */
export async function GET(): Promise<Response> {
  const [copy, services, projects] = await Promise.all([
    getSiteCopyContent(),
    loadOrEmpty("services", getServicesContent),
    loadOrEmpty("projects", getAllProjects),
  ]);

  const body = [
    `# ${siteConfig.name}`,
    `> ${oneLine(copy.seoDescription)}`,
    section("Pages", [
      link("About", "/about", "Background, experience and resume."),
      link("Projects", "/projects", "Development and design work."),
      link("Services", "/services", "What Abin can be hired for."),
      link("Contact", "/contact", `Email: ${copy.footerEmail}`),
    ]),
    section("Services", services.map((s) => link(s.title, `/services/${s.id}`, s.description))),
    section("Case studies", CASE_STUDIES.map((c) => link(c.name, `/work/${c.slug}`, c.summary))),
    section(
      "Projects",
      projects
        .slice(0, MAX_PROJECTS)
        .map((p) => link(p.title, `/projects/${encodeURIComponent(p.slug)}`, p.description)),
    ),
    section("Education", [`- ${EDUCATION.degree}, ${EDUCATION.school} (${EDUCATION.period})`]),
    section("Experience", EXPERIENCE.map((r) => `- ${r.title}, ${r.organization} (${r.period})`)),
    section("Certifications", CREDENTIALS.map((c) => `- ${c.name}, ${c.issuer} (${c.issued})`)),
    section("Open source", OPEN_SOURCE.map((p) => `- [${p.name}](${repositoryUrl(p.name)}): ${p.summary}`)),
    section(
      "Frequently asked questions",
      [...PROFILE_FAQ, ...copy.servicesFaqItems].map((f) => `### ${oneLine(f.question)}\n\n${oneLine(f.answer)}`),
    ),
    section("Profiles", PROFILE_URLS.map((url) => `- ${url}`)),
  ]
    .filter(Boolean)
    .join("\n\n");

  return new Response(`${body}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
