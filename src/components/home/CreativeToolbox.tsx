"use client";

import { memo, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import AnimatedCharacter from "@/components/characters/AnimatedCharacter";
import { splitAccentHeading } from "@/lib/accent-heading";
import type { SiteCopyContent } from "@/types/site-copy";

type CreativeToolboxProps = {
  heading: string;
  intro: string;
  categories: SiteCopyContent["homeToolCategories"];
  tools: SiteCopyContent["homeTools"];
};

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Toolbox: a numbered category index (always visible) beside a single panel
 * of tools. Picking a category swaps the panel; tiles ease in one by one.
 */
const CreativeToolbox = ({ heading, intro, categories, tools }: CreativeToolboxProps) => {
  const [selectedId, setSelectedId] = useState(categories[0]?.id ?? "design");
  const reduceMotion = useReducedMotion();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const headingParts = splitAccentHeading(heading);
  const current = categories.find((category) => category.id === selectedId) ?? categories[0];
  const currentTools = tools.filter((tool) => tool.category === current?.id);
  const countFor = (id: string) => tools.filter((tool) => tool.category === id).length;

  // Arrow keys move between categories (standard tabs behaviour).
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const forward = event.key === "ArrowDown" || event.key === "ArrowRight";
    const backward = event.key === "ArrowUp" || event.key === "ArrowLeft";
    if (!forward && !backward) return;
    event.preventDefault();
    const next = (index + (forward ? 1 : -1) + categories.length) % categories.length;
    setSelectedId(categories[next].id);
    tabRefs.current[next]?.focus();
  };

  if (!current) return null;

  return (
    <section id="toolbox" className="relative z-20 bg-transparent px-4 pt-16 pb-20 md:px-8 md:pt-24 md:pb-28 lg:px-16 xl:px-32">
      <div className="mx-auto grid max-w-[1200px] gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        {/* ── Left: title, intro, category index ─────────────────── */}
        <div className="flex flex-col">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-black/60">02 · Toolbox</p>
          <h2 className="mt-4 text-balance text-4xl font-semibold tracking-tight text-black md:text-5xl">
            {headingParts.before}
            {headingParts.accent ? (
              <span className="font-serif font-medium text-blue-600">{headingParts.accent}</span>
            ) : null}
            {headingParts.after}
          </h2>
          <p className="mt-4 max-w-[46rem] text-pretty text-base text-black/70 md:text-lg">{intro}</p>

          {/* Category index */}
          <div
            role="tablist"
            aria-label="Tool categories"
            className="-mx-4 mt-8 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:px-0 lg:flex-col lg:gap-0 lg:overflow-visible [&::-webkit-scrollbar]:hidden"
          >
            {categories.map((category, index) => {
              const isActive = category.id === current.id;
              return (
                <button
                  key={category.id}
                  ref={(node) => {
                    tabRefs.current[index] = node;
                  }}
                  type="button"
                  role="tab"
                  id={`toolbox-tab-${category.id}`}
                  aria-selected={isActive}
                  aria-controls="toolbox-panel"
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => setSelectedId(category.id)}
                  onKeyDown={(event) => onKeyDown(event, index)}
                  className={`group pointer-events-auto flex shrink-0 items-center gap-4 rounded-full border px-5 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0020d7] lg:rounded-none lg:border-0 lg:border-l-2 lg:py-5 lg:pr-0 lg:pl-6 ${
                    isActive
                      ? "border-[#0020d7] bg-[#0020d7] text-white lg:border-l-[#0020d7] lg:bg-transparent lg:text-black"
                      : "border-black/15 bg-white/70 text-black/70 hover:border-black/40 lg:border-l-black/15 lg:bg-transparent lg:hover:border-l-black/50"
                  }`}
                >
                  <span className={`font-mono text-[11px] tracking-[0.14em] ${isActive ? "text-white/80 lg:text-[#0020d7]" : "text-black/40"}`}>
                    0{index + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="block whitespace-nowrap text-base font-semibold lg:text-xl xl:text-2xl">{category.name}</span>
                    <span className={`hidden text-sm md:text-[15px] lg:block ${isActive ? "text-black/65" : "text-black/45"}`}>
                      {category.description}
                    </span>
                  </span>
                  <span
                    className={`ml-auto hidden font-mono text-[11px] uppercase tracking-[0.14em] lg:block ${isActive ? "text-[#0020d7]" : "text-black/35"}`}
                  >
                    {countFor(category.id)} tools
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Right: tool panel ──────────────────────────────────── */}
        <div className="relative lg:mt-14">
          {/* Character standing on the panel's top edge */}
          <div className="pointer-events-none absolute bottom-[calc(100%-6px)] right-8 z-10 hidden w-[104px] -scale-x-100 lg:block">
            <AnimatedCharacter src="/characters/abin-full-560.webp" alt="" width={337} height={560} sizes="104px" shadow={false} />
          </div>

          <div
            role="tabpanel"
            id="toolbox-panel"
            aria-labelledby={`toolbox-tab-${current.id}`}
            className="rounded-[28px] border border-zinc-200 bg-white/80 p-5 backdrop-blur-md md:p-8"
          >
            <div className="mb-5 flex items-baseline justify-between gap-4 border-b border-black/10 pb-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-black/60">{current.name}</p>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#0020d7]">{currentTools.length} tools</p>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.ul
                key={current.id}
                initial={reduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={reduceMotion ? undefined : { opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="grid gap-3 sm:grid-cols-2"
              >
                {currentTools.map((tool, index) => {
                  const isExternal = Boolean(tool.url?.startsWith("http"));
                  const Tile = tool.url ? "a" : "div";
                  return (
                    <motion.li
                      key={tool.id}
                      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.45, delay: index * 0.05, ease: EASE }}
                    >
                      <Tile
                        {...(tool.url
                          ? { href: tool.url, ...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {}) }
                          : {})}
                        className="group pointer-events-auto flex h-full items-center gap-4 rounded-2xl border border-black/10 bg-white p-4 no-underline transition-colors hover:border-[#0020d7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0020d7]"
                      >
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-zinc-50 p-1.5 transition-transform duration-300 group-hover:scale-110">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={tool.icon} alt="" width={48} height={48} loading="lazy" className="h-full w-full object-contain" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block line-clamp-2 text-base font-semibold text-zinc-900">{tool.name}</span>
                          <span className="block line-clamp-2 text-sm text-zinc-500 md:text-[15px]">{tool.description}</span>
                        </span>
                        {tool.url ? (
                          <ArrowUpRight className="h-4 w-4 shrink-0 text-black/30 transition-all group-hover:rotate-45 group-hover:text-[#0020d7]" aria-hidden />
                        ) : null}
                      </Tile>
                    </motion.li>
                  );
                })}
              </motion.ul>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};

export default memo(CreativeToolbox);
