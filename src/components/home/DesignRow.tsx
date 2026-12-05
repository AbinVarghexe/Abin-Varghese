"use client";

import Link from "next/link";
import { MotionConfig, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { FramedArtwork, type ArtworkSource } from "@/components/work/Artwork";
import { cn } from "@/lib/utils";

export interface DesignRowItem {
  id: string;
  label: string;
  title: string;
  description: string;
  year?: string;
  href: string;
  linkLabel: string;
  external: boolean;
  image?: ArtworkSource;
  images?: ArtworkSource[];
}

/** The text link stretches over the whole row, so the picture is clickable too. */
const LINK = cn("font-mono uppercase tracking-[0.14em] inline-flex min-h-9 items-center gap-1.5 text-[10px] text-black after:absolute after:inset-0 group-hover:text-[var(--story-act-blue)] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-[var(--story-act-blue)] md:min-h-11 md:gap-2 md:text-[11px]");
const EASE = [0.22, 1, 0.36, 1] as const;

/** A full-width row under a hairline: picture on the left; label, year, name, summary and link beside it. */
export default function DesignRow({ item, onHover }: { item: DesignRowItem; onHover?: () => void }) {
  const link = (
    <>
      {item.linkLabel} <ArrowUpRight aria-hidden className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </>
  );
  return (
    <li
      onMouseEnter={onHover}
      className="group relative border-b border-r border-black/10 bg-white p-5 transition-colors duration-200 hover:bg-neutral-50/70 md:p-8"
    >
      <MotionConfig reducedMotion="user">
        <div className="grid items-start gap-5 lg:grid-cols-12 lg:items-center lg:gap-10">
          {item.image ? (
            <motion.span
              initial={{ opacity: 0, y: 26, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65, ease: EASE }}
              className="relative block aspect-video overflow-hidden rounded-none border border-black/10 bg-[var(--story-act-canvas)] lg:col-span-6"
            >
              <FramedArtwork image={item.image} sizes="(max-width: 1024px) 100vw, 520px" className="scale-[1.04] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.08] motion-reduce:transform-none motion-reduce:transition-none" />
            </motion.span>
          ) : null}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
            className="flex flex-col items-start gap-2 md:gap-3 lg:col-span-6"
          >
            <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-black/55 md:text-[11px]">{item.year ? `${item.label} · ${item.year}` : item.label}</p>
            <h3 className="text-balance text-base font-semibold text-black transition-colors duration-200 group-hover:text-[var(--story-act-blue)] md:text-2xl">{item.title}</h3>
            <p className="max-w-[28rem] text-pretty text-[12.5px] leading-relaxed text-black/80 md:text-lg">{item.description}</p>
            {item.external ? (
              <a href={item.href} target="_blank" rel="noopener noreferrer" className={LINK}>{link}</a>
            ) : (
              <Link href={item.href} className={LINK}>{link}</Link>
            )}
          </motion.div>
        </div>
      </MotionConfig>
    </li>
  );
}
