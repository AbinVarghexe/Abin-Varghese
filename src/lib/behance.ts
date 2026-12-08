import { extractUrlFromEmbed } from "@/lib/utils";

/** Accepts a Behance page link, an embed link or pasted embed code, and returns the embed link. */
export function toBehanceEmbedUrl(raw: string): string {
  // Older entries kept the rest of the pasted markup after the link.
  const url = extractUrlFromEmbed(raw).split(/["'\s<>]/)[0];
  const id = url.match(/behance\.net\/(?:embed\/project|gallery)\/(\d+)/i)?.[1];
  return id ? `https://www.behance.net/embed/project/${id}?ilo0=1` : url;
}
