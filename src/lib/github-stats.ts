import { unstable_cache } from "next/cache";
import { z } from "zod";
import { getStreaks, rankLanguages, type GraphDay, type LanguageShare, type Streaks } from "./github-stats-math";
import { fetchPublicSource, type GithubSource } from "./github-stats-public";

export type { GraphDay };

export const GITHUB_USERNAME = "AbinVarghexe";
const GRAPHQL_URL = "https://api.github.com/graphql";
const REVALIDATE_SECONDS = 60 * 60;
const REQUEST_TIMEOUT_MS = 8000;
const TOP_LANGUAGES = 5;

const LEVELS = ["NONE", "FIRST_QUARTILE", "SECOND_QUARTILE", "THIRD_QUARTILE", "FOURTH_QUARTILE"] as const;

/** Repositories are limited to public, own, non-fork ones so no private names or code stats leak. */
const QUERY = `query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount contributionLevel } }
      }
    }
    repositories(first: 100, ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false, orderBy: { field: PUSHED_AT, direction: DESC }) {
      totalCount
      nodes { stargazerCount languages(first: 8, orderBy: { field: SIZE, direction: DESC }) { edges { size node { name } } } }
    }
  }
}`;

const responseSchema = z.object({
  data: z.object({
    user: z.object({
      contributionsCollection: z.object({
        contributionCalendar: z.object({
          totalContributions: z.number(),
          weeks: z.array(
            z.object({
              contributionDays: z.array(
                z.object({ date: z.string(), contributionCount: z.number(), contributionLevel: z.enum(LEVELS) })
              ),
            })
          ),
        }),
      }),
      repositories: z.object({
        totalCount: z.number(),
        nodes: z.array(
          z.object({
            stargazerCount: z.number(),
            languages: z.object({ edges: z.array(z.object({ size: z.number(), node: z.object({ name: z.string() }) })) }),
          })
        ),
      }),
    }),
  }),
});

export interface GithubStats {
  total: number;
  weeks: GraphDay[][];
  streaks: Streaks;
  publicRepos: number;
  stars: number;
  languages: LanguageShare[];
}

function toSource(payload: unknown): GithubSource {
  const { user } = responseSchema.parse(payload).data;
  const calendar = user.contributionsCollection.contributionCalendar;
  const repos = user.repositories.nodes;
  return {
    total: calendar.totalContributions,
    weeks: calendar.weeks.map((week) =>
      week.contributionDays.map((day) => ({
        date: day.date,
        count: day.contributionCount,
        level: LEVELS.indexOf(day.contributionLevel),
      }))
    ),
    publicRepos: user.repositories.totalCount,
    stars: repos.reduce((sum, repo) => sum + repo.stargazerCount, 0),
    languages: repos.map((repo) => repo.languages.edges.map((edge) => ({ name: edge.node.name, size: edge.size }))),
  };
}

async function fetchTokenSource(token: string): Promise<GithubSource> {
  const response = await fetch(GRAPHQL_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "User-Agent": "portfolio-site" },
    body: JSON.stringify({ query: QUERY, variables: { login: GITHUB_USERNAME } }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`GitHub GraphQL responded ${response.status}`);
  return toSource(await response.json());
}

/** Prefers the authenticated API and falls back to public data if the token is missing or rejected. */
async function fetchSource(): Promise<GithubSource> {
  const token = process.env.GITHUB_PERSONAL_ACCESS_TOKEN?.trim();
  if (token) {
    try {
      return await fetchTokenSource(token);
    } catch (error) {
      // The public fallback allows only 60 requests an hour, so say why it is being used.
      console.warn("[github-stats] token rejected, check GITHUB_PERSONAL_ACCESS_TOKEN:", error instanceof Error ? error.message : error);
    }
  }
  return fetchPublicSource(GITHUB_USERNAME);
}

async function fetchStats(): Promise<GithubStats> {
  const source = await fetchSource();
  return {
    ...source,
    streaks: getStreaks(source.weeks.flat()),
    languages: rankLanguages(source.languages, TOP_LANGUAGES),
  };
}

/** Failures throw inside the cache so they are retried instead of cached. */
const fetchCachedStats = unstable_cache(fetchStats, ["github-stats"], { revalidate: REVALIDATE_SECONDS });

/** Returns null when stats are unavailable, so the page never fails because of GitHub. */
export async function getGithubStats(): Promise<GithubStats | null> {
  try {
    return await fetchCachedStats();
  } catch (error) {
    // A warning, not an error: the page works without the stats, so the dev overlay stays closed.
    console.warn("[github-stats] stats unavailable:", error instanceof Error ? error.message : error);
    return null;
  }
}
