export const siteConfig = {
  name: "Abin Varghese",
  siteName: "Abin Varghese Portfolio",
  defaultTitle: "Abin Varghese | Front-End Developer & UI/UX Designer",
  description:
    "Portfolio of Abin Varghese, a front-end developer and UI/UX designer building performant Next.js experiences, modern interfaces, and conversion-focused digital products.",
  locale: "en_IN",
  creator: "Abin Varghese",
  twitterHandle: "@abin_varghese",
  /** LinkedIn, GitHub, Behance for social graph signals */
  socialProfiles: [
    "https://www.linkedin.com/in/toabinvarghese",
    "https://github.com/AbinVarghexe",
    "https://www.behance.net/toabinvarghese",
  ],
  navigation: [
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
    { name: "Projects", path: "/projects" },
    { name: "Services", path: "/services" },
    { name: "Contact", path: "/contact" },
  ],
} as const;

const CANONICAL_SITE_URL = "https://www.abinvarghese.app";

const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");

/** The apex domain redirects to www, so canonicals and the sitemap must never use it. */
export const siteUrl =
  !configuredSiteUrl || configuredSiteUrl === "https://abinvarghese.app"
    ? CANONICAL_SITE_URL
    : configuredSiteUrl;

export const defaultOgImage = `${siteUrl}/og-image.jpg`;

export function getAbsoluteUrl(path = "/") {
  return new URL(path.startsWith("/") ? path : `/${path}`, siteUrl).toString();
}
