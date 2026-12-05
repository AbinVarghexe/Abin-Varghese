'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';

interface LogoCarouselProps {
  logos: string[];
  showTitle?: boolean;
  className?: string;
}

/**
 * Infinite logo marquee.
 *
 * Two copies of the icon list + `translateX(-50%)` = perfectly seamless loop.
 * Driven by a CSS animation (compositor-thread, battery-friendly) with a real
 * `animation-play-state: paused` on hover — the previous framer-motion
 * `animationPlayState` approach never paused and the 3-copy × -50% math made
 * the loop jump once per cycle.
 */
export default function LogoCarousel({ logos, showTitle = true, className = "" }: LogoCarouselProps) {
  if (logos.length === 0) return null;

  // Exactly 2 copies → -50% is one full list length → seamless wrap.
  const displayLogos = [...logos, ...logos];
  // Base the loop duration on content width so speed stays consistent
  // regardless of how many logos the admin panel adds.
  const durationSeconds = Math.max(18, logos.length * 2.4);

  return (
    <div className={`relative w-full ${showTitle ? "py-12 md:py-16" : "py-0"} overflow-hidden ${className}`}>

      <div className="flex flex-col items-center gap-8">
        {showTitle && (
          <div className="text-center">
            <p className="text-xs font-mono text-slate-400 uppercase tracking-[0.2em]">Trusted by Forward-Thinking Brands</p>
          </div>
        )}

        <div
          className="flex w-full group/carousel"
          style={{
            maskImage: 'linear-gradient(90deg, transparent, black 20%, black 80%, transparent)',
            WebkitMaskImage: 'linear-gradient(90deg, transparent, black 20%, black 80%, transparent)',
          }}
        >
          <div
            className="flex items-center whitespace-nowrap px-12 will-change-transform logo-marquee__track"
            style={{
              animationDuration: `${durationSeconds}s`,
              ['--logo-marquee-shift' as string]: '-50%',
            }}
          >
            {displayLogos.map((logo, index) => (
              <motion.div
                key={`${logo}-${index}`}
                className="relative h-10 w-32 md:h-15 md:w-48 flex items-center justify-center shrink-0 opacity-100 brightness-0 invert transition-all duration-500 ease-in-out cursor-pointer group"
                whileHover={{ scale: 1.05, y: -2 }}
              >
                <Image
                  src={logo}
                  alt={`Partner Logo ${index + 1}`}
                  fill
                  sizes="(max-width: 768px) 128px, 192px"
                  className="object-contain drop-shadow-md group-hover:drop-shadow-xl transition-all duration-500"
                />
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes logo-marquee {
          from { transform: translateX(0); }
          to   { transform: translateX(var(--logo-marquee-shift, -50%)); }
        }
        .logo-marquee__track {
          animation-name: logo-marquee;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }
        /* Real hover pause — CSS play-state works where framer overrides didn't */
        .group\\/carousel:hover .logo-marquee__track {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .logo-marquee__track { animation: none; }
        }
      `}</style>
    </div>
  );
}
