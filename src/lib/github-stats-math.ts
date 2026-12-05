/** Pure helpers for the GitHub stats panel (no imports, so `node --test` can load it). */

export interface ContributionDay {
  date: string;
  count: number;
}

export interface Streaks {
  current: number;
  longest: number;
}

export interface LanguageSize {
  name: string;
  size: number;
}

export interface LanguageShare {
  name: string;
  percent: number;
}

/** `days` must be in date order, ending today. */
export function getStreaks(days: readonly ContributionDay[]): Streaks {
  let run = 0;
  let longest = 0;
  for (const day of days) {
    run = day.count > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  // An empty today does not break the streak until the day is over.
  const settled = days.at(-1)?.count === 0 ? days.slice(0, -1) : days;
  const lastGap = settled.findLastIndex((day) => day.count === 0);
  return { current: settled.length - 1 - lastGap, longest };
}

export function rankLanguages(repos: readonly (readonly LanguageSize[])[], limit: number): LanguageShare[] {
  const totals = repos.flat().reduce<Map<string, number>>(
    (map, { name, size }) => map.set(name, (map.get(name) ?? 0) + size),
    new Map()
  );
  const all = [...totals.values()].reduce((sum, size) => sum + size, 0);
  if (all === 0) return [];
  return [...totals]
    .sort(([, a], [, b]) => b - a)
    .slice(0, limit)
    .map(([name, size]) => ({ name, percent: Math.round((size / all) * 100) }));
}

export interface GraphDay extends ContributionDay {
  /** 0 (none) to 4 (busiest). */
  level: number;
}

/** Reads the day cells and tooltips of github.com/users/<name>/contributions. */
export function parseContributionCalendar(html: string): GraphDay[] {
  const counts = new Map(
    [...html.matchAll(/<tool-tip[^>]*\sfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contributions?/g)].map(
      ([, id, count]) => [id, count === "No" ? 0 : Number(count.replaceAll(",", ""))] as const
    )
  );
  return [...html.matchAll(/<td[^>]*\sdata-date="[^>]*>/g)]
    .flatMap(([tag]) => {
      const date = /data-date="(\d{4}-\d{2}-\d{2})"/.exec(tag)?.[1];
      const id = /\sid="([^"]+)"/.exec(tag)?.[1];
      const level = /data-level="([0-4])"/.exec(tag)?.[1];
      const count = id ? counts.get(id) : undefined;
      return date && level && count !== undefined ? [{ date, count, level: Number(level) }] : [];
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** Groups date-ordered days into calendar columns that start on Sunday. */
export function toWeeks<T extends { date: string }>(days: readonly T[]): T[][] {
  return days.reduce<T[][]>((weeks, day) => {
    const startsWeek = weeks.length === 0 || new Date(`${day.date}T00:00:00Z`).getUTCDay() === 0;
    return startsWeek ? [...weeks, [day]] : [...weeks.slice(0, -1), [...(weeks.at(-1) ?? []), day]];
  }, []);
}
