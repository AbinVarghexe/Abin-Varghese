"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { AgentAction } from "@/lib/agent/tools";
import { useJarvisStore } from "@/store/useJarvisStore";

interface AgentProjectCardProps {
  project: Extract<AgentAction, { type: "show_project" }>;
  /** A project on its own gets a full-width cover; in a list it gets a thumbnail. */
  isLarge: boolean;
}

/** Hosts next.config.ts allows. Anything else, and SVGs, load as they are. */
const RESIZABLE = /^https:\/\/(?:[\w-]+\.supabase\.co\/storage\/|(?:raw\.githubusercontent|github)\.com\/)(?!.*\.svg)/i;

function Cover({ src, isLarge }: { src: string; isLarge: boolean }) {
  const [hasFailed, setHasFailed] = useState(false);
  if (hasFailed) return null;
  return (
    <span className={`relative block shrink-0 overflow-hidden bg-[#eef1ff] ${isLarge ? "aspect-video w-full" : "h-16 w-24 rounded-2xl"}`}>
      <Image
        src={src}
        alt=""
        fill
        sizes={isLarge ? "400px" : "96px"}
        unoptimized={!RESIZABLE.test(src)}
        onError={() => setHasFailed(true)}
        className="object-cover object-top transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
      />
    </span>
  );
}

export default function AgentProjectCard({ project, isLarge }: AgentProjectCardProps) {
  const closeJarvis = useJarvisStore((state) => state.closeJarvis);
  const { title, summary, url, image, tags } = project;
  return (
    <Link
      href={url}
      onClick={closeJarvis}
      className={`group flex overflow-hidden rounded-3xl border border-black/[0.07] bg-[#f5f7ff] transition-colors hover:border-[#0020d7]/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0020d7] ${isLarge ? "flex-col" : "items-center gap-3 p-3"}`}
    >
      {image ? <Cover src={image} isLarge={isLarge} /> : null}
      <span className={`flex min-w-0 flex-1 items-start justify-between gap-3 ${isLarge ? "p-4" : ""}`}>
        <span className="min-w-0">
          <span className="block text-base font-medium text-neutral-900">{title}</span>
          {summary ? <span className={`mt-1 text-sm leading-relaxed text-neutral-600 ${isLarge ? "block" : "line-clamp-2"}`}>{summary}</span> : null}
          {tags?.length && (isLarge || !summary) ? <span className="mt-1.5 block text-xs text-neutral-500">{tags.join(" · ")}</span> : null}
        </span>
        <ArrowUpRight size={16} className="mt-1 shrink-0 text-neutral-400 transition-colors group-hover:text-[#0020d7]" aria-hidden />
      </span>
    </Link>
  );
}
