"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Github } from "lucide-react";
import type { WorkspaceProject } from "@/lib/github-projects";

const EASE = [0.22, 1, 0.36, 1] as const;
const MAX_PROJECTS = 6;
const TAG_LIMIT = 3;

/** Folder colours cycle through the act palette (mono + blue). */
const FOLDER_COLORS = [
  { tab: "var(--story-act-blue)", tabText: "#ffffff" },
  { tab: "var(--story-act-ink)", tabText: "#ffffff" },
  { tab: "var(--story-act-sky)", tabText: "var(--story-act-ink)" },
  { tab: "var(--story-act-highlight)", tabText: "#ffffff" },
] as const;

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function hostnameOf(url: string | null): string {
  if (!url) return "";
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function useActiveCard(count: number, key: string): [number, (index: number) => (node: HTMLElement | null) => void] {
  const [active, setActive] = useState(0);
  const nodes = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    // Stuck folders stay in the band, so the open folder is the highest index in it.
    const inBand = new Set<number>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const index = Number(entry.target.getAttribute("data-folder-index"));
          if (Number.isNaN(index)) return;
          if (entry.isIntersecting) inBand.add(index);
          else inBand.delete(index);
        });
        setActive(inBand.size > 0 ? Math.max(...inBand) : 0);
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    nodes.current.slice(0, count).forEach((node) => node && observer.observe(node));
    return () => observer.disconnect();
  }, [count, key]);

  const register = (index: number) => (node: HTMLElement | null) => {
    nodes.current[index] = node;
  };
  return [active, register];
}

function BrowserShot({ project, color }: { project: WorkspaceProject; color: string }) {
  const host = hostnameOf(project.liveUrl) || hostnameOf(project.githubUrl) || "work in progress";
  return (
    <div className="relative">
      {/* Offset colour block behind the window, like a folder insert */}
      <span aria-hidden className="absolute inset-0 translate-x-3 translate-y-3 rounded-2xl" style={{ background: color }} />
      <div className="relative overflow-hidden rounded-2xl border border-black/10 bg-white shadow-[0_12px_32px_rgba(0,0,0,0.12)]">
        <div className="flex h-9 items-center gap-2 border-b border-black/10 bg-[var(--story-act-canvas)] px-3">
          <span aria-hidden className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-black/20" />
            <span className="h-2.5 w-2.5 rounded-full bg-black/20" />
            <span className="h-2.5 w-2.5 rounded-full bg-black/20" />
          </span>
          <span className="mx-auto truncate rounded-md bg-white px-3 py-0.5 font-mono text-[11px] text-black/55">{host}</span>
          <span aria-hidden className="w-10" />
        </div>
        <div className="relative aspect-[16/10] w-full bg-[var(--story-act-canvas)]">
          {project.imageUrl ? (
            <Image src={project.imageUrl} alt={`${project.title} preview`} fill sizes="(max-width: 768px) 90vw, 560px" className="object-cover object-top" />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center font-mono text-[11px] uppercase tracking-[0.14em] text-black/40">
              preview soon
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

interface FolderCardProps {
  project: WorkspaceProject;
  index: number;
  register: (node: HTMLElement | null) => void;
}

function FolderCard({ project, index, register }: FolderCardProps) {
  const color = FOLDER_COLORS[index % FOLDER_COLORS.length];
  const kind = project.category || (project.workspace === "coding" ? "Web build" : "Design");
  const tags = project.tags.slice(0, TAG_LIMIT);
  const primaryUrl = project.liveUrl || project.githubUrl;

  return (
    <article
      ref={register}
      data-folder-index={index}
      className="sticky top-[calc(72px+var(--i)*12px)] pt-10 md:top-[calc(150px+var(--i)*14px)]"
      style={{ "--i": index } as CSSProperties}
    >
      {/* Folder tab */}
      <span
        data-sound-hover
        className="absolute left-5 top-0 inline-flex h-11 items-center gap-2 rounded-t-2xl px-4 font-mono text-[11px] uppercase tracking-[0.14em] md:left-8"
        style={{ background: color.tab, color: color.tabText }}
      >
        <span className="rounded bg-black/25 px-1.5 py-0.5 text-white">{pad(index + 1)}</span>
        <span className="max-w-[12rem] truncate">{project.title}</span>
      </span>

      <div className="grid gap-8 rounded-[28px] border border-black/10 bg-white p-5 shadow-[0_-8px_32px_rgba(0,0,0,0.08)] md:grid-cols-[1fr_1.1fr] md:items-center md:gap-12 md:p-10">
        <div className="order-2 flex flex-col items-start gap-4 md:order-1">
          <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-black/55">
            <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: color.tab }} />
            {kind}
            {tags.length > 0 ? <span className="text-black/35">· {tags.join(" · ")}</span> : null}
          </span>
          <h3 className="text-balance text-3xl font-semibold leading-[1.02] tracking-[-0.04em] text-black md:text-5xl">{project.title}</h3>
          <p className="line-clamp-4 max-w-[34rem] text-pretty text-base text-black/70">{project.description}</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            {primaryUrl ? (
              <a
                href={primaryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-11 items-center gap-3 rounded-full bg-black py-1.5 pl-5 pr-1.5 text-sm font-medium text-white transition-transform hover:scale-[1.04] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0020d7]"
              >
                {project.liveUrl ? "Visit the live site" : "Read the code"}
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-black transition-transform group-hover:rotate-45">
                  <ArrowUpRight className="h-4 w-4" strokeWidth={2.4} aria-hidden />
                </span>
              </a>
            ) : null}
            {project.liveUrl && project.githubUrl ? (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} source code on GitHub`}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-black/15 text-black transition-transform hover:scale-[1.04] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0020d7]"
              >
                <Github className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden />
              </a>
            ) : null}
          </div>
        </div>
        <div className="order-1 md:order-2">
          <BrowserShot project={project} color={color.tab} />
        </div>
      </div>
    </article>
  );
}

interface ProjectFolderStackProps {
  projects: WorkspaceProject[];
}

/**
 * Selected work as a stack of folders: each project sticks under the one
 * before it, leaving its tab visible, while a counter tracks the open folder.
 */
export default function ProjectFolderStack({ projects }: ProjectFolderStackProps) {
  const items = projects.slice(0, MAX_PROJECTS);
  const [active, register] = useActiveCard(items.length, items.map((item) => item.id).join("|"));
  const reduceMotion = useReducedMotion();

  if (items.length === 0) return null;

  return (
    <section aria-labelledby="folder-stack-title" className="mx-auto w-full max-w-[1200px] px-4 pt-20 md:px-8 md:pt-28">
      <div className="mb-10 flex items-end justify-between gap-6 md:mb-14">
        <div className="flex max-w-[40rem] flex-col gap-3">
          <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-black/55">
            <span className="rounded bg-[#0020d7] px-1.5 py-0.5 text-white">04.1</span>
            Selected work
          </span>
          <h2 id="folder-stack-title" className="text-balance text-4xl font-semibold tracking-tight text-black md:text-5xl">
            Shipped, not just mocked up<span className="text-[#0020d7]">.</span>
          </h2>
          <p className="text-pretty text-base text-black/70 md:text-lg">
            Designed in Figma, built in React and Next.js, live on a real URL. Open a folder.
          </p>
        </div>
        <p aria-hidden className="flex shrink-0 items-baseline gap-1 font-semibold tracking-[-0.05em] text-black">
          <span className="relative inline-block h-[1em] overflow-hidden text-6xl leading-none md:text-8xl">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={active}
                className="block"
                initial={reduceMotion ? false : { y: "100%" }}
                animate={{ y: "0%" }}
                exit={reduceMotion ? { opacity: 0 } : { y: "-100%" }}
                transition={{ duration: 0.4, ease: EASE }}
              >
                {pad(active + 1)}
              </motion.span>
            </AnimatePresence>
          </span>
          <span className="font-mono text-sm tracking-normal text-black/55">/{pad(items.length)}</span>
        </p>
      </div>

      <div className="relative flex flex-col gap-[12vh] pb-8">
        {items.map((project, index) => (
          <FolderCard key={project.id} project={project} index={index} register={register(index)} />
        ))}
      </div>

      <div className="flex justify-center pt-6">
        <Link
          href="/#projects"
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-black/15 bg-white px-6 text-sm font-medium text-black transition-transform hover:scale-[1.04] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0020d7]"
        >
          See every project
          <ArrowUpRight className="h-4 w-4" strokeWidth={2.4} aria-hidden />
        </Link>
      </div>
    </section>
  );
}
