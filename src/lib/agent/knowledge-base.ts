import { z } from "zod";
import { getHeroContent } from "@/lib/site-content";
import { getSiteCopyContent } from "@/lib/site-copy-content";
import { getServicesContent } from "@/lib/services-content";
import { getAchievements } from "@/lib/achievements";
import { CASE_STUDIES } from "@/lib/case-studies";
import { CREDENTIALS, EDUCATION, EXPERIENCE } from "@/lib/profile";
import { supabase } from "@/lib/supabase";
import { embedAgentBatch, embedAgentText } from "./llm";
import { buildKnowledgeDocs, collectAllowedUrls, type KnowledgeDoc, type KnowledgeInput } from "./knowledge-format";
import { rankDocs } from "./ranking";

/**
 * The agent's knowledge base: built only from this site's own published
 * content (no LinkedIn / Instagram / GitHub / web fetching), embedded once
 * and cached in memory. Rebuilt after INDEX_TTL_MS so CMS edits show up.
 */

const INDEX_TTL_MS = 10 * 60_000;
const DEGRADED_RETRY_MS = 60_000;
const SAFE_SLUG = /^[a-z0-9][a-z0-9-]{0,80}$/i;
const MAX_PROJECTS = 40;
const RETRIEVE_LIMIT = 6;
const MIN_SCORE = 0.18;
/** Always give the model the core profile so basic questions have grounding. */
const PINNED_DOC_IDS = ["profile", "contact"];

const SITE_ORIGIN = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.abinvarghese.app").replace(/\/$/, "");

const ProjectRowSchema = z.object({
  id: z.union([z.string(), z.number()]).transform(String),
  slug: z.string().nullish(),
  title: z.string().nullish(),
  description: z.string().nullish(),
  tags: z.array(z.string()).nullish(),
  category: z.string().nullish(),
  workspace: z.string().nullish(),
});

interface KnowledgeIndex {
  docs: KnowledgeDoc[];
  vectors: Map<string, number[]> | null;
  allowedUrls: Set<string>;
  builtAt: number;
}

export interface RetrievalResult {
  docs: KnowledgeDoc[];
  allowedUrls: Set<string>;
  usedEmbeddings: boolean;
}

let cachedIndex: KnowledgeIndex | null = null;
let pendingBuild: Promise<KnowledgeIndex> | null = null;

async function loadProjects(): Promise<KnowledgeInput["projects"]> {
  const { data, error } = await supabase
    .from("projects")
    .select("id, slug, title, description, tags, category, workspace")
    .order("created_at", { ascending: false })
    .limit(MAX_PROJECTS);
  if (error) {
    console.error("[agent] projects load failed:", error.message);
    return [];
  }
  return (data ?? []).flatMap((row: unknown) => {
    const parsed = ProjectRowSchema.safeParse(row);
    if (!parsed.success || !parsed.data.title) return [];
    const p = parsed.data;
    const slug = p.slug || p.id;
    // The slug becomes a URL in the prompt and the link allowlist, so only plain slugs pass.
    if (!SAFE_SLUG.test(slug)) return [];
    return [{
      slug,
      title: p.title ?? "",
      description: p.description ?? "",
      tags: p.tags ?? [],
      category: p.category ?? null,
      workspace: p.workspace === "designing" ? "designing" : "coding",
    }];
  });
}

async function loadKnowledgeInput(): Promise<KnowledgeInput> {
  // Each loader already falls back to defaults instead of throwing.
  const [hero, copy, services, achievements, projects] = await Promise.all([
    getHeroContent(),
    getSiteCopyContent(),
    getServicesContent(),
    getAchievements().catch(() => []),
    loadProjects().catch(() => []),
  ]);
  return { hero, copy, services, achievements, projects };
}

async function embedDocs(docs: readonly KnowledgeDoc[]): Promise<Map<string, number[]> | null> {
  try {
    const vectors = await embedAgentBatch(docs.map((d) => `${d.title}\n${d.text}`));
    return new Map(docs.map((d, i) => [d.id, vectors[i]]));
  } catch (error) {
    console.error("[agent] passage embedding failed, using keyword retrieval:", error instanceof Error ? error.message : error);
    return null;
  }
}

function bookingAndNavigationDoc(): KnowledgeDoc {
  return {
    id: "booking-and-navigation",
    title: "Booking a call & site sections",
    url: "https://cal.com/abinvarghese",
    text: [
      "Visitors can book a 15-minute intro call directly with Abin via Cal.com (https://cal.com/abinvarghese) from the Contact section on the homepage.",
      "The portfolio uses a single-page layout with sections: Home (/#act-01), Skills (/#act-02), Projects (/#projects), Design & Creative (/#design), About (/#about-me), and Contact (/#contact).",
    ].join("\n"),
  };
}

function caseStudyDocs(): KnowledgeDoc[] {
  return CASE_STUDIES.map((study) => ({
    id: `case-${study.slug}`,
    title: `Case study: ${study.name}`,
    url: `/work/${study.slug}`,
    text: [
      study.summary,
      `Services: ${study.services.join(", ")}. Tools: ${study.tools.join(", ")}. Year: ${study.year}.`,
      study.team.length > 0 ? `Team: ${study.team.join(", ")}.` : "",
      ...study.chapters.map((chapter) => `${chapter.title}. ${chapter.paragraphs.join(" ")}`),
    ]
      .filter(Boolean)
      .join("\n"),
  }));
}

function socialAndProfileDocs(): KnowledgeDoc[] {
  return [
    {
      id: "social-github-projects",
      title: "GitHub repositories & engineering projects",
      url: "https://github.com/AbinVarghexe",
      text: [
        "Abin's GitHub (https://github.com/AbinVarghexe) showcases open-source and product repositories including:",
        "LigthSuvara-Web-App (TypeScript, React, Firebase, Tailwind CSS v4 admin dashboard for educational management),",
        "Incial-web (Next.js 16, React 19, GSAP, Tailwind CSS v4 agency platform),",
        "SARAS-Swarm-System (Python Edge AI multi-UAV robotic swarm for disaster victim localization with PX4/ONNX),",
        "rccar (Python autonomous RC car stack for Raspberry Pi 4 with Picamera2 and YOLOv8),",
        "StreamDock & My-Media-Library (native Adobe CEP panels for Premiere Pro and After Effects),",
        "kuttipencil-adobe (Malayalam typography & FML/ML-TT converter extension for Photoshop & Illustrator),",
        "Blaupunkt-Main & Voltant (EV charging & sustainable energy web platforms), Intern-Hub (TBI AJCE student hub), and resonance_rehab.",
      ].join(" "),
    },
    {
      id: "social-behance-portfolio",
      title: "Behance design & branding portfolio",
      url: "https://www.behance.net/toabinvarghese",
      text: [
        "Abin's Behance (https://www.behance.net/toabinvarghese) features published design case studies and galleries:",
        "TEDxAJCE 2026, SparkX 2025 College Tech Fest Branding, Azure 2026 College Fest, EDSAGA Education Brand Identity,",
        "Moon Hill Spice Brand Identity Design, Tukzo Logo Design for an Eco-Friendly Billing App, Logofolio, Social Media Poster Collection, and Graphic & Motion Design Portfolio 2026.",
      ].join(" "),
    },
    {
      id: "social-linkedin-leadership",
      title: "LinkedIn leadership, certifications & community roles",
      url: "https://www.linkedin.com/in/toabinvarghese",
      text: [
        "From Abin's LinkedIn (https://www.linkedin.com/in/toabinvarghese).",
        `Education: ${EDUCATION.degree}, ${EDUCATION.school} (${EDUCATION.period}).`,
        `Experience: ${EXPERIENCE.map((r) => `${r.title} at ${r.organization} (${r.period})`).join("; ")}.`,
        `Certifications: ${CREDENTIALS.map((c) => `${c.name} by ${c.issuer} (${c.issued})`).join("; ")}.`,
        "Abin was Core Lead (Tech and Media) for Smart India Hackathon 2025 at Amal Jyothi and gave a UI/UX and Figma session to first-year students.",
        "Instagram: https://www.instagram.com/abeeeein/",
      ].join(" "),
    },
  ];
}

async function buildIndex(): Promise<KnowledgeIndex> {
  const docs = [
    ...buildKnowledgeDocs(await loadKnowledgeInput()),
    ...caseStudyDocs(),
    ...socialAndProfileDocs(),
    bookingAndNavigationDoc(),
  ];
  const vectors = await embedDocs(docs);
  return { docs, vectors, allowedUrls: collectAllowedUrls(docs, SITE_ORIGIN), builtAt: Date.now() };
}

async function getIndex(): Promise<KnowledgeIndex> {
  const age = cachedIndex ? Date.now() - cachedIndex.builtAt : Infinity;
  // A keyword-only index (embeddings were down) is retried sooner than a full one.
  const fresh = cachedIndex !== null && age < (cachedIndex.vectors ? INDEX_TTL_MS : DEGRADED_RETRY_MS);
  if (fresh && cachedIndex) return cachedIndex;
  if (!pendingBuild) {
    pendingBuild = buildIndex()
      .then((index) => {
        cachedIndex = index;
        return index;
      })
      .finally(() => {
        pendingBuild = null;
      });
  }
  // Serve a stale index while a rebuild runs, if we have one.
  return cachedIndex ?? pendingBuild;
}

/** Finds the passages most relevant to the visitor's question. */
export async function retrieveKnowledge(query: string): Promise<RetrievalResult> {
  const index = await getIndex();
  let queryVector: number[] | null = null;
  if (index.vectors) {
    try {
      queryVector = await embedAgentText(query);
    } catch (error) {
      console.error("[agent] query embedding failed:", error instanceof Error ? error.message : error);
    }
  }

  const ranked = rankDocs(query, index.docs, queryVector, queryVector ? index.vectors : null, RETRIEVE_LIMIT, MIN_SCORE);
  const pinned = index.docs.filter((d) => PINNED_DOC_IDS.includes(d.id));
  const merged = [...pinned, ...ranked.map((r) => r.doc).filter((d) => !PINNED_DOC_IDS.includes(d.id))];
  return { docs: merged, allowedUrls: index.allowedUrls, usedEmbeddings: queryVector !== null };
}
