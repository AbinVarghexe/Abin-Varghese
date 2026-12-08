import { z } from "zod";
import { parseContributionCalendar, toWeeks, type GraphDay, type LanguageSize } from "./github-stats-math";

const REQUEST_TIMEOUT_MS = 8000;
const HEADERS = { "User-Agent": "portfolio-site" };
const MIN_DAYS = 300;

const reposSchema = z.array(
  z.object({ fork: z.boolean(), stargazers_count: z.number(), language: z.string().nullable() })
);

export interface GithubSource {
  total: number;
  weeks: GraphDay[][];
  publicRepos: number;
  stars: number;
  /** Per repository: the languages and their weight. */
  languages: LanguageSize[][];
}

async function get(url: string): Promise<Response> {
  const response = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS), cache: "no-store" });
  if (!response.ok) throw new Error(`${url} responded ${response.status}`);
  return response;
}

/**
 * Token-free source: the public contribution calendar and the public repo list.
 * Languages are weighted by each repository's main language.
 */
export async function fetchPublicSource(username: string): Promise<GithubSource> {
  const [calendar, repoList] = await Promise.all([
    get(`https://github.com/users/${username}/contributions`).then((response) => response.text()),
    get(`https://api.github.com/users/${username}/repos?per_page=100&type=owner&sort=pushed`).then((response) => response.json()),
  ]);
  const days = parseContributionCalendar(calendar);
  if (days.length < MIN_DAYS) throw new Error(`Contribution calendar could not be parsed (${days.length} days)`);
  const repos = reposSchema.parse(repoList).filter((repo) => !repo.fork);
  return {
    total: days.reduce((sum, day) => sum + day.count, 0),
    weeks: toWeeks(days),
    publicRepos: repos.length,
    stars: repos.reduce((sum, repo) => sum + repo.stargazers_count, 0),
    languages: repos.map((repo) => (repo.language ? [{ name: repo.language, size: 1 }] : [])),
  };
}
