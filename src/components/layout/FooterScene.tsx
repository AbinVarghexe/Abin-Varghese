import Image from "next/image";

/**
 * Sky, the giant name, and grass hills in front of it. Everything is sized from
 * the container width (cqw) so the hills cross the letters at the same height on any screen.
 */
export default function FooterScene({ wordmark }: { wordmark: string }) {
  return (
    <div aria-hidden className="pointer-events-none relative w-full select-none [container-type:inline-size]">
      <div className="relative h-[max(37cqw,190px)]">
        <svg viewBox="0 0 1000 350" className="absolute bottom-[max(13cqw,72px)] left-1/2 w-[64cqw] min-w-[260px] -translate-x-1/2 overflow-visible">
          <defs>
            <linearGradient id="footer-wordmark" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0.45" stopColor="#ffffff" />
              <stop offset="1" stopColor="#e4f4ee" />
            </linearGradient>
          </defs>
          <text x="0" y="340" textLength="1000" lengthAdjust="spacingAndGlyphs" fill="url(#footer-wordmark)" className="font-sans font-semibold tracking-[-0.04em]" fontSize="455">
            {wordmark}
          </text>
        </svg>
        <div className="absolute inset-x-0 bottom-0 h-[max(22.5cqw,128px)]">
          <Image src="/footer/hills.webp" alt="" fill sizes="(max-width: 640px) 160vw, 100vw" className="object-cover object-bottom" />
        </div>
      </div>
      {/* Phones: the dock floats here, so the grass carries on (mirrored, for a seamless join) instead of leaving sky. */}
      <div className="relative -mt-px h-20 overflow-hidden md:hidden">
        <div className="absolute inset-x-0 top-0 h-[max(22.5cqw,128px)] -scale-y-100">
          <Image src="/footer/hills.webp" alt="" fill sizes="(max-width: 640px) 160vw, 100vw" className="object-cover object-bottom" />
        </div>
      </div>
    </div>
  );
}
