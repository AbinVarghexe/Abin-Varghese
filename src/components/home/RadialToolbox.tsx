"use client";

import React, { useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "framer-motion";
import type { SiteCopyContent } from "@/types/site-copy";
import { BODY, SECTION_TITLE, TITLE_ACCENT } from "@/lib/typography";
import { splitAccentHeading } from "@/lib/accent-heading";

type RadialToolboxProps = {
  heading: string;
  intro: string;
  categories: SiteCopyContent["homeToolCategories"];
  tools: SiteCopyContent["homeTools"];
};

interface BranchNode {
  id: string;
  name: string;
  description: string;
  icon: string;
}

const AI_ICONS = "https://cdn.jsdelivr.net/npm/@lobehub/icons-static-svg@1.107.0/icons";

/** The AI view opens the diagram, whether or not the admin content lists it yet. */
const AI_CATEGORY = { id: "ai", name: "AI Tools", description: "Assistants for research, design and code" };

const FALLBACK_TOOLS_BY_CATEGORY: Record<string, BranchNode[]> = {
  ai: [
    { id: "fb-chatgpt", name: "ChatGPT", description: "Ideas & Writing", icon: `${AI_ICONS}/openai.svg` },
    { id: "fb-claude", name: "Claude", description: "Code & Reasoning", icon: `${AI_ICONS}/claude-color.svg` },
    { id: "fb-gemini", name: "Gemini", description: "Research & Multimodal", icon: `${AI_ICONS}/gemini-color.svg` },
    { id: "fb-copilot", name: "GitHub Copilot", description: "In-editor Assistant", icon: `${AI_ICONS}/githubcopilot.svg` },
    { id: "fb-cursor", name: "Cursor", description: "AI Code Editor", icon: `${AI_ICONS}/cursor.svg` },
    { id: "fb-perplexity", name: "Perplexity", description: "Cited Search", icon: `${AI_ICONS}/perplexity-color.svg` },
  ],
  development: [
    { id: "fb-react", name: "React", description: "UI Library", icon: "https://skillicons.dev/icons?i=react" },
    { id: "fb-nextjs", name: "Next.js", description: "Full-Stack Framework", icon: "https://skillicons.dev/icons?i=nextjs" },
    { id: "fb-ts", name: "TypeScript", description: "Type-Safe JS", icon: "https://skillicons.dev/icons?i=ts" },
    { id: "fb-tailwind", name: "Tailwind CSS", description: "Design Tokens & UI", icon: "https://skillicons.dev/icons?i=tailwind" },
    { id: "fb-nodejs", name: "Node.js", description: "APIs & Runtime", icon: "https://skillicons.dev/icons?i=nodejs" },
    { id: "fb-supabase", name: "Supabase", description: "Postgres & Auth", icon: "https://skillicons.dev/icons?i=supabase" },
  ],
  design: [
    { id: "fb-figma", name: "Figma", description: "UI & Design Systems", icon: "https://skillicons.dev/icons?i=figma" },
    { id: "fb-ps", name: "Photoshop", description: "Visual Compositing", icon: "https://skillicons.dev/icons?i=ps" },
    { id: "fb-ai", name: "Illustrator", description: "Vector & Brand Marks", icon: "https://skillicons.dev/icons?i=ai" },
    { id: "fb-xd", name: "Prototyping", description: "Interactive Flows", icon: "https://skillicons.dev/icons?i=xd" },
    { id: "fb-webflow", name: "Webflow", description: "Visual Layout", icon: "https://skillicons.dev/icons?i=webflow" },
    { id: "fb-notion", name: "Notion", description: "Specs & Docs", icon: "https://skillicons.dev/icons?i=notion" },
  ],
  video: [
    { id: "fb-ae", name: "After Effects", description: "Motion Graphics", icon: "https://skillicons.dev/icons?i=ae" },
    { id: "fb-pr", name: "Premiere Pro", description: "Video Editing", icon: "https://skillicons.dev/icons?i=pr" },
    { id: "fb-blender", name: "Blender", description: "3D & Shaders", icon: "https://skillicons.dev/icons?i=blender" },
    { id: "fb-threejs", name: "Three.js", description: "WebGL Scenes", icon: "https://skillicons.dev/icons?i=threejs" },
    { id: "fb-davinci", name: "DaVinci Resolve", description: "Color Grading", icon: "https://cdn.simpleicons.org/davinciresolve" },
    { id: "fb-lottie", name: "Framer Motion", description: "Spring Physics", icon: "https://cdn.simpleicons.org/framer/0055FF" },
  ],
};

/** Desktop branch coordinates inside the 1000×360 stage (3 left, 3 right). */
const BRANCH_ANCHORS = [
  { xPct: 19, yPct: 24, path: "M 500 180 C 370 180, 310 86, 190 86" },
  { xPct: 31, yPct: 54, path: "M 500 180 C 415 180, 380 194, 310 194" },
  { xPct: 20, yPct: 80, path: "M 500 180 C 375 180, 315 288, 200 288" },
  { xPct: 81, yPct: 24, path: "M 500 180 C 630 180, 690 86, 810 86" },
  { xPct: 69, yPct: 54, path: "M 500 180 C 585 180, 620 194, 690 194" },
  { xPct: 80, yPct: 80, path: "M 500 180 C 625 180, 685 288, 800 288" },
] as const;

const DECORATIVE_RAYS = [
  "M 500 180 C 350 180, 240 42, 95 28",
  "M 500 180 C 340 180, 210 140, 85 136",
  "M 500 180 C 350 180, 220 245, 90 250",
  "M 500 180 C 650 180, 760 42, 905 28",
  "M 500 180 C 660 180, 790 140, 915 136",
  "M 500 180 C 650 180, 780 245, 910 250",
] as const;

function getCategoryAppIcon(categoryId: string): { src: string; alt: string } {
  const id = categoryId.toLowerCase();
  if (id === AI_CATEGORY.id) {
    return { src: "/icons/ai-sticker.jpg", alt: "AI Tools" };
  }
  if (id.includes("dev") || id.includes("code") || id.includes("web")) {
    return { src: "/icons/mcp-sticker.jpg", alt: "MCP" };
  }
  if (id.includes("design") || id.includes("ui")) {
    return { src: "/icons/design-sticker.jpg", alt: "UI/UX Design" };
  }
  if (id.includes("video") || id.includes("motion") || id.includes("3d")) {
    return { src: "/icons/motion-sticker.jpg", alt: "Motion & 3D" };
  }
  return { src: "/icons/mcp-sticker.jpg", alt: "Toolkit" };
}

function CategoryHubIcon({ categoryId }: { categoryId: string }) {
  const app = getCategoryAppIcon(categoryId);
  return (
    <Image
      src={app.src}
      alt={app.alt}
      width={96}
      height={96}
      className="h-16 w-16 rounded-2xl object-contain lg:h-[88px] lg:w-[88px]"
    />
  );
}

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

export default function RadialToolbox({
  heading,
  intro,
  categories,
  tools,
}: RadialToolboxProps) {
  const reduceMotion = useReducedMotion();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // AI first, then development, then whatever else the admin content lists
  const orderedCategories = useMemo(() => {
    const ai = categories.find((c) => c.id === AI_CATEGORY.id) ?? AI_CATEGORY;
    const dev = categories.find((c) => c.id === "development");
    const rest = categories.filter((c) => c.id !== "development" && c.id !== AI_CATEGORY.id);
    return [ai, ...(dev ? [dev] : []), ...rest];
  }, [categories]);

  const [activeIndex, setActiveIndex] = useState(0);
  const lastScrollBucketRef = useRef(0);

  const { scrollYProgress } = useScroll({
    target: scrollContainerRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (orderedCategories.length <= 1) return;
    const bucket = Math.min(
      orderedCategories.length - 1,
      Math.max(0, Math.floor(latest * orderedCategories.length * 0.999))
    );
    if (bucket !== lastScrollBucketRef.current) {
      lastScrollBucketRef.current = bucket;
      setActiveIndex(bucket);
    }
  });

  const activeCategory = orderedCategories[activeIndex] ?? orderedCategories[0];

  const branchTools = useMemo(() => {
    if (!activeCategory) return [];
    const primary = tools
      .filter((t) => t.category === activeCategory.id)
      .map((t) => ({
        id: t.id,
        name: t.name,
        description: t.description,
        icon: t.icon,
      }));
    const fallbacks = FALLBACK_TOOLS_BY_CATEGORY[activeCategory.id] ?? [];
    const existingNames = new Set(primary.map((t) => t.name.toLowerCase()));
    const combined = [
      ...primary,
      ...fallbacks.filter((f) => !existingNames.has(f.name.toLowerCase())),
    ];
    return combined.slice(0, BRANCH_ANCHORS.length);
  }, [activeCategory, tools]);

  const handleCycleHub = () => {
    if (orderedCategories.length === 0) return;
    setActiveIndex((prev) => (prev + 1) % orderedCategories.length);
  };

  if (!activeCategory) return null;

  return (
    <section
      aria-label="Creative Toolbox"
      ref={scrollContainerRef}
      className="relative w-full px-5 pt-12 pb-12 md:min-h-[220vh] md:px-8 md:pt-14 md:pb-16"
    >
      <div className="mx-auto w-full max-w-[1320px] md:sticky md:top-44 md:flex md:flex-col md:items-center">
        {/* Section Header */}
        <div className="mx-auto max-w-2xl text-center">
          <h2 className={SECTION_TITLE}>
            {splitAccentHeading(heading).before}
            <span className={TITLE_ACCENT}>{splitAccentHeading(heading).accent}</span>
            {splitAccentHeading(heading).after}
          </h2>

          <p className={`${BODY} mt-3`}>
            {intro}
          </p>
        </div>

        {/* Desktop Branching Radial Stage (matches reference image) */}
        <div className="relative mt-2 hidden h-[380px] w-full select-none md:block lg:h-[410px]">
          {/* Radiating SVG Bezier Lines */}
          <svg
            viewBox="0 0 1000 360"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            {DECORATIVE_RAYS.map((d, i) => (
              <path
                key={`ray-${i}`}
                d={d}
                fill="none"
                stroke="#0020d7"
                strokeOpacity="0.1"
                strokeWidth="1"
              />
            ))}

            {BRANCH_ANCHORS.map((anchor, i) => (
              <motion.path
                key={`${activeCategory.id}-branch-${i}`}
                d={anchor.path}
                fill="none"
                stroke="#0020d7"
                strokeOpacity="0.32"
                strokeWidth="1.5"
                initial={reduceMotion ? false : { pathLength: 0.25, opacity: 0.2 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.55, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] }}
              />
            ))}
          </svg>

          {/* Center Clickable / Scroll-Driven Hub Icon */}
          <div className="absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
            <motion.button
              type="button"
              onClick={handleCycleHub}
              whileHover={reduceMotion ? undefined : { scale: 1.07 }}
              whileTap={reduceMotion ? undefined : { scale: 0.94 }}
              aria-label={`Active discipline: ${activeCategory.name}. Click to switch.`}
              className="group relative flex h-24 w-24 cursor-pointer items-center justify-center rounded-[26px] border border-[#0020d7]/20 bg-white p-2.5 shadow-[0_18px_40px_-8px_rgba(0,32,215,0.28)] ring-4 ring-white transition-shadow focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0020d7] lg:h-28 lg:w-28"
            >
              <AnimatePresence mode="wait">
                <motion.span
                  key={activeCategory.id}
                  initial={reduceMotion ? false : { scale: 0.65, opacity: 0, rotate: -12 }}
                  animate={{ scale: 1, opacity: 1, rotate: 0 }}
                  exit={reduceMotion ? undefined : { scale: 0.65, opacity: 0, rotate: 12 }}
                  transition={{ type: "spring", stiffness: 320, damping: 22 }}
                  className="flex items-center justify-center"
                >
                  <CategoryHubIcon categoryId={activeCategory.id} />
                </motion.span>
              </AnimatePresence>
            </motion.button>

            <span className="mt-3.5 rounded-full border border-black/10 bg-white/95 px-3.5 py-1 font-sans text-[11px] font-medium uppercase tracking-[0.12em] text-zinc-700 shadow-xs">
              {activeCategory.id === "development" ? "MCP · Development" : activeCategory.name}
            </span>
          </div>

          {/* Branching Tool Icon Nodes */}
          <AnimatePresence mode="popLayout">
            {branchTools.map((tool, index) => {
              const anchor = BRANCH_ANCHORS[index];
              if (!anchor) return null;

              return (
                <motion.div
                  key={`${activeCategory.id}-${tool.id}`}
                  initial={reduceMotion ? false : { scale: 0.6, opacity: 0, y: 12 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { scale: 0.6, opacity: 0 }}
                  transition={{
                    type: "spring",
                    stiffness: 280,
                    damping: 22,
                    delay: index * 0.04,
                  }}
                  style={{
                    left: `${anchor.xPct}%`,
                    top: `${anchor.yPct}%`,
                  }}
                  className="group absolute z-10 -translate-x-1/2 -translate-y-1/2"
                >
                  <div className="flex flex-col items-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-black/10 bg-white p-3 shadow-[0_12px_28px_-8px_rgba(11,11,12,0.14)] transition-transform duration-200 group-hover:-translate-y-1 group-hover:scale-105 group-hover:border-[#0020d7]/35 lg:h-[72px] lg:w-[72px]">
                      {tool.icon ? (
                        <Image
                          src={tool.icon}
                          alt={tool.name}
                          width={44}
                          height={44}
                          unoptimized
                          className="h-10 w-10 object-contain lg:h-11 lg:w-11"
                        />
                      ) : (
                        <span className="text-xs font-bold text-zinc-800">
                          {tool.name.slice(0, 2)}
                        </span>
                      )}
                    </div>
                    <span className="mt-2 rounded-full border border-black/6 bg-white/90 px-3 py-0.5 text-xs font-medium text-zinc-700 shadow-2xs whitespace-nowrap lg:text-[13px]">
                      {tool.name}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Mobile Compact Hub + Architectural Hairline Tool Grid */}
        <div className="mt-6 flex w-full flex-col items-center gap-7 md:hidden">
          <button
            type="button"
            onClick={handleCycleHub}
            aria-label={`Active discipline: ${activeCategory.name}. Tap to switch.`}
            className="flex h-20 w-20 items-center justify-center rounded-[22px] border border-[#0020d7]/20 bg-white shadow-[0_14px_30px_-8px_rgba(0,32,215,0.35)] active:scale-95 transition-transform"
          >
            <CategoryHubIcon categoryId={activeCategory.id} />
          </button>

          <div className="relative w-full">
            <GridCrosshair className="-left-1.5 -top-1.5" />
            <GridCrosshair className="-right-1.5 -top-1.5" />
            <GridCrosshair className="-bottom-1.5 -left-1.5" />
            <GridCrosshair className="-bottom-1.5 -right-1.5" />

            <div className="grid w-full grid-cols-3 border-l border-t border-black/10">
              {branchTools.map((tool) => (
                <div
                  key={`${activeCategory.id}-${tool.id}`}
                  className="flex h-24 flex-col items-center justify-center border-b border-r border-black/10 bg-white px-2 text-center"
                >
                  {tool.icon ? (
                    <Image
                      src={tool.icon}
                      alt={tool.name}
                      width={28}
                      height={28}
                      unoptimized
                      className="h-7 w-7 object-contain"
                    />
                  ) : null}
                  <span className="mt-2 text-xs font-medium text-zinc-800">
                    {tool.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
