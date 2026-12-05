"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, MotionConfig, motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown } from "lucide-react";
import type { WorkspaceProject } from "@/lib/github-projects";
import { useDealIn } from "@/components/effects/useDealIn";
import { cn } from "@/lib/design-utils";
import { BODY, SECTION_TITLE, TITLE_ACCENT } from "@/lib/typography";

interface ShippedProjectsShowcaseProps {
  projects: WorkspaceProject[];
  maxProjects?: number;
}

const SPRING_CONFIG = {
  type: "spring",
  stiffness: 240,
  damping: 28,
  mass: 0.85,
} as const;

function hostnameOf(url: string | null): string {
  if (!url) return "";
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function projectTargetUrl(project: WorkspaceProject): string {
  return project.liveUrl || project.githubUrl || `/projects/${project.slug}`;
}

function isExternalUrl(url: string): boolean {
  return url.startsWith("http://") || url.startsWith("https://");
}

function formatProjectDate(value: string): string {
  if (!value) return "2026";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "2026";
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

function CoverCardMedia({
  project,
  priority,
  isReflection = false,
  liveEnabled = false,
}: {
  project: WorkspaceProject;
  priority?: boolean;
  isReflection?: boolean;
  liveEnabled?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [iframeScale, setIframeScale] = useState(0.375);
  const boxRef = useRef<HTMLDivElement>(null);

  const canLiveEmbed = Boolean(
    liveEnabled &&
      !isReflection &&
      (!project.imageUrl || failed) &&
      project.liveUrl &&
      !/figma\.com|github\.com|behance\.net|dribbble\.com/i.test(project.liveUrl)
  );

  useEffect(() => {
    if (!canLiveEmbed || !boxRef.current) return;
    const el = boxRef.current;
    const update = () => {
      if (el.offsetWidth > 0) {
        setIframeScale(el.offsetWidth / 1280);
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [canLiveEmbed]);

  const staticContent =
    !project.imageUrl || failed ? (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[linear-gradient(135deg,#f4f6fb_0%,#e6ecf8_100%)] p-5 text-center">
        {!isReflection ? (
          <>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#0020d7]">
              {project.category || project.workspace}
            </span>
            <span className="mt-1 text-base font-semibold text-zinc-900 line-clamp-2">
              {project.title}
            </span>
          </>
        ) : null}
      </div>
    ) : project.imageUrl.match(/\.(mp4|webm|ogg)(\?.*)?$/i) ||
      project.imageUrl.includes("/video/") ? (
      <video
        src={project.imageUrl}
        autoPlay
        loop
        muted
        playsInline
        onError={() => setFailed(true)}
        className="h-full w-full object-cover object-top"
      />
    ) : (
      <Image
        src={project.imageUrl}
        alt={isReflection ? "" : `${project.title} preview`}
        fill
        sizes="520px"
        priority={priority}
        unoptimized
        onError={() => setFailed(true)}
        className="object-cover object-top"
      />
    );

  return (
    <div ref={boxRef} className="relative h-full w-full overflow-hidden">
      {staticContent}
      {canLiveEmbed && project.liveUrl ? (
        <iframe
          src={project.liveUrl}
          title={`${project.title} live preview`}
          loading="lazy"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          onLoad={() => setIframeLoaded(true)}
          style={{
            width: "1280px",
            height: "720px",
            transform: `scale(${iframeScale})`,
            transformOrigin: "top left",
          }}
          className={cn(
            "absolute left-0 top-0 border-0 bg-white transition-opacity duration-300",
            iframeLoaded ? "opacity-100" : "opacity-0 pointer-events-none"
          )}
        />
      ) : null}
    </div>
  );
}

export default function ShippedProjectsShowcase({
  projects,
  maxProjects = 14,
}: ShippedProjectsShowcaseProps) {
  const prefersReducedMotion = useReducedMotion();

  const items = React.useMemo(() => {
    return projects.slice(0, maxProjects);
  }, [projects, maxProjects]);

  const initialIndex = React.useMemo(() => {
    if (items.length === 0) return 0;
    const mid = items.length > 2 ? Math.floor((items.length - 1) / 2) : 0;
    if (items[mid]?.liveUrl) return mid;
    const firstLive = items.findIndex((p) => Boolean(p.liveUrl));
    return firstLive >= 0 ? firstLive : mid;
  }, [items]);
  const [rawActiveIndex, setActiveIndex] = useState<number>(initialIndex);
  const [viewportWidth, setViewportWidth] = useState<number>(1200);
  const [isStageInView, setIsStageInView] = useState<boolean>(true);
  const [isHoveringStage, setIsHoveringStage] = useState<boolean>(false);
  const [showAllRows, setShowAllRows] = useState<boolean>(false);
  const [hoveredListProject, setHoveredListProject] = useState<WorkspaceProject | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const touchStartXRef = useRef<number | null>(null);
  const { isDealt, isDealing, deal } = useDealIn();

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

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsStageInView(entry.isIntersecting),
      { rootMargin: "150px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    const updateWidth = () => setViewportWidth(window.innerWidth);
    updateWidth();
    window.addEventListener("resize", updateWidth, { passive: true });
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  const activeIndex = items.length > 0 ? Math.min(rawActiveIndex, items.length - 1) : 0;

  const handlePrev = useCallback(() => {
    if (items.length === 0) return;
    setActiveIndex((prev) => (Math.min(prev, items.length - 1) - 1 + items.length) % items.length);
  }, [items.length]);

  const handleNext = useCallback(() => {
    if (items.length === 0) return;
    setActiveIndex((prev) => (Math.min(prev, items.length - 1) + 1) % items.length);
  }, [items.length]);

  // Autoscroll through projects when visible, dealt, and not hovered/reduced-motion
  useEffect(() => {
    if (
      items.length <= 1 ||
      !isStageInView ||
      !isDealt ||
      isDealing ||
      isHoveringStage ||
      prefersReducedMotion
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (Math.min(prev, items.length - 1) + 1) % items.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [items.length, isStageInView, isDealt, isDealing, isHoveringStage, prefersReducedMotion]);

  const openProject = useCallback((project: WorkspaceProject) => {
    const target = projectTargetUrl(project);
    if (isExternalUrl(target)) {
      window.open(target, "_blank", "noopener,noreferrer");
    } else {
      window.location.href = target;
    }
  }, []);

  const handleCardClick = useCallback(
    (index: number, project: WorkspaceProject) => {
      if (index === activeIndex) {
        openProject(project);
      } else {
        setActiveIndex(index);
      }
    },
    [activeIndex, openProject]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNext();
      }
    },
    [handlePrev, handleNext]
  );

  const activeProject = items[activeIndex];

  if (items.length === 0 || !activeProject) {
    return null;
  }

  const isMobile = viewportWidth < 640;
  const isTablet = viewportWidth >= 640 && viewportWidth < 1024;

  // 3D Cover Flow geometry (active card stays at z=0 so perspective doesn't crop it)
  const cardWidth = isMobile ? 270 : isTablet ? 390 : 480;
  const centerGap = isMobile ? 75 : isTablet ? 160 : 230;
  const sideStep = isMobile ? 54 : isTablet ? 86 : 118;
  const maxVisibleOffset = isMobile ? 3 : isTablet ? 4 : 5;

  const activeHost =
    hostnameOf(activeProject.liveUrl) ||
    hostnameOf(activeProject.githubUrl) ||
    activeProject.slug;

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label="Shipped and live projects showcase"
        onKeyDown={handleKeyDown}
        tabIndex={0}
        className="relative mx-auto w-full max-w-[1200px] px-4 pt-12 pb-12 md:px-8 md:py-16 focus:outline-none"
      >
        {/* Centered Editorial Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <h2 className={SECTION_TITLE}>
            Selected{" "}
            <span className={TITLE_ACCENT}>
              deployments
            </span>
          </h2>

          <p className={cn(BODY, "mt-3")}>
            Use the arrow keys, click a preview to bring it forward, or select any project below.
          </p>
        </div>

        {/* 3D Cover Flow Stage with Reflections */}
        <motion.div
          ref={stageRef}
          onViewportEnter={deal}
          viewport={{ once: true, amount: 0.18 }}
          onMouseEnter={() => setIsHoveringStage(true)}
          onMouseLeave={() => setIsHoveringStage(false)}
          onTouchStart={(e) => {
            touchStartXRef.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            const startX = touchStartXRef.current;
            const endX = e.changedTouches[0]?.clientX ?? null;
            touchStartXRef.current = null;
            if (startX === null || endX === null) return;
            const deltaX = endX - startX;
            if (deltaX < -40) handleNext();
            else if (deltaX > 40) handlePrev();
          }}
          style={{
            maskImage:
              "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
          }}
          className="relative mt-12 flex h-[280px] w-full items-start justify-center overflow-x-clip overflow-y-visible pt-2 select-none sm:h-[340px] md:mt-16 md:h-[385px]"
        >
          <div className="relative flex h-full w-full items-start justify-center">
            {items.map((project, index) => {
              const len = items.length;
              let offset = index - activeIndex;
              if (offset > len / 2) offset -= len;
              if (offset < -len / 2) offset += len;
              const absOffset = Math.abs(offset);
              const isVisible = absOffset <= maxVisibleOffset;
              const isActive = offset === 0;
              const sign = offset === 0 ? 0 : offset > 0 ? 1 : -1;

              const x = isActive
                ? 0
                : sign * (centerGap + (absOffset - 1) * sideStep);
              const rotateY = isActive ? 0 : sign * -34;
              const scale = isActive
                ? 1
                : Math.max(0.72, 0.86 - (absOffset - 1) * 0.05);
              const zIndex = 40 - absOffset;
              const opacity = isVisible ? 1 : 0;

              const cardHost =
                hostnameOf(project.liveUrl) ||
                hostnameOf(project.githubUrl) ||
                project.slug;

              return (
                <motion.article
                  key={project.id}
                  initial={false}
                  // Each card rises into its 3D slot from a slight inward offset
                  animate={{
                    x: isDealt ? x : x * 0.65,
                    y: isDealt ? 0 : 32,
                    rotateY,
                    scale: isDealt ? scale : scale * 0.92,
                    opacity: isDealt ? opacity : 0,
                  }}
                  whileHover={{ y: isActive ? -10 : -6 }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { ...SPRING_CONFIG, delay: isDealing ? absOffset * 0.055 : 0 }
                  }
                  style={{
                    width: cardWidth,
                    zIndex,
                    transformPerspective: 1000,
                    pointerEvents: isVisible ? "auto" : "none",
                    willChange: isVisible ? "transform, opacity" : "auto",
                  }}
                  onClick={() => handleCardClick(index, project)}
                  role="button"
                  tabIndex={isActive ? 0 : -1}
                  aria-label={
                    isActive
                      ? `Open ${project.title}`
                      : `Bring ${project.title} forward`
                  }
                  className="group absolute cursor-pointer"
                >
                  {/* Main Card with macOS Browser Window Chrome */}
                  <div
                    className={cn(
                      "flex w-full flex-col overflow-hidden rounded-xl border bg-white transition-shadow duration-300",
                      isActive
                        ? "border-black/15 shadow-[0_24px_48px_-14px_rgba(11,11,12,0.28)]"
                        : "border-black/10 shadow-[0_14px_30px_-12px_rgba(11,11,12,0.18)]"
                    )}
                  >
                    {/* macOS Window Titlebar */}
                    <div className="flex h-7 shrink-0 items-center gap-1.5 border-b border-black/8 bg-zinc-50 px-2.5">
                      <span aria-hidden="true" className="flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-[#ff5f57]" />
                        <span className="h-2 w-2 rounded-full bg-[#febc2e]" />
                        <span className="h-2 w-2 rounded-full bg-[#28c840]" />
                      </span>
                      <span className="mx-auto max-w-[180px] truncate rounded border border-black/5 bg-white px-2.5 py-0.5 font-sans text-[9.5px] text-zinc-500">
                        {cardHost}
                      </span>
                      <span className="w-6 shrink-0" aria-hidden="true" />
                    </div>

                    {/* Viewport */}
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-100">
                      <CoverCardMedia
                        project={project}
                        priority={absOffset <= 2}
                        liveEnabled={isActive && isStageInView}
                      />
                    </div>
                  </div>

                  {/* Mirror Reflection Below Card */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none relative mt-1.5 aspect-[16/9] w-full overflow-hidden rounded-xl opacity-30"
                    style={{
                      transform: "scaleY(-1)",
                      maxHeight: isMobile ? "44px" : "68px",
                      maskImage:
                        "linear-gradient(to top, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.12) 45%, rgba(0,0,0,0) 88%)",
                      WebkitMaskImage:
                        "linear-gradient(to top, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.12) 45%, rgba(0,0,0,0) 88%)",
                    }}
                  >
                    <CoverCardMedia project={project} isReflection />
                  </div>
                </motion.article>
              );
            })}
          </div>
        </motion.div>

        {/* Centered Active Meta + Pill Dock Controls */}
        <div className="mt-3 flex flex-col items-center text-center">
          <button
            type="button"
            onClick={() => openProject(activeProject)}
            className="group inline-flex items-center gap-1.5 text-base font-bold text-zinc-950 transition-colors hover:text-[#0020d7]"
          >
            <span>{activeProject.title}</span>
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
          <p className="mt-0.5 font-mono text-xs text-zinc-500">
            {activeHost}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {/* Hero-Matched Pagination Pill */}
            <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#929292] bg-white p-1 shadow-xs">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous project"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-800 transition-colors duration-200 hover:bg-[#0020d7] hover:text-white active:scale-90 md:h-8 md:w-8"
              >
                <ArrowLeft className="h-4 w-4 md:h-3.5 md:w-3.5" />
              </button>

              <span className="min-w-[54px] px-2 font-['Poppins',sans-serif] text-xs font-medium tabular-nums text-slate-800">
                {activeIndex + 1} / {items.length}
              </span>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Next project"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-800 transition-colors duration-200 hover:bg-[#0020d7] hover:text-white active:scale-90 md:h-8 md:w-8"
              >
                <ArrowRight className="h-4 w-4 md:h-3.5 md:w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => openProject(activeProject)}
              className="btn-liquid-primary group inline-flex items-center gap-2.5 rounded-full border-2 border-[#929292] py-1 pl-5 pr-1 font-['Poppins',sans-serif] text-sm font-medium text-white"
            >
              <span>{activeProject.liveUrl ? "Open live site" : "Open repo"}</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white transition-transform group-hover:rotate-45">
                <ArrowUpRight className="h-4 w-4 text-[#0020d7]" strokeWidth={2.4} />
              </span>
            </button>

            <Link
              href="/projects"
              className="btn-liquid-secondary group inline-flex items-center gap-2.5 rounded-full border-2 border-[#929292] bg-white py-1 pl-5 pr-1 font-['Poppins',sans-serif] text-sm font-medium text-slate-800"
            >
              <span>All work</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 transition-transform group-hover:rotate-45">
                <ArrowUpRight className="h-4 w-4 text-slate-800" strokeWidth={2.2} />
              </span>
            </Link>
          </div>
        </div>

        {/* Editorial 5-Column Project Index Table (6 rows by default) */}
        <div
          className="relative mt-10 bg-white"
          onMouseMove={handleListMouseMove}
          onMouseLeave={() => setHoveredListProject(null)}
        >
          <div className="divide-y divide-black/8">
            {(showAllRows ? items : items.slice(0, 6)).map((project, index) => {
              const isActive = index === activeIndex;
              const metaTags =
                project.tags && project.tags.length > 0
                  ? project.tags.slice(0, 2).join(" · ")
                  : project.category || project.workspace;

              return (
                <motion.button
                  key={project.id}
                  type="button"
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: (index % 6) * 0.06 } }}
                  viewport={{ once: true }}
                  onMouseEnter={() => {
                    setActiveIndex(index);
                    setHoveredListProject(project);
                  }}
                  onFocus={() => setActiveIndex(index)}
                  onClick={() => openProject(project)}
                  className={cn(
                    "group grid w-full grid-cols-1 items-baseline gap-2 px-4 py-4 text-left transition-colors duration-200 sm:px-6 sm:py-5 lg:grid-cols-[minmax(180px,1.2fr)_minmax(150px,1.3fr)_104px_minmax(120px,0.9fr)_minmax(220px,1.6fr)] lg:gap-6",
                    isActive ? "bg-zinc-50/90" : "hover:bg-zinc-50/70"
                  )}
                >
                  {/* Column 1: Bold Uppercase Title with Horizontal X Translation */}
                  <span className="flex items-center gap-2 text-base font-bold uppercase tracking-[-0.01em] text-zinc-950 transition-transform duration-200 ease-out lg:group-hover:translate-x-5 sm:text-lg">
                    <span className="truncate">{project.title}</span>
                    {isActive ? (
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-zinc-700" />
                    ) : null}
                  </span>

                  {/* Column 2: Slug */}
                  <span className="truncate font-sans text-sm text-zinc-500 md:text-[15px]">
                    {project.slug || project.repo}
                  </span>

                  {/* Column 3: Date */}
                  <span className="hidden font-sans text-sm text-zinc-500 md:text-[15px] lg:block">
                    {formatProjectDate(project.updatedAt)}
                  </span>

                  {/* Column 4: Category / Tags */}
                  <span className="hidden truncate text-sm text-zinc-500 md:text-[15px] lg:block">
                    {metaTags}
                  </span>

                  {/* Column 5: Description */}
                  <span className="line-clamp-2 text-sm leading-relaxed text-zinc-700 sm:text-base">
                    {project.description || "Web application and product build."}
                  </span>
                </motion.button>
              );
            })}
          </div>

          {items.length > 6 ? (
            <div className="flex justify-center pt-6">
              <button
                type="button"
                onClick={() => setShowAllRows((prev) => !prev)}
                data-active={showAllRows ? "true" : undefined}
                className="btn-liquid-secondary group inline-flex items-center gap-2.5 rounded-full border-2 border-[#929292] bg-white py-1 pl-5 pr-1 font-['Poppins',sans-serif] text-sm font-medium text-slate-800"
              >
                <span>
                  {showAllRows
                    ? "Show fewer projects"
                    : `Show all ${items.length} projects`}
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100">
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 text-slate-800 transition-transform duration-200",
                      showAllRows ? "rotate-180" : "group-hover:translate-y-0.5"
                    )}
                  />
                </span>
              </button>
            </div>
          ) : null}
          {/* Cursor-Following Floating Project Preview */}
          <AnimatePresence>
            {hoveredListProject ? (
              <motion.div
                key="cursor-preview"
                style={{
                  position: "fixed",
                  top: 0,
                  left: 0,
                  x: cursorX,
                  y: cursorY,
                  zIndex: 80,
                }}
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => openProject(hoveredListProject)}
                role="button"
                tabIndex={-1}
                aria-label={`Open ${hoveredListProject.title} website`}
                className="hidden md:block w-[270px] cursor-pointer overflow-hidden rounded-xl border border-black/12 bg-white shadow-[0_24px_48px_-14px_rgba(11,11,12,0.28)]"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-100">
                  <CoverCardMedia key={hoveredListProject.id} project={hoveredListProject} />
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-black/8 bg-white px-3 py-2">
                  <span className="truncate text-xs font-semibold text-zinc-950">
                    {hoveredListProject.title}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#0020d7]" />
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </section>
    </MotionConfig>
  );
}
