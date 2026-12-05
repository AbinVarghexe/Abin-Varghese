"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { GITHUB_USERNAME, type GithubStats as Stats, type GraphDay } from "@/lib/github-stats";
import { SECTION_TITLE, TITLE_ACCENT } from "@/lib/typography";

/** Contribution levels 0–4, from empty to royal blue. */
const LEVEL_CLASSES = [
  "bg-black/[0.06]",
  "bg-[color-mix(in_srgb,var(--story-act-blue)_28%,white)]",
  "bg-[color-mix(in_srgb,var(--story-act-blue)_52%,white)]",
  "bg-[color-mix(in_srgb,var(--story-act-blue)_76%,white)]",
  "bg-[var(--story-act-blue)]",
] as const;

const LANGUAGE_CLASSES = [LEVEL_CLASSES[4], "bg-[var(--story-act-ink)]", LEVEL_CLASSES[3], LEVEL_CLASSES[2], LEVEL_CLASSES[1]] as const;
const DAYS_PER_WEEK = 7;
const CAPTION = "font-mono text-[11px] uppercase tracking-[0.14em] text-black/55";

const monthName = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleString("en-US", { month: "short", timeZone: "UTC" });

/** Label a week when it starts a new month. */
function monthLabel(weeks: GraphDay[][], index: number): string {
  const current = weeks[index]?.[0]?.date;
  const previous = weeks[index - 1]?.[0]?.date;
  if (!current || !previous) return "";
  return current.slice(0, 7) === previous.slice(0, 7) ? "" : monthName(current);
}

function ContributionGraph({ weeks, total }: Pick<Stats, "weeks" | "total">) {
  return (
    // rtl on the scroller makes narrow screens start at the newest weeks without JavaScript
    <div dir="rtl" tabIndex={0} aria-label="Contribution calendar, scrollable" className="overflow-x-auto pb-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--story-act-blue)]">
      <div dir="ltr" role="img" aria-label={`${total} GitHub contributions in the last year`} className="flex w-full min-w-[720px] gap-[3px]">
        {weeks.map((week, index) => (
          <div key={week[0]?.date ?? index} className="flex min-w-0 flex-1 flex-col gap-[3px]">
            <span className="h-5 w-0 whitespace-nowrap font-mono text-[11px] text-black/55">{monthLabel(weeks, index)}</span>
            {/* The first week can be partial: pad it so rows stay aligned to weekdays */}
            {Array.from({ length: index === 0 ? DAYS_PER_WEEK - week.length : 0 }, (_, pad) => (
              <span key={`pad-${pad}`} className="aspect-square" />
            ))}
            {week.map((day) => (
              <span key={day.date} title={`${day.count} on ${day.date}`} className={`aspect-square rounded-[3px] transition-transform duration-150 hover:z-10 hover:scale-125 hover:ring-1 hover:ring-black/25 ${LEVEL_CLASSES[day.level]}`} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function LanguageBar({ languages, reduced }: Pick<Stats, "languages"> & { reduced: boolean }) {
  if (languages.length === 0) return null;
  return (
    <div className="flex flex-col gap-3">
      <span className={CAPTION}>Top languages · public repos</span>
      <motion.div
        aria-hidden
        initial={reduced ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: "left" }}
        className="flex h-3 gap-0.5 overflow-hidden rounded-full"
      >
        {languages.map((language, index) => (
          <span key={language.name} className={LANGUAGE_CLASSES[index]} style={{ flexGrow: language.percent }} />
        ))}
      </motion.div>
      <ul className="flex flex-wrap gap-x-5 gap-y-2">
        {languages.map((language, index) => (
          <li key={language.name} className="flex items-center gap-2 text-sm text-black/80">
            <span aria-hidden className={`h-2.5 w-2.5 rounded-full ${LANGUAGE_CLASSES[index]}`} />
            {language.name} <span className="font-mono text-[11px] text-black/55">{language.percent}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Closes the tech chapters with proof: a year of GitHub activity. */
export default function GithubStats({ stats }: { stats: Stats | null }) {
  const reduced = useReducedMotion() ?? false;
  if (!stats) return null;
  const figures = [
    { label: "Current streak", value: `${stats.streaks.current}d` },
    { label: "Longest streak", value: `${stats.streaks.longest}d` },
    { label: "Public repos", value: stats.publicRepos },
    { label: "Stars earned", value: stats.stars },
  ];

  return (
    <section id="github" aria-labelledby="github-title" className="mx-auto w-full max-w-[1200px] px-4 py-8 md:px-8 md:py-16">
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col gap-8 rounded-[28px] border border-black/10 bg-white p-6 md:p-10"
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-2">
            <span className={CAPTION}>GitHub · last 12 months</span>
            <h2 id="github-title" className={SECTION_TITLE}>
              {stats.total.toLocaleString("en-US")} <span className={TITLE_ACCENT}>contributions.</span>
            </h2>
          </div>
          <a
            href={`https://github.com/${GITHUB_USERNAME}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-black/10 px-5 text-sm font-medium transition-all duration-200 hover:scale-[1.03] hover:border-black/25 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--story-act-blue)] md:self-auto"
          >
            @{GITHUB_USERNAME} on GitHub
            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
          </a>
        </div>
        <ContributionGraph weeks={stats.weeks} total={stats.total} />
        <dl className="grid grid-cols-2 gap-6 border-y border-black/10 py-6 md:grid-cols-4">
          {figures.map((figure, index) => (
            <motion.div
              key={figure.label}
              initial={reduced ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.4, delay: reduced ? 0 : index * 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="group flex flex-col-reverse gap-1"
            >
              <dt className={CAPTION}>{figure.label}</dt>
              <dd className="text-xl font-semibold transition-colors duration-200 group-hover:text-[var(--story-act-blue)] md:text-2xl">{figure.value}</dd>
            </motion.div>
          ))}
        </dl>
        <LanguageBar languages={stats.languages} reduced={reduced} />
      </motion.div>
    </section>
  );
}
