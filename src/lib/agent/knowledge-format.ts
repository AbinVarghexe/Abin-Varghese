/**
 * Turns the portfolio's own published content into retrieval passages.
 *
 * The agent's knowledge comes ONLY from what this site publishes (CMS copy,
 * services, achievements, projects). Nothing is fetched from LinkedIn,
 * Instagram, GitHub or the wider web. Pure and dependency-free for tests.
 */

export interface KnowledgeDoc {
  id: string;
  title: string;
  /** Site page the fact lives on, used for "see more" links. */
  url: string;
  text: string;
}

export interface KnowledgeInput {
  hero: { heroName: string; heroSubcopy: string; heroAvailabilityText: string; heroCtaSecondaryUrl: string };
  copy: {
    homeAboutBody: string;
    aboutIntroTitle: string;
    aboutIntroBody: string;
    homeSlidingRoles: string;
    seoJobTitle: string;
    seoEmployer: string;
    seoEducation: string;
    seoKnowsAbout: string[];
    seoKnowsLanguage: string[];
    footerLocation: string;
    footerEmail: string;
    aboutTimelineEntries: Array<{ role: string; organization: string; duration: string; copy: string }>;
    servicesFaqItems: Array<{ question: string; answer: string }>;
    homeTools: Array<{ name: string; description: string; category: string }>;
    homeReviewsItems: Array<{ name: string; content: string; designation?: string }>;
    homeCreativeCategories: Array<{ title: string; description: string }>;
  };
  services: Array<{ id: string; title: string; description: string; detailedDescription: string; providedServices: string[] }>;
  achievements: Array<{ title: string; description: string; date: string | null; category: string }>;
  projects: Array<{ slug: string; title: string; description: string; tags: string[]; category: string | null; workspace: string }>;
}

const MAX_DOC_CHARS = 900;

function clean(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

function joinList(values: readonly string[]): string {
  return values.map(clean).filter(Boolean).join(", ");
}

/** Splits long text on sentence boundaries so each passage stays focused. */
export function splitPassages(text: string, maxChars = MAX_DOC_CHARS): string[] {
  const sentences = clean(text).split(/(?<=[.!?])\s+/);
  const passages: string[] = [];
  let current = "";
  for (const sentence of sentences) {
    if (current && current.length + sentence.length + 1 > maxChars) {
      passages.push(current);
      current = "";
    }
    current = current ? `${current} ${sentence}` : sentence;
  }
  if (current) passages.push(current);
  return passages.flatMap((p) => (p.length > maxChars ? [p.slice(0, maxChars)] : [p]));
}

function doc(id: string, title: string, url: string, lines: readonly string[]): KnowledgeDoc[] {
  const text = lines.map(clean).filter(Boolean).join("\n");
  if (!text) return [];
  return splitPassages(text).map((part, i) => ({ id: i === 0 ? id : `${id}#${i}`, title, url, text: part }));
}

function profileDocs({ hero, copy }: KnowledgeInput): KnowledgeDoc[] {
  const name = clean(hero.heroName).replace(/\.$/, "") || "Abin Varghese";
  return [
    ...doc("profile", "Who Abin is", "/about", [
      `Name: ${name}`,
      copy.seoJobTitle && `Role: ${copy.seoJobTitle}`,
      hero.heroAvailabilityText && `Summary: ${hero.heroAvailabilityText}`,
      copy.footerLocation && `Location: ${copy.footerLocation}`,
      copy.seoEducation && `Education: ${copy.seoEducation}`,
      copy.seoEmployer && `Current work: ${copy.seoEmployer}`,
      hero.heroSubcopy,
    ].filter((line): line is string => Boolean(line))),
    ...doc("about", clean(copy.aboutIntroTitle) || "About Abin", "/about", [copy.aboutIntroBody, copy.homeAboutBody]),
    ...doc("roles", "Roles and focus areas", "/about", [`Roles: ${copy.homeSlidingRoles}`]),
    ...doc("expertise", "Expertise and languages", "/about", [
      copy.seoKnowsAbout.length > 0 ? `Knows about: ${joinList(copy.seoKnowsAbout)}` : "",
      copy.seoKnowsLanguage.length > 0 ? `Speaks: ${joinList(copy.seoKnowsLanguage)}` : "",
    ]),
    ...doc("contact", "How to contact or hire Abin", "/contact", [
      "Visitors can reach Abin through the Contact page on this site (/contact).",
      copy.footerEmail && `Public email: ${copy.footerEmail}`,
      hero.heroCtaSecondaryUrl && `Book a call: ${hero.heroCtaSecondaryUrl}`,
    ].filter((line): line is string => Boolean(line))),
  ];
}

function experienceDocs({ copy }: KnowledgeInput): KnowledgeDoc[] {
  return copy.aboutTimelineEntries.flatMap((entry, i) =>
    doc(`timeline-${i}`, `${clean(entry.role)} at ${clean(entry.organization)}`, "/about", [
      `${clean(entry.role)} at ${clean(entry.organization)} (${clean(entry.duration)})`,
      entry.copy,
    ])
  );
}

function toolDocs({ copy }: KnowledgeInput): KnowledgeDoc[] {
  const byCategory = new Map<string, string[]>();
  for (const tool of copy.homeTools) {
    const key = clean(tool.category) || "Tools";
    const line = clean(tool.description) ? `${clean(tool.name)} (${clean(tool.description)})` : clean(tool.name);
    byCategory.set(key, [...(byCategory.get(key) ?? []), line]);
  }
  return [...byCategory.entries()].flatMap(([category, tools]) =>
    doc(`tools-${category.toLowerCase().replace(/\W+/g, "-")}`, `Tools: ${category}`, "/", [
      `Abin's ${category.toLowerCase()} tools: ${tools.join("; ")}`,
    ])
  );
}

function serviceDocs({ services, copy }: KnowledgeInput): KnowledgeDoc[] {
  const serviceList = services.flatMap((service) =>
    doc(`service-${service.id}`, `Service: ${clean(service.title)}`, `/services/${service.id}`, [
      `${clean(service.title)}: ${clean(service.description)}`,
      service.detailedDescription,
      service.providedServices.length > 0 ? `Includes: ${joinList(service.providedServices)}` : "",
    ])
  );
  const faqs = copy.servicesFaqItems.flatMap((item, i) =>
    doc(`faq-${i}`, `FAQ: ${clean(item.question)}`, "/services", [`Q: ${item.question}`, `A: ${item.answer}`])
  );
  const creative = copy.homeCreativeCategories.flatMap((item, i) =>
    doc(`creative-${i}`, `Creative work: ${clean(item.title)}`, "/", [`${clean(item.title)}: ${clean(item.description)}`])
  );
  return [...serviceList, ...faqs, ...creative];
}

function workDocs({ projects, achievements, copy }: KnowledgeInput): KnowledgeDoc[] {
  const projectDocs = projects.flatMap((project) =>
    doc(`project-${project.slug}`, `Project: ${clean(project.title)}`, `/projects/${project.slug}`, [
      `Project "${clean(project.title)}" (${project.workspace === "designing" ? "design" : "development"} work${project.category ? `, ${clean(project.category)}` : ""})`,
      project.description,
      project.tags.length > 0 ? `Built with / tags: ${joinList(project.tags)}` : "",
    ])
  );
  const achievementDocs = achievements.flatMap((item, i) =>
    doc(`achievement-${i}`, `Achievement: ${clean(item.title)}`, "/about", [
      `${clean(item.title)}${item.date ? ` (${clean(item.date)})` : ""}${item.category ? ` [${clean(item.category)}]` : ""}`,
      item.description,
    ])
  );
  const reviewDocs = copy.homeReviewsItems.flatMap((item, i) =>
    doc(`review-${i}`, `Client review from ${clean(item.name)}`, "/", [
      `Review by ${clean(item.name)}${item.designation ? `, ${clean(item.designation)}` : ""}: "${clean(item.content)}"`,
    ])
  );
  return [...projectDocs, ...achievementDocs, ...reviewDocs];
}

/** Every passage the agent may answer from. Profile docs come first. */
export function buildKnowledgeDocs(input: KnowledgeInput): KnowledgeDoc[] {
  const docs = [...profileDocs(input), ...experienceDocs(input), ...toolDocs(input), ...serviceDocs(input), ...workDocs(input)];
  const seen = new Set<string>();
  return docs.filter((d) => (seen.has(d.id) ? false : (seen.add(d.id), true)));
}

/** URLs the agent is allowed to mention: site paths plus any URL written in the passages. */
export function collectAllowedUrls(docs: readonly KnowledgeDoc[], siteOrigin: string): Set<string> {
  const urls = new Set<string>();
  for (const d of docs) {
    urls.add(`${siteOrigin}${d.url}`);
    for (const match of d.text.match(/https?:\/\/[^\s)]+/g) ?? []) urls.add(match.replace(/[.,;]+$/, ""));
  }
  return urls;
}
