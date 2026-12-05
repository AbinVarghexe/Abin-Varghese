import type { SiteCopyContent, SiteCopyReviewItem, SiteCopyTimelineEntry } from "@/types/site-copy";

/**
 * Pagination for the about-page book. Pure data: the same page list feeds the
 * WebGL book (desktop), the CSS book (reduced motion) and the mobile scroll.
 */

export type BookCopy = Pick<
  SiteCopyContent,
  "aboutIntroBody" | "aboutBookImage" | "aboutTimelineEntries" | "homeReviewsItems"
>;

export interface BookAchievement {
  name: string;
  content: string;
  designation?: string;
}

export interface PageContent {
  type: "text" | "timeline" | "certificates";
  title?: string;
  isChapterStart?: boolean;
  body?: string[];
  items?: SiteCopyTimelineEntry[];
  achievements?: BookAchievement[];
  image?: string;
  subtitle?: string;
}

const MAX_TIMELINE_PER_PAGE = 2;
const MAX_CERTS_PER_PAGE = 3;
const TIMELINE_COPY_WEIGHT_CAP = 200;
const TIMELINE_LAYOUT_WEIGHT = 120;
const CERT_LAYOUT_WEIGHT = 250;

/** Roughly how many characters fit on the page at this index. */
function getCapacity(index: number): number {
  if (index === 0) return 450; // the photo takes space on the first page
  if (index === 1) return 800;
  return 750;
}

function takeParagraphs(text: string, limit: number): { chunk: string; rest: string } {
  const paragraphs = text.split(/\n\s*\n/).filter(Boolean);
  let chunk = "";
  let index = 0;

  while (index < paragraphs.length) {
    const paragraph = paragraphs[index];
    if (chunk.length + paragraph.length <= limit) {
      chunk += (chunk ? "\n\n" : "") + paragraph;
      index += 1;
      continue;
    }
    if (!chunk && paragraph.length > limit) {
      const space = paragraph.lastIndexOf(" ", limit);
      const breakPoint = space === -1 ? limit : space;
      const head = paragraph.substring(0, breakPoint + 1).trim();
      const tail = paragraph.substring(breakPoint + 1).trim();
      return { chunk: head, rest: [tail, ...paragraphs.slice(index + 1)].join("\n\n").trim() };
    }
    break;
  }

  return { chunk, rest: paragraphs.slice(index).join("\n\n").trim() };
}

function flowText(list: PageContent[], text: string, title: string, image?: string): PageContent[] {
  const pages = [...list];
  let remaining = text.trim();
  let isFirst = true;

  while (remaining.length > 0) {
    const { chunk, rest } = takeParagraphs(remaining, getCapacity(pages.length));
    pages.push({
      type: "text",
      title: isFirst ? title : undefined,
      isChapterStart: isFirst,
      body: [chunk],
      image: isFirst ? image : undefined,
    });
    remaining = rest;
    isFirst = false;
  }
  return pages;
}

function chunkByWeight<T>(items: readonly T[], maxPerPage: number, weigh: (item: T) => number, startIndex: number): T[][] {
  const chunks: T[][] = [];
  let cursor = 0;

  while (cursor < items.length) {
    const limit = getCapacity(startIndex + chunks.length);
    const chunk: T[] = [];
    let weight = 0;
    while (cursor < items.length && chunk.length < maxPerPage) {
      const next = weigh(items[cursor]);
      if (chunk.length > 0 && weight + next > limit) break;
      chunk.push(items[cursor]);
      weight += next;
      cursor += 1;
    }
    chunks.push(chunk);
  }
  return chunks;
}

function flowTimeline(list: PageContent[], items: readonly SiteCopyTimelineEntry[], title: string): PageContent[] {
  const weigh = (entry: SiteCopyTimelineEntry): number =>
    entry.role.length + entry.organization.length + Math.min(entry.copy.length, TIMELINE_COPY_WEIGHT_CAP) + TIMELINE_LAYOUT_WEIGHT;
  const chunks = chunkByWeight(items, MAX_TIMELINE_PER_PAGE, weigh, list.length);
  return [
    ...list,
    ...chunks.map((chunk, i): PageContent => ({
      type: "timeline",
      title: i === 0 ? title : `${title} (Cont.)`,
      isChapterStart: i === 0,
      items: chunk,
    })),
  ];
}

function flowCertificates(list: PageContent[], items: readonly SiteCopyReviewItem[], title: string): PageContent[] {
  const weigh = (item: SiteCopyReviewItem): number => item.name.length + item.content.length + CERT_LAYOUT_WEIGHT;
  const chunks = chunkByWeight(items, MAX_CERTS_PER_PAGE, weigh, list.length);
  return [
    ...list,
    ...chunks.map((chunk, i): PageContent => ({
      type: "certificates",
      title: i === 0 ? title : `${title} (Cont.)`,
      isChapterStart: i === 0,
      achievements: chunk.map(({ name, content, designation }) => ({ name, content, designation })),
    })),
  ];
}

const NATIVE_PATTERN = /native|android|ios|mobile|react native|flutter/i;
const EDUCATION_ORG_PATTERN = /college|university|school/;

export function buildBookPages(copy: BookCopy): PageContent[] {
  const entries = copy.aboutTimelineEntries;
  const education = entries.filter(
    (e) => EDUCATION_ORG_PATTERN.test(e.organization.toLowerCase()) || e.role.toLowerCase().includes("b.tech"),
  );
  const experience = entries.filter((e) => !education.includes(e));
  const native = entries.filter((e) => NATIVE_PATTERN.test(`${e.role} ${e.organization} ${e.copy}`));
  const certificates = copy.homeReviewsItems ?? [];

  let pages = flowText([], copy.aboutIntroBody, "About me", copy.aboutBookImage);
  if (education.length) pages = flowTimeline(pages, education, "Academic Foundation");
  if (experience.length) pages = flowTimeline(pages, experience, "Professional Journey");
  if (native.length) pages = flowTimeline(pages, native, "Native Experience");
  if (certificates.length) pages = flowCertificates(pages, certificates, "Certifications");
  return pages;
}

/** One printed side of a sheet in the 3D book. */
export type BookFace =
  | { kind: "cover" }
  | { kind: "contents"; chapters: ReadonlyArray<{ title: string; page: number }> }
  | { kind: "page"; content: PageContent; pageNumber: number }
  | { kind: "blank"; pageNumber: number }
  | { kind: "end" }
  | { kind: "back" };

/**
 * Lay pages out as physical sides: cover, inside cover (contents), content
 * pages front/back, "the end", back cover. Always an even count, so every
 * sheet has a front and a back.
 */
export function buildBookFaces(pages: readonly PageContent[]): BookFace[] {
  const chapters = pages.flatMap((content, i) =>
    content.isChapterStart && content.title ? [{ title: content.title, page: i + 1 }] : [],
  );
  const contentFaces: BookFace[] = pages.map((content, i) => ({ kind: "page", content, pageNumber: i + 1 }));
  // Sequence after the cover: contents, pages..., end, back. Pad so the total is even.
  const needsPad = (1 + 1 + contentFaces.length + 1 + 1) % 2 !== 0;
  const padding: BookFace[] = needsPad ? [{ kind: "blank", pageNumber: pages.length + 1 }] : [];
  return [{ kind: "cover" }, { kind: "contents", chapters }, ...contentFaces, ...padding, { kind: "end" }, { kind: "back" }];
}
