import Link from "next/link";
import type { ReactNode } from "react";

interface SectionBodyProps {
  /** Mono caption, e.g. "02 · Toolbox". */
  label: string;
  heading: string;
  children: ReactNode;
}

/** Shared content wrapper that follows each SectionIntro. */
export function SectionBody({ label, heading, children }: SectionBodyProps) {
  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 py-16 md:px-8 md:py-24 lg:px-20">
      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-black/55">{label}</p>
      <h3 className="mt-3 max-w-[22ch] text-balance text-4xl font-semibold tracking-tight md:text-5xl">{heading}</h3>
      <div className="mt-10 md:mt-14">{children}</div>
    </div>
  );
}

interface NumberedItem {
  title: string;
  text: string;
  href?: string;
}

/** Numbered editorial list (design.md: no rows of equal cards). */
export function NumberedList({ items }: { items: readonly NumberedItem[] }) {
  return (
    <ol className="divide-y divide-black/10 border-y border-black/10">
      {items.map((item, index) => (
        <li key={item.title} className="grid gap-2 py-6 md:grid-cols-[4rem_1fr_1.2fr] md:items-baseline md:gap-8">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#0020d7]">{String(index + 1).padStart(2, "0")}</span>
          <h4 className="text-xl font-semibold md:text-2xl">
            {item.href ? (
              <Link href={item.href} className="underline-offset-4 hover:text-[#0020d7] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0020d7]">
                {item.title}
              </Link>
            ) : (
              item.title
            )}
          </h4>
          <p className="text-pretty text-sm text-black/65 md:text-[15px]">{item.text}</p>
        </li>
      ))}
    </ol>
  );
}
