'use client';

import {
  siteCopyDefaults,
  type PublicSiteShellContent,
  type SiteCopyContent,
} from '@/types/site-copy';

/**
 * Shared, de-duplicated `/api/site-shell` fetch for client components.
 *
 * Previously ClientLayoutWrapper, Preloader, Navbar, MobileDock and Footer
 * each fired the same `cache: 'no-store'` request on mount (3-5 duplicate
 * round-trips per page load). This module keeps a single in-flight promise
 * that every consumer shares.
 */

let sharedPromise: Promise<PublicSiteShellContent> | null = null;

export function fetchSiteShellCached(): Promise<PublicSiteShellContent> {
  if (sharedPromise) return sharedPromise;

  sharedPromise = (async () => {
    try {
      const res = await fetch('/api/site-shell', { cache: 'no-store' });
      if (!res.ok) return { siteCopy: siteCopyDefaults } as PublicSiteShellContent;
      const data = (await res.json()) as PublicSiteShellContent;
      return { ...data, siteCopy: data?.siteCopy || siteCopyDefaults };
    } catch {
      return { siteCopy: siteCopyDefaults } as PublicSiteShellContent;
    }
  })();

  // Allow retry if the request failed (e.g. offline first paint).
  sharedPromise.catch(() => {
    sharedPromise = null;
  });

  return sharedPromise;
}

/** Convenience wrapper for consumers that only need `siteCopy`. */
export async function fetchSiteCopyCached(): Promise<SiteCopyContent> {
  const shell = await fetchSiteShellCached();
  return shell.siteCopy || siteCopyDefaults;
}
