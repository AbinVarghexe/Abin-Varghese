const SUPABASE_STORAGE_PATTERN = /^https:\/\/[a-z0-9-]+\.supabase\.co\/storage\/v1\/object\//i;

/**
 * True when next/image may resize this source (local files and Supabase storage).
 * Other CMS-entered hosts are not in `images.remotePatterns` and must be passed through.
 */
export function canOptimizeImage(src: string): boolean {
  const isLocal = src.startsWith("/") && !src.startsWith("//") && !src.includes("?");
  return isLocal || SUPABASE_STORAGE_PATTERN.test(src);
}
