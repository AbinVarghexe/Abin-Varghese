"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Code2,
  Cpu,
  Layers,
  Sparkles,
  Terminal,
  Figma,
  Box,
  Database,
  Check,
} from "lucide-react";
import { cn } from "@/lib/design-utils";

interface SkillDisciplineSectionsProps {
  tools?: Array<{
    id: string;
    name: string;
    description: string;
    icon?: string;
    category?: string;
  }>;
}

const FRONTEND_PILLARS = [
  {
    id: "nextjs",
    label: "Next.js & React 19",
    metric: "RSC + Streaming",
    summary:
      "Server-rendered App Router pages, edge caching, and fast client hydration.",
    stack: ["Next.js 16", "React 19", "Server Actions", "App Router"],
    snippet: `export default async function Page() {\n  const data = await getCachedData();\n  return <StreamBoundary data={data} />;\n}`,
  },
  {
    id: "typescript",
    label: "TypeScript Strict",
    metric: "100% Type-Safe",
    summary:
      "Typed schemas and API responses carried all the way into component props.",
    stack: ["TypeScript 5", "Zod", "Strict Mode", "Generic Hooks"],
    snippet: `type Result<T> = { ok: true; data: T } | { ok: false; error: string };`,
  },
  {
    id: "tailwind",
    label: "Tailwind & CSS Architecture",
    metric: "8pt Grid System",
    summary:
      "Token-based styles, mobile-first layouts, and GPU-composited transitions.",
    stack: ["Tailwind v4", "CSS Variables", "Responsive UI", "WCAG AA"],
    snippet: `@theme {\n  --color-brand: #0020d7;\n  --ease-spring: cubic-bezier(0.22, 1, 0.36, 1);\n}`,
  },
] as const;

const DESIGN_PILLARS = [
  {
    id: "systems",
    index: "01",
    title: "Design Systems & Tokens",
    detail:
      "Figma component libraries matched to code variables for type, spacing, and states.",
    tags: ["Figma Variables", "Auto Layout", "Component Kits"],
  },
  {
    id: "ux",
    index: "02",
    title: "User Flows & Information Architecture",
    detail:
      "Wireframes and page hierarchies that keep forms, navigation, and dashboards easy to scan.",
    tags: ["Wireframing", "User Journeys", "Heuristic Audits"],
  },
  {
    id: "prototyping",
    index: "03",
    title: "Interactive Prototyping",
    detail:
      "Clickable Figma prototypes to test breakpoints, hover states, and edge cases before coding.",
    tags: ["Figma Prototype", "Micro-UX", "Usability Testing"],
  },
  {
    id: "brand",
    index: "04",
    title: "Visual Direction",
    detail:
      "Custom type pairings and page layouts built for each brand instead of stock templates.",
    tags: ["Art Direction", "Typography", "Brand Identity"],
  },
] as const;

const MOTION_CAPABILITIES = [
  {
    id: "spring",
    title: "Spring Physics & Gestures",
    tool: "Framer Motion",
    description:
      "Drag, hover, and layout transitions tuned with spring stiffness and damping.",
    badge: "60 FPS GPU",
  },
  {
    id: "scroll",
    title: "Scroll Choreography",
    tool: "GSAP + ScrollTrigger",
    description:
      "Pinned sections, staggered reveals, and scroll-linked parallax built with GSAP.",
    badge: "Timeline Sync",
  },
  {
    id: "webgl",
    title: "3D & Interactive Shaders",
    tool: "Three.js / R3F / OGL",
    description:
      "3D scenes, GLSL shaders, and interactive canvases embedded directly in the page.",
    badge: "WebGL / GLB",
  },
  {
    id: "video",
    title: "Motion Graphics & Post",
    tool: "After Effects / Blender / DaVinci",
    description:
      "Launch reels, Lottie animations, and color-graded edits rendered for the web.",
    badge: "Lottie / MP4",
  },
] as const;

const BACKEND_NODES = [
  {
    step: "01",
    title: "Data & Auth",
    tech: "Supabase · PostgreSQL · SSR Auth",
    description:
      "Row-level security, real-time queries, file buckets, and SSR session handling.",
  },
  {
    step: "02",
    title: "APIs & Edge Logic",
    tech: "Next.js Route Handlers · Node.js · Resend",
    description:
      "Zod-validated route handlers, rate limiting, transactional emails, and ISR revalidation.",
  },
  {
    step: "03",
    title: "AI & Agentic Workflows",
    tech: "Gemini API · RAG · Tool Calling",
    description:
      "Custom chat assistants, knowledge retrieval, and structured Gemini API outputs.",
  },
] as const;

export default function SkillDisciplineSections({ tools = [] }: SkillDisciplineSectionsProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeFrontend, setActiveFrontend] = useState<string>(FRONTEND_PILLARS[0].id);
  const [activeDesign, setActiveDesign] = useState<string>(DESIGN_PILLARS[0].id);
  const [activeMotion, setActiveMotion] = useState<string>(MOTION_CAPABILITIES[0].id);

  const selectedFrontend =
    FRONTEND_PILLARS.find((p) => p.id === activeFrontend) ?? FRONTEND_PILLARS[0];
  const selectedMotion =
    MOTION_CAPABILITIES.find((m) => m.id === activeMotion) ?? MOTION_CAPABILITIES[0];

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
    }
  };

  return (
    <section id="skills" aria-label="Skills and capabilities" className="relative mx-auto w-full max-w-[1200px] px-4 py-12 md:px-8 md:py-20">
      {/* Section Overview Header + Quick Discipline Jump Bar */}
      <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <h2 className="font-['Poppins',sans-serif] text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl md:text-5xl">
            What I{" "}
            <span className="font-['Poppins',sans-serif] font-bold tracking-tight text-[#0020d7]">
              build with.
            </span>
          </h2>
          <p className="mt-3 text-base leading-relaxed text-zinc-600">
            Each project combines frontend code, UI design, motion, and backend systems.
            Here is the stack behind them.
          </p>
        </div>

        {/* Discipline Anchor Pills */}
        <nav aria-label="Jump to skill discipline" className="flex flex-wrap gap-2">
          {[
            { id: "skill-frontend", label: "01 Frontend" },
            { id: "skill-design", label: "02 UI/UX" },
            { id: "skill-motion", label: "03 Motion & 3D" },
            { id: "skill-backend", label: "04 Backend & AI" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => jumpTo(item.id)}
              className="rounded-full border border-black/12 bg-white px-3.5 py-1.5 font-mono text-xs text-zinc-700 transition-colors hover:border-[#0020d7] hover:text-[#0020d7]"
            >
              {item.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="flex flex-col gap-10 md:gap-14">
        {/* ═══════════════════════════════════════════════════════════════
            01 · FRONTEND ENGINEERING (Crisp Light Technical Workbench)
           ═══════════════════════════════════════════════════════════════ */}
        <motion.div
          id="skill-frontend"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="scroll-mt-28 overflow-hidden rounded-[26px] border border-black/10 bg-white p-6 sm:p-8 md:p-10 shadow-[0_18px_50px_-28px_rgba(11,11,12,0.14)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/8 pb-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0020d7] text-white">
                <Code2 className="h-5 w-5" />
              </div>
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-500">
                  Discipline 01
                </span>
                <h3 className="text-xl font-bold text-zinc-950 sm:text-2xl">
                  Frontend Engineering
                </h3>
              </div>
            </div>
            <span className="rounded-full border border-[#0020d7]/20 bg-[#0020d7]/[0.05] px-3.5 py-1 font-mono text-xs font-medium text-[#0020d7]">
              {selectedFrontend.metric}
            </span>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Interactive Pillar Selector */}
            <div className="flex flex-col gap-3 lg:col-span-5">
              {FRONTEND_PILLARS.map((pillar) => {
                const isSelected = pillar.id === selectedFrontend.id;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    onClick={() => setActiveFrontend(pillar.id)}
                    className={cn(
                      "flex flex-col items-start rounded-2xl border p-4 text-left transition-all duration-200",
                      isSelected
                        ? "border-[#0020d7] bg-[#0020d7]/[0.04] shadow-sm"
                        : "border-black/8 bg-zinc-50/70 hover:border-black/20 hover:bg-white"
                    )}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="text-sm font-semibold text-zinc-950">
                        {pillar.label}
                      </span>
                      <span
                        className={cn(
                          "font-mono text-[11px]",
                          isSelected ? "text-[#0020d7]" : "text-zinc-400"
                        )}
                      >
                        {pillar.metric}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">
                      {pillar.summary}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Code & Stack Inspector */}
            <div className="flex flex-col justify-between rounded-2xl border border-black/10 bg-[#0b0b0c] p-5 text-white lg:col-span-7">
              <div>
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2 font-mono text-xs text-zinc-400">
                    <Terminal className="h-3.5 w-3.5 text-[#7da3f6]" />
                    <span>architecture/{selectedFrontend.id}.tsx</span>
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-emerald-400">
                    Production Ready
                  </span>
                </div>

                <pre className="mt-4 overflow-x-auto font-mono text-xs leading-relaxed text-zinc-200 sm:text-[13px]">
                  <code>{selectedFrontend.snippet}</code>
                </pre>
              </div>

              <div className="mt-6 flex flex-wrap gap-2 border-t border-white/10 pt-4">
                {selectedFrontend.stack.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[11px] text-zinc-200"
                  >
                    <Check className="h-3 w-3 text-[#7da3f6]" />
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* ═══════════════════════════════════════════════════════════════
            02 · UI/UX & PRODUCT DESIGN (Warm Editorial Canvas Specimen)
           ═══════════════════════════════════════════════════════════════ */}
        <motion.div
          id="skill-design"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="scroll-mt-28 overflow-hidden rounded-[26px] border border-black/10 bg-[#f7f4ef] p-6 sm:p-8 md:p-10"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 pb-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0b0b0c] text-white">
                <Figma className="h-5 w-5" />
              </div>
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-600">
                  Discipline 02
                </span>
                <h3 className="text-xl font-bold text-zinc-950 sm:text-2xl">
                  UI/UX &amp; Product Design
                </h3>
              </div>
            </div>
            <span className="font-mono text-xs text-zinc-600">
              Figma · Design Systems · Prototyping
            </span>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {DESIGN_PILLARS.map((pillar) => {
              const isSelected = activeDesign === pillar.id;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => setActiveDesign(pillar.id)}
                  onMouseEnter={() => setActiveDesign(pillar.id)}
                  className={cn(
                    "group flex flex-col justify-between rounded-2xl border p-5 text-left transition-all duration-200",
                    isSelected
                      ? "border-[#0020d7] bg-white shadow-[0_14px_30px_-14px_rgba(0,32,215,0.2)]"
                      : "border-black/10 bg-white/70 hover:bg-white"
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-[#0020d7]">
                        {pillar.index}
                      </span>
                      <Layers
                        className={cn(
                          "h-4 w-4 transition-colors",
                          isSelected ? "text-[#0020d7]" : "text-zinc-400"
                        )}
                      />
                    </div>
                    <h4 className="mt-3 text-base font-bold text-zinc-950">
                      {pillar.title}
                    </h4>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-600">
                      {pillar.detail}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-1.5 border-t border-black/6 pt-3">
                    {pillar.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-[#f7f4ef] px-2 py-0.5 font-mono text-[10px] text-zinc-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* ═══════════════════════════════════════════════════════════════
            03 · MOTION, 3D & CREATIVE TECH (High-Contrast Dark Stage)
           ═══════════════════════════════════════════════════════════════ */}
        <motion.div
          id="skill-motion"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="scroll-mt-28 overflow-hidden rounded-[26px] border border-black/15 bg-[#0b0b0c] p-6 text-white sm:p-8 md:p-10"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/12 pb-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#7da3f6] text-[#0b0b0c]">
                <Box className="h-5 w-5" />
              </div>
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-400">
                  Discipline 03
                </span>
                <h3 className="text-xl font-bold text-white sm:text-2xl">
                  Motion, 3D &amp; Creative Tech
                </h3>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 font-mono text-xs text-[#7da3f6]">
              <Sparkles className="h-3.5 w-3.5" />
              {selectedMotion.badge}
            </span>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2">
            {MOTION_CAPABILITIES.map((cap) => {
              const isSelected = cap.id === activeMotion;
              return (
                <motion.button
                  key={cap.id}
                  type="button"
                  onClick={() => setActiveMotion(cap.id)}
                  whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                  transition={{ type: "spring", stiffness: 320, damping: 24 }}
                  className={cn(
                    "flex flex-col items-start justify-between rounded-2xl border p-5 text-left transition-colors duration-200",
                    isSelected
                      ? "border-[#7da3f6] bg-white/[0.08]"
                      : "border-white/10 bg-white/[0.03] hover:border-white/25"
                  )}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7da3f6]">
                      {cap.tool}
                    </span>
                    <span className="rounded-full border border-white/15 px-2.5 py-0.5 font-mono text-[10px] text-zinc-300">
                      {cap.badge}
                    </span>
                  </div>
                  <h4 className="mt-3 text-lg font-semibold text-white">
                    {cap.title}
                  </h4>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-300">
                    {cap.description}
                  </p>
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* ═══════════════════════════════════════════════════════════════
            04 · BACKEND, CLOUD & AI (3-Stage System Pipeline)
           ═══════════════════════════════════════════════════════════════ */}
        <motion.div
          id="skill-backend"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="scroll-mt-28 overflow-hidden rounded-[26px] border border-black/10 bg-[linear-gradient(180deg,#ffffff_0%,#f4f7fd_100%)] p-6 sm:p-8 md:p-10"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/8 pb-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0020d7] text-white">
                <Database className="h-5 w-5" />
              </div>
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-500">
                  Discipline 04
                </span>
                <h3 className="text-xl font-bold text-zinc-950 sm:text-2xl">
                  Backend, Cloud &amp; AI Systems
                </h3>
              </div>
            </div>
            <button
              type="button"
              onClick={() => jumpTo("contact")}
              className="btn-liquid-secondary group inline-flex items-center gap-2.5 rounded-full border-2 border-[#929292] bg-white py-1 pl-4 pr-1 font-['Poppins',sans-serif] text-xs font-medium text-slate-800"
            >
              <span>Build together</span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 transition-transform group-hover:rotate-45">
                <ArrowUpRight className="h-3.5 w-3.5 text-slate-800" strokeWidth={2.2} />
              </span>
            </button>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3">
            {BACKEND_NODES.map((node) => (
              <div
                key={node.step}
                className="flex flex-col justify-between rounded-2xl border border-black/10 bg-white p-5 shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-[#0020d7]">
                      STAGE {node.step}
                    </span>
                    <Cpu className="h-4 w-4 text-zinc-400" />
                  </div>
                  <h4 className="mt-3 text-lg font-bold text-zinc-950">
                    {node.title}
                  </h4>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-600">
                    {node.description}
                  </p>
                </div>
                <div className="mt-5 border-t border-black/6 pt-3 font-mono text-[11px] text-zinc-700">
                  {node.tech}
                </div>
              </div>
            ))}
          </div>

          {/* Optional live tool strip from CMS */}
          {tools.length > 0 ? (
            <div className="mt-7 flex flex-wrap items-center gap-2 border-t border-black/8 pt-5">
              <span className="mr-2 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-500">
                Daily Stack:
              </span>
              {tools.map((tool) => (
                <span
                  key={tool.id}
                  className="rounded-full border border-black/10 bg-white px-3 py-1 text-xs font-medium text-zinc-700"
                >
                  {tool.name}
                </span>
              ))}
            </div>
          ) : null}
        </motion.div>
      </div>
    </section>
  );
}
