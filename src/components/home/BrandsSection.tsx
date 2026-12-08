"use client";

import { memo } from "react";
import AnimatedCharacter from "@/components/characters/AnimatedCharacter";
import LogoCarousel from "./LogoCarousel";

import { homeContentDefaults } from "@/lib/home-content-defaults";

interface BrandsSectionProps {
  logos?: string[];
}

const BrandsSection = ({ logos }: BrandsSectionProps) => {
  // Filter out any default placeholder company-x.png images
  const validLogos = logos?.filter(logo => !logo.includes('company-'));
  const displayLogos = validLogos && validLogos.length > 0 ? validLogos : homeContentDefaults.scrollingLogos;

  return (
    <section className="relative z-20 w-full px-4 md:px-8 lg:px-16 py-8">
      <div
        className="relative w-full rounded-[32px] px-6 md:px-12 pt-6 md:pt-16 pb-14 md:pb-20 overflow-hidden z-20 border-[3px] md:border-[5px] border-[#C4C4C4]"
        style={{
          background: "linear-gradient(180deg, rgba(125,163,246,0.85) 0%, rgba(0,32,215,0.85) 100%)",
          backdropFilter: 'blur(8px)',
        }}
      >
        <div
          className="absolute inset-0 pointer-events-none opacity-40"
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(255,255,255,0.5) 1.5px, transparent 2px),
              linear-gradient(to bottom, rgba(255,255,255,0.5) 1.5px, transparent 2px)
            `,
            backgroundSize: "80px 80px",
          }}
        />

        {/* Character (replaces the top-left icon.svg) */}
        <div className="absolute top-4 left-4 w-16 md:top-6 md:left-8 md:w-28 pointer-events-none">
          <AnimatedCharacter src="/characters/abin-portrait-256.webp" alt="" width={256} height={270} sizes="112px" shadow={false} />
        </div>

        <div className="absolute top-0 right-0 w-32 h-32 md:w-48 md:h-48 pointer-events-none opacity-30">
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <path
              d="M50 0 C50 30, 30 50, 0 50 C30 50, 50 70, 50 100 C50 70, 70 50, 100 50 C70 50, 50 30, 50 0"
              fill="currentColor"
              className="text-black/20"
            />
          </svg>
        </div>

        {/* Character (replaces the bottom-right icon.svg) */}
        <div className="absolute -bottom-2 right-4 w-20 md:right-10 md:w-32 pointer-events-none">
          <AnimatedCharacter src="/characters/abin-full-560.webp" alt="" width={337} height={560} sizes="128px" shadow={false} />
        </div>

        <div className="text-center mb-12 relative z-10">
          <h2 className="text-2xl md:text-4xl lg:text-[40px] font-bold text-white flex flex-row items-center justify-center gap-2 md:gap-6">
            <span className="text-3xl md:text-5xl lg:text-6xl font-light">✧</span>
            <div className="flex items-center gap-2">
              <span className="text-white">Brands &</span>
              <span className="text-black">Companies</span>
            </div>
            <span className="text-3xl md:text-5xl lg:text-6xl font-light">✧</span>
          </h2>
          <p className="text-white/80 text-sm md:text-base mt-4 max-w-lg mx-auto font-normal leading-relaxed text-center">
            Trusted Collaborations
          </p>
        </div>

        <div className="relative z-10 mt-14 md:mt-12">
          <LogoCarousel logos={displayLogos} showTitle={false} />
        </div>
      </div>
    </section>
  );
};

export default memo(BrandsSection);
