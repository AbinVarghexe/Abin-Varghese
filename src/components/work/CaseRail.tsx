"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CaseSection {
  id: string;
  label: string;
}

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--story-act-blue)]";

/** The section nearest the top third of the screen is the one being read. */
function useActiveSection(sections: readonly CaseSection[]): string | undefined {
  const [active, setActive] = useState(sections[0]?.id);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const seen = entries.find((entry) => entry.isIntersecting);
        if (seen) setActive(seen.target.id);
      },
      { rootMargin: "-30% 0px -65% 0px" },
    );
    for (const { id } of sections) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [sections]);
  return active;
}

/** Back button, always in reach while reading; wide screens add the page's sections under it in the left margin. */
export default function CaseRail({ sections }: { sections: readonly CaseSection[] }) {
  const active = useActiveSection(sections);
  return (
    <div className="sticky top-0 z-30 h-0 px-4 md:px-6 xl:absolute xl:inset-y-0 xl:left-0 xl:h-auto">
      <div className="flex flex-col items-start gap-8 pt-[max(1rem,env(safe-area-inset-top))] md:pt-24 xl:sticky xl:top-0 xl:pb-24">
        <Link href="/#design" className={cn("inline-flex min-h-11 items-center gap-1 rounded-full border border-black/10 bg-white/85 pl-3 pr-4 text-sm font-medium text-black shadow-sm backdrop-blur-md transition-transform active:scale-95 hover:bg-[var(--story-act-canvas)]", FOCUS)}>
          <ChevronLeft aria-hidden className="h-4 w-4" /> Back
        </Link>
        <nav aria-label="On this page" className="hidden xl:block">
          <ul className="flex flex-col">
            {sections.map(({ id, label }) => (
              <li key={id}>
                <a href={`#${id}`} aria-current={active === id ? "location" : undefined} className={cn("inline-block py-1 text-[15px] transition-colors hover:text-black", active === id ? "text-black" : "text-black/50", FOCUS)}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
