"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { splitAccentHeading } from "@/lib/accent-heading";
import type { SiteCopyHighlight, SiteCopyTimelineCategory, SiteCopyTimelineEntry } from "@/types/site-copy";
import { CASE_TITLE, SECTION_TITLE, TITLE_ACCENT, ITEM_TITLE } from "@/lib/typography";

interface AboutMeProps {
  paragraphs: readonly string[];
  timeline: readonly SiteCopyTimelineEntry[];
  email: string;
  heading: string;
  highlights: readonly SiteCopyHighlight[];
  resumeUrl: string;
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"] as const;
const EDUCATION_PATTERN = /\b(b\.?tech|m\.?tech|b\.?e|bachelor|master|degree|diploma|college|university|school)\b/i;
const CAPTION = "font-mono text-[11px] uppercase tracking-[0.14em] text-black/55";
const ROW = "grid gap-3 lg:grid-cols-[220px_minmax(0,46rem)] lg:gap-12";
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--story-act-blue)]";
const TEXT_LINK = `inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-black underline-offset-4 hover:text-[var(--story-act-blue)] hover:underline md:text-[15px] ${FOCUS}`;

function resolveCategory(entry: SiteCopyTimelineEntry): SiteCopyTimelineCategory {
  if (entry.category) return entry.category;
  return EDUCATION_PATTERN.test(`${entry.role} ${entry.organization}`) ? "education" : "experience";
}

/** Sortable key for a free-text duration such as "Jan 2024 to Present": ongoing first, then newest start. */
function recency(duration: string): number {
  const start = duration.match(/(?:([a-z]{3})[a-z]*\s+)?(\d{4})/i);
  const year = Number(start?.[2] ?? 0);
  const month = MONTHS.findIndex((name) => name === start?.[1]?.toLowerCase()) + 1;
  const ongoing = /present|now/i.test(duration) ? 1 : 0;
  return ongoing * 1_000_000 + year * 100 + month;
}

/** Roles at the same organization sit together, newest first, as on LinkedIn. */
function groupByOrganization(entries: readonly SiteCopyTimelineEntry[]): SiteCopyTimelineEntry[][] {
  const groups = new Map<string, SiteCopyTimelineEntry[]>();
  for (const entry of [...entries].sort((a, b) => recency(b.duration) - recency(a.duration))) {
    const key = entry.organization.trim().toLowerCase() || entry.role;
    groups.set(key, [...(groups.get(key) ?? []), entry]);
  }
  return [...groups.values()];
}

/** From the first start to the latest end across a group's roles. */
function groupSpan(roles: readonly SiteCopyTimelineEntry[]): string {
  const parts = (duration: string) => duration.split(/\s+(?:to|–|-)\s+/i);
  const start = parts(roles[roles.length - 1].duration)[0];
  const end = parts(roles[0].duration).at(-1);
  return end && end !== start ? `${start} to ${end}` : start;
}

/** Several roles at one organization: its name once, then a connected line of roles. */
function RoleStack({ roles }: { roles: readonly SiteCopyTimelineEntry[] }) {
  return (
    <div className="flex flex-col gap-4">
      <h4 className={ITEM_TITLE}>{roles[0].organization}</h4>
      <ol className="flex flex-col">
        {roles.map((role, index) => (
          <li key={`${role.role}-${role.duration}`} className="relative flex flex-col gap-1.5 pb-5 pl-6 last:pb-0">
            <span aria-hidden className="absolute left-0 top-2 h-2 w-2 rounded-full bg-[var(--story-act-blue)]" />
            {index < roles.length - 1 ? <span aria-hidden className="absolute -bottom-2 left-[3.5px] top-5 w-px bg-black/15" /> : null}
            <h5 className="text-base font-semibold text-black md:text-lg">{role.role}</h5>
            <span className={CAPTION}>{role.duration}</span>
            <p className="text-pretty text-base leading-relaxed text-black/80">{role.copy}</p>
          </li>
        ))}
      </ol>
    </div>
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

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const VIEWPORT = { once: true, amount: 0.15 } as const;

function Intro({ paragraphs, highlights, reduced, ...props }: Pick<AboutMeProps, "paragraphs" | "heading" | "highlights"> & { reduced: boolean }) {
  const heading = splitAccentHeading(props.heading);
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.6, ease: EASE }}
      className="relative"
    >
      <GridCrosshair className="-left-1.5 -top-1.5" />
      <GridCrosshair className="-right-1.5 -top-1.5" />
      <GridCrosshair className="-bottom-1.5 -left-1.5" />
      <GridCrosshair className="-bottom-1.5 -right-1.5" />

      <div className="border-l border-t border-black/10">
        <div className="grid grid-cols-1 sm:grid-cols-[160px_minmax(0,1fr)] lg:grid-cols-[220px_minmax(0,1fr)]">
          <div className="flex flex-col items-center justify-center gap-2.5 border-b border-r border-black/10 bg-white p-5 md:p-6">
            <motion.div
              whileHover={reduced ? undefined : { scale: 1.06, rotate: -2 }}
              transition={{ type: "spring", stiffness: 320, damping: 20 }}
              className="rounded-full"
            >
              <Image src="/characters/abin-photo-384.webp" alt="Abin Varghese" width={96} height={96} sizes="96px" className="h-20 w-20 rounded-full bg-[#eef1ff] object-cover grayscale transition-[filter] duration-300 hover:grayscale-0 ring-2 ring-[var(--story-act-blue)] md:h-24 md:w-24" />
            </motion.div>
            <span className={CAPTION}>About me</span>
          </div>
          <div className="flex items-center justify-center border-b border-r border-black/10 bg-white p-5 sm:justify-start md:p-8">
            <h2 id="about-me-title" className={`${SECTION_TITLE} text-center sm:text-left`}>
              {heading.before}
              <span className={TITLE_ACCENT}>{heading.accent}</span>
              {heading.after}
            </h2>
          </div>
          <div className="flex flex-col gap-4 border-b border-r border-black/10 bg-white p-5 sm:col-span-2 md:p-8">
            {paragraphs.map((paragraph, index) => (
              <motion.p
                key={paragraph}
                initial={reduced ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT}
                transition={{ duration: 0.5, delay: reduced ? 0 : 0.08 * (index + 1), ease: EASE }}
                className="text-pretty text-base leading-relaxed text-black/80 md:text-lg"
              >
                {paragraph}
              </motion.p>
            ))}
          </div>
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-3">
          {highlights.map((benefit, index) => (
            <li
              key={benefit.title}
              className="flex flex-col gap-1.5 border-b border-r border-black/10 bg-white p-4 transition-colors duration-200 hover:bg-neutral-50/70 md:p-5"
            >
              <span className={CAPTION}>{`${String(index + 1).padStart(2, "0")} · ${benefit.label}`}</span>
              <h3 className="text-sm font-semibold text-black md:text-base">{benefit.title}</h3>
              <p className="text-pretty text-xs leading-relaxed text-black/70 md:text-[13px]">{benefit.copy}</p>
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}

function TimelineGroup({
  title,
  eyebrow,
  entries,
  reduced,
}: {
  title: string;
  eyebrow: string;
  entries: readonly SiteCopyTimelineEntry[];
  reduced: boolean;
}) {
  if (entries.length === 0) return null;
  const groups = groupByOrganization(entries);
  return (
    <div className="flex flex-col">
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={VIEWPORT}
        transition={{ duration: 0.5, ease: EASE }}
        className={`${ROW} border-b border-r border-black/10 bg-white px-5 pt-6 pb-4 md:px-6 md:pt-8`}
      >
        <span className={`${CAPTION} lg:pt-2`}>{eyebrow}</span>
        <h3 className={CASE_TITLE}>{title}</h3>
      </motion.div>
      <ol className="flex flex-col">
        {groups.map((roles, index) => {
          const [entry] = roles;
          return (
          <motion.li
            key={`${entry.organization}-${entry.role}`}
            initial={reduced ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.45, delay: reduced ? 0 : Math.min(index * 0.06, 0.3), ease: EASE }}
            className={`${ROW} group relative border-b border-r border-black/10 bg-white px-5 py-5 transition-colors duration-200 hover:bg-neutral-50/70 md:px-6 md:py-6`}
          >
            <div className="flex items-center gap-2.5 lg:items-start lg:pt-1.5">
              <span
                aria-hidden
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-black/20 transition-all duration-300 group-hover:scale-125 group-hover:bg-[var(--story-act-blue)]"
              />
              <span className={CAPTION}>{roles.length > 1 ? groupSpan(roles) : entry.duration}</span>
            </div>
            {roles.length > 1 ? (
              <RoleStack roles={roles} />
            ) : (
              <div className="flex flex-col gap-2 transition-transform duration-300 ease-out group-hover:translate-x-1">
                <h4 className={`${ITEM_TITLE} transition-colors duration-200 group-hover:text-[var(--story-act-blue)]`}>{entry.role}</h4>
                <p className="text-sm font-medium text-[var(--story-act-blue)] md:text-[15px]">{entry.organization}</p>
                <p className="text-pretty text-base leading-relaxed text-black/80">{entry.copy}</p>
              </div>
            )}
          </motion.li>
          );
        })}
      </ol>
    </div>
  );
}

function Actions({ email, resumeUrl }: Pick<AboutMeProps, "email" | "resumeUrl">) {
  return (
    <div className={`${ROW} border-b border-r border-black/10 bg-white px-5 py-6 md:px-6 md:py-8`}>
      <span className={`${CAPTION} lg:pt-3`}>Next</span>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-3 sm:gap-x-6">
        {email ? (
          <a href={`mailto:${email}`} className={`btn-liquid-primary group inline-flex min-h-11 items-center gap-2.5 whitespace-nowrap rounded-full border-2 border-[#929292] py-1 pl-4 pr-1 text-sm font-medium text-white sm:pl-5 ${FOCUS}`}>
            Email me
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white transition-transform group-hover:rotate-45">
              <ArrowUpRight aria-hidden className="h-4 w-4 text-[var(--story-act-blue)]" />
            </span>
          </a>
        ) : null}
        {resumeUrl ? (
          <a href={resumeUrl} target="_blank" rel="noopener noreferrer" className={`${TEXT_LINK} group`}>
            My résumé <ArrowUpRight aria-hidden className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        ) : null}
      </div>
    </div>
  );
}

/** Home "About Me": short bio, separate experience and education timelines, and ways to follow up. Copy comes from admin site content. */
export default function AboutMe({ paragraphs, timeline, email, resumeUrl, heading, highlights }: AboutMeProps) {
  const reduced = useReducedMotion() ?? false;
  const experience = timeline.filter((entry) => resolveCategory(entry) === "experience");
  const education = timeline.filter((entry) => resolveCategory(entry) === "education");

  return (
    <section aria-labelledby="about-me-title" className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-5 pt-12 pb-8 md:gap-12 md:px-8 md:py-24 lg:px-20">
      <Intro paragraphs={paragraphs} heading={heading} highlights={highlights} reduced={reduced} />
      <div className="relative">
        <GridCrosshair className="-left-1.5 -top-1.5" />
        <GridCrosshair className="-right-1.5 -top-1.5" />
        <GridCrosshair className="-bottom-1.5 -left-1.5" />
        <GridCrosshair className="-bottom-1.5 -right-1.5" />

        <div className="flex flex-col border-l border-t border-black/10">
          <TimelineGroup title="Experience" eyebrow="Work" entries={experience} reduced={reduced} />
          <TimelineGroup title="Education" eyebrow="Academic" entries={education} reduced={reduced} />
          <Actions email={email} resumeUrl={resumeUrl} />
        </div>
      </div>
    </section>
  );
}
