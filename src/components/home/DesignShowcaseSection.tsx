"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import DesignLinks from "@/components/home/DesignLinks";
import DesignRow, { type DesignRowItem } from "@/components/home/DesignRow";
import { FramedArtwork, type ArtworkSource } from "@/components/work/Artwork";
import type { WorkspaceProject } from "@/lib/github-projects";
import type { BehanceShowcaseEmbed } from "@/lib/site-content";
import { siteCopyDefaults } from "@/types/site-copy";
import { splitAccentHeading } from "@/lib/accent-heading";
import { BEHANCE_FEATURES, findBehanceFeature, findCaseStudyByBehanceSource, type BehanceFeature } from "@/lib/case-studies";
import { extractUrlFromEmbed } from "@/lib/utils";
import { BODY, SECTION_TITLE, TITLE_ACCENT } from "@/lib/typography";

interface DesignShowcaseSectionProps {
  heading?: string;
  intro?: string;
  projects?: WorkspaceProject[];
  behanceEmbeds?: BehanceShowcaseEmbed[];
  creativeCategories?: typeof siteCopyDefaults.homeCreativeCategories;
  /** Row ids to show first, in this order. */
  shownFirst?: string[];
}

const MAX_ROWS = 4;
const BEHANCE_PROFILE_URL = "https://www.behance.net/toabinvarghese";
/** The same pill as "Show all projects" under the coding work. */
const ALL_BUTTON = "btn-liquid-secondary group inline-flex min-h-11 items-center gap-2.5 rounded-full border-2 border-[#929292] bg-white py-1 pl-5 pr-1 text-sm font-medium text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--story-act-blue)]";

function GridCrosshair({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute z-10 flex h-3 w-3 items-center justify-center text-neutral-400 ${className}`}
    >
      <svg viewBox="0 0 12 12" className="h-3 w-3 stroke-current" strokeWidth="1.25">
        <path d="M6 1v10M1 6h10" />
      </svg>
    </span>
  );
}

function toBehanceGalleryUrl(rawSrc: string): string {
  const extracted = extractUrlFromEmbed(rawSrc).trim();
  if (!extracted) return BEHANCE_PROFILE_URL;
  try {
    const url = new URL(extracted);
    if (url.hostname.replace(/^www\./, "").endsWith("behance.net")) {
      url.pathname = url.pathname.replace("/embed/", "/gallery/");
      url.search = "";
      return url.toString();
    }
  } catch {
    // Not a URL: send visitors to the profile instead
  }
  return BEHANCE_PROFILE_URL;
}

function projectRow(project: WorkspaceProject): DesignRowItem {
  const behanceUrl = project.liveUrl && /behance\.net/i.test(project.liveUrl) ? project.liveUrl : undefined;
  const external = Boolean(!project.slug && behanceUrl);
  const study = behanceUrl ? findCaseStudyByBehanceSource(behanceUrl) : undefined;
  const fallbackImage: ArtworkSource | undefined = project.imageUrl ? { src: project.imageUrl, alt: "" } : undefined;
  const images: ArtworkSource[] = study
    ? [study.thumb, ...study.chapters.flatMap((c) => c.images)]
    : fallbackImage
      ? [fallbackImage]
      : [];
  return {
    id: project.id,
    label: project.category || project.tags[0] || "Design",
    title: project.title,
    description: project.description,
    href: project.slug ? `/projects/${project.slug}` : (behanceUrl ?? "/projects"),
    linkLabel: external ? "View on Behance" : "View project",
    external,
    image: fallbackImage ?? study?.thumb,
    images,
  };
}

function embedRow(embed: BehanceShowcaseEmbed): DesignRowItem {
  const base = { id: `behance-${embed.id}`, title: embed.title };
  // A written case study brings its own pictures and page; anything else opens on Behance
  const study = findCaseStudyByBehanceSource(embed.src);
  if (study) {
    return {
      ...base,
      label: study.services[0],
      description: study.summary,
      year: study.year,
      href: `/work/${study.slug}`,
      linkLabel: "View case study",
      external: false,
      image: study.thumb,
      images: [study.thumb, ...study.chapters.flatMap((c) => c.images)],
    };
  }
  const feature = findBehanceFeature(embed.src);
  return {
    ...base,
    label: feature?.label ?? "Behance",
    description: feature?.summary ?? "Published on Behance.",
    year: feature?.year,
    href: toBehanceGalleryUrl(embed.src),
    linkLabel: "View on Behance",
    external: true,
    image: feature?.cover,
    images: feature?.cover ? [feature.cover] : [],
  };
}

function featureRow(feature: BehanceFeature & { title: string; url: string }): DesignRowItem {
  return {
    id: `behance-${feature.behanceId}`,
    title: feature.title,
    label: feature.label,
    description: feature.summary,
    year: feature.year,
    href: feature.url,
    linkLabel: "View on Behance",
    external: true,
    image: feature.cover,
    images: [feature.cover],
  };
}

/** Published Behance projects that neither the database nor the embeds already list. */
function extraFeatureRows(projects: WorkspaceProject[], embeds: BehanceShowcaseEmbed[]): DesignRowItem[] {
  const listed = [...projects.map((p) => `${p.liveUrl ?? ""} ${p.title}`), ...embeds.map((e) => `${e.src} ${e.title}`)]
    .join(" ")
    .toLowerCase();
  return BEHANCE_FEATURES.flatMap((feature) => {
    const { title, url } = feature;
    if (!title || !url) return [];
    if (listed.includes(feature.behanceId) || listed.includes(title.toLowerCase())) return [];
    return [featureRow({ ...feature, title, url })];
  });
}

/** Database projects, Behance entries, then the other published work; creative categories only when all are empty. */
export function buildRows(
  projects: WorkspaceProject[],
  embeds: BehanceShowcaseEmbed[],
  categories: typeof siteCopyDefaults.homeCreativeCategories,
): DesignRowItem[] {
  const unique = new Map<string, DesignRowItem>();
  for (const row of [...projects.map(projectRow), ...embeds.map(embedRow), ...extraFeatureRows(projects, embeds)]) {
    const key = row.title.trim().toLowerCase();
    if (key && !unique.has(key)) unique.set(key, row);
  }
  if (unique.size > 0) return [...unique.values()];
  return categories.slice(0, MAX_ROWS).map((category, index) => ({
    id: `creative-${index}`,
    label: "Service",
    title: category.title,
    description: category.description,
    href: "/services/graphics-design",
    linkLabel: "See the service",
    external: false,
    image: category.image ? { src: category.image, alt: "" } : undefined,
  }));
}

function CursorGalleryPreview({
  row,
  cursorX,
  cursorY,
  reduced,
}: {
  row: DesignRowItem;
  cursorX: ReturnType<typeof useSpring>;
  cursorY: ReturnType<typeof useSpring>;
  reduced: boolean;
}) {
  const gallery = row.images && row.images.length > 0 ? row.images : row.image ? [row.image] : [];
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    if (gallery.length <= 1 || reduced) return;
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % gallery.length);
    }, 1050);
    return () => window.clearInterval(timer);
  }, [gallery.length, reduced]);

  if (gallery.length === 0) return null;
  const activeImage = gallery[slideIndex % gallery.length];

  return (
    <motion.div
      key="design-cursor-preview"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        x: cursorX,
        y: cursorY,
        zIndex: 80,
      }}
      initial={reduced ? false : { opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reduced ? undefined : { opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-none hidden w-[260px] overflow-hidden border border-black/15 bg-white shadow-[0_24px_48px_-14px_rgba(11,11,12,0.28)] md:block"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-[var(--story-act-canvas)]">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${row.id}-${slideIndex}`}
            initial={reduced ? false : { opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <FramedArtwork image={activeImage} sizes="260px" />
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-black/10 bg-white px-3 py-2">
        <span className="truncate text-xs font-semibold text-zinc-950">
          {row.title}
        </span>
        {gallery.length > 1 ? (
          <span className="shrink-0 font-mono text-[10px] tabular-nums text-black/55">
            {(slideIndex % gallery.length) + 1} / {gallery.length}
          </span>
        ) : (
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#0020d7]" />
        )}
      </div>
    </motion.div>
  );
}

export default function DesignShowcaseSection({
  heading = "Design & [Creative]",
  intro = "Recent case studies, visual systems and interfaces.",
  projects = [],
  behanceEmbeds = [],
  creativeCategories = siteCopyDefaults.homeCreativeCategories,
  shownFirst = [],
}: DesignShowcaseSectionProps) {
  const reduced = useReducedMotion() ?? false;
  const title = splitAccentHeading(heading);
  const rank = (id: string) => (shownFirst.includes(id) ? shownFirst.indexOf(id) : shownFirst.length);
  const rows = buildRows(projects, behanceEmbeds, creativeCategories).sort((a, b) => rank(a.id) - rank(b.id));
  const [showAllRows, setShowAllRows] = useState(false);
  const visibleRows = showAllRows ? rows : rows.slice(0, MAX_ROWS);
  const ease = [0.22, 1, 0.36, 1] as const;

  const [hoveredRow, setHoveredRow] = useState<DesignRowItem | null>(null);
  const rawCursorX = useMotionValue(-300);
  const rawCursorY = useMotionValue(-300);
  const cursorX = useSpring(rawCursorX, { stiffness: 420, damping: 32, mass: 0.5 });
  const cursorY = useSpring(rawCursorY, { stiffness: 420, damping: 32, mass: 0.5 });

  const handleListMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      rawCursorX.set(e.clientX + 20);
      rawCursorY.set(e.clientY - 96);
    },
    [rawCursorX, rawCursorY]
  );

  return (
    <section aria-labelledby="design-section-heading" className="relative z-20 mx-auto flex w-full max-w-[1120px] flex-col gap-8 px-5 pt-16 pb-14 md:gap-16 md:px-8 md:py-24">
      <div className="flex flex-col items-center gap-4 text-center">
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, ease }}
          className="flex flex-col items-center gap-3"
        >
          <h2 id="design-section-heading" className={SECTION_TITLE}>
            {title.before}
            {title.accent ? <span className={TITLE_ACCENT}>{title.accent}</span> : null}
            {title.after}
          </h2>
          <p className={`${BODY} max-w-[36rem]`}>{intro}</p>
        </motion.div>
        <DesignLinks />
      </div>

      <div
        className="relative"
        onMouseMove={handleListMouseMove}
        onMouseLeave={() => setHoveredRow(null)}
      >
        <GridCrosshair className="-left-1.5 -top-1.5" />
        <GridCrosshair className="-right-1.5 -top-1.5" />
        <GridCrosshair className="-bottom-1.5 -left-1.5" />
        <GridCrosshair className="-bottom-1.5 -right-1.5" />

        <ul id="design-rows" className="flex flex-col border-l border-t border-black/10">
          {visibleRows.map((row) => (
            <DesignRow key={row.id} item={row} onHover={() => setHoveredRow(row)} />
          ))}
        </ul>

        <AnimatePresence>
          {hoveredRow ? (
            <CursorGalleryPreview
              key={hoveredRow.id}
              row={hoveredRow}
              cursorX={cursorX}
              cursorY={cursorY}
              reduced={reduced}
            />
          ) : null}
        </AnimatePresence>
      </div>

      {rows.length > MAX_ROWS ? (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setShowAllRows((previous) => !previous)}
            aria-expanded={showAllRows}
            aria-controls="design-rows"
            data-active={showAllRows ? "true" : undefined}
            className={ALL_BUTTON}
          >
            <span>{showAllRows ? "Show fewer projects" : `Show all ${rows.length} projects`}</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100">
              <ChevronDown aria-hidden className={`h-4 w-4 transition-transform duration-200 ${showAllRows ? "rotate-180" : ""}`} />
            </span>
          </button>
        </div>
      ) : null}
    </section>
  );
}
