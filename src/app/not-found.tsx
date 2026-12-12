import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BODY, CAPTION, SECTION_TITLE, TITLE_ACCENT } from "@/lib/typography";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--story-act-blue)]";
const PILL = `group inline-flex min-h-11 items-center gap-2.5 rounded-full border-2 border-[#929292] py-1 pl-5 pr-1 text-sm font-medium ${FOCUS}`;
const PILL_ICON = "flex h-8 w-8 items-center justify-center rounded-full transition-transform group-hover:rotate-45 motion-reduce:transition-none";

/** Shown for any address that does not exist. Same sky, islands and buttons as the home page hero. */
export default function NotFound() {
  return (
    <main className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-white px-5 py-28 text-center">
      <Image src="/Home/hero-bg-sky.webp" alt="" fill priority sizes="100vw" className="object-cover opacity-75" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-b from-transparent to-white" />
      <Image src="/characters/island-640.webp" alt="" width={160} height={160} sizes="160px" className="lost-float pointer-events-none absolute left-[6%] top-[22%] hidden h-auto w-32 md:block" />
      <Image src="/characters/island-640.webp" alt="" width={112} height={112} sizes="112px" className="lost-float pointer-events-none absolute right-[8%] top-[16%] w-20 [animation-delay:-3s] md:w-28" />

      <Image src="/characters/butterfly-orange.webp" alt="" width={32} height={32} className="butterfly-wander-a pointer-events-none absolute left-[18%] top-[48%] h-auto w-7" />
      <Image src="/characters/butterfly-yellow.webp" alt="" width={28} height={28} className="butterfly-wander-b pointer-events-none absolute right-[18%] top-[56%] h-auto w-6" />

      <div className="lost-rise relative flex max-w-xl flex-col items-center gap-5">
        <span>
          <Image src="/characters/abin-head-320.webp" alt="" width={112} height={112} sizes="112px" priority className="lost-look h-24 w-auto md:h-28" />
        </span>
        <p className={`${CAPTION} text-black/55`}>Error 404</p>
        <h1 className={SECTION_TITLE}>
          This page is <span className={TITLE_ACCENT}>missing</span>
        </h1>
        <p className={BODY}>The link may be old, or the address has a typo. Let&rsquo;s get you back.</p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <Link href="/" className={`btn-liquid-primary text-white ${PILL}`}>
            Back to home
            <span className={`${PILL_ICON} bg-white`}>
              <ArrowUpRight aria-hidden className="h-4 w-4 text-[var(--story-act-blue)]" />
            </span>
          </Link>
          <Link href="/#projects" className={`bg-white text-black ${PILL}`}>
            View my work
            <span className={`${PILL_ICON} bg-neutral-100`}>
              <ArrowUpRight aria-hidden className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </div>
    </main>
  );
}
