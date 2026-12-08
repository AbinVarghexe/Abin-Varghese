/**
 * Strict allowlist for external profile and API URLs the agent or sync
 * pipelines may access. Pure and dependency-free for unit testing.
 */

export const ALLOWED_EXTERNAL_URLS: readonly string[] = [
  "https://github.com/AbinVarghexe",
  "https://api.github.com/users/AbinVarghexe",
  "https://api.github.com/repos/AbinVarghexe",
  "https://www.linkedin.com/in/toabinvarghese",
  "https://www.instagram.com/abeeeein",
  "https://cal.com/abinvarghese",
];

function trimTrailingSlashes(pathname: string): string {
  return pathname.replace(/\/+$/, "") || "/";
}

function matchesAllowlistEntry(candidate: URL, allowedRaw: string): boolean {
  let base: URL;
  try {
    base = new URL(allowedRaw);
  } catch {
    return false;
  }

  if (base.protocol !== "https:") return false;
  if (candidate.hostname !== base.hostname) return false;

  const candidatePath = trimTrailingSlashes(candidate.pathname);
  const basePath = trimTrailingSlashes(base.pathname);

  if (basePath === "/") return true;
  return candidatePath === basePath || candidatePath.startsWith(`${basePath}/`);
}

/**
 * Returns true only when `rawUrl` is an HTTPS URL (no credentials, no custom
 * port) whose host and path match an entry in `allowlist` on a segment boundary.
 */
export function isAllowedExternalUrl(
  rawUrl: string,
  allowlist: readonly string[] = ALLOWED_EXTERNAL_URLS
): boolean {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return false;
  }

  if (parsed.protocol !== "https:") return false;
  if (parsed.username !== "" || parsed.password !== "") return false;
  if (parsed.port !== "") return false;

  return allowlist.some((entry) => matchesAllowlistEntry(parsed, entry));
}

/** Validates `rawUrl` against the allowlist and returns the parsed `URL`. */
export function assertAllowedExternalUrl(
  rawUrl: string,
  allowlist: readonly string[] = ALLOWED_EXTERNAL_URLS
): URL {
  if (!isAllowedExternalUrl(rawUrl, allowlist)) {
    throw new Error(`Blocked external URL not in allowlist: ${rawUrl}`);
  }
  return new URL(rawUrl);
}

const MAX_REDIRECTS = 3;

/**
 * Server-side fetch wrapper that enforces `isAllowedExternalUrl` on the
 * initial URL and on every HTTP redirect target.
 */
export async function fetchAllowedExternalUrl(
  rawUrl: string,
  init: RequestInit = {},
  allowlist: readonly string[] = ALLOWED_EXTERNAL_URLS
): Promise<Response> {
  let currentUrl = assertAllowedExternalUrl(rawUrl, allowlist).toString();

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const response = await fetch(currentUrl, { ...init, redirect: "manual" });
    if (response.status < 300 || response.status >= 400) {
      return response;
    }

    const location = response.headers.get("location");
    if (!location) return response;

    const nextUrl = new URL(location, currentUrl).toString();
    currentUrl = assertAllowedExternalUrl(nextUrl, allowlist).toString();
  }

  throw new Error(`Too many redirects while fetching allowlisted URL: ${rawUrl}`);
}
