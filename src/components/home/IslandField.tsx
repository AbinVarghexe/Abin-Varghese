import FloatingIsland from './FloatingIsland';

/**
 * Islands scattered down the edges of the home page (below the hero, which
 * has its own). They sit at the far left/right so they never cover text, and
 * most are hidden on phones. Positions are percentages of the page height.
 */
export default function IslandField() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-30 overflow-clip">
      <FloatingIsland className="left-[1.5%] top-[19%] hidden w-[92px] md:block lg:w-[130px]" parallax={-0.07} delay={0.2} duration={6.5} tilt={-4} />
      <FloatingIsland className="right-[1.5%] top-[31%] w-[72px] md:w-[110px] lg:w-[150px]" parallax={0.05} flip delay={0.6} duration={7.5} amplitude={12} tilt={5} />
      <FloatingIsland className="left-[2%] top-[46%] hidden w-[84px] md:block lg:w-[120px]" parallax={-0.04} flip delay={1} duration={7} tilt={3} />
      <FloatingIsland className="right-[2%] top-[58%] hidden w-[88px] md:block lg:w-[128px]" parallax={0.08} delay={0.4} duration={6} amplitude={9} tilt={-3} />
      <FloatingIsland className="left-[1.5%] top-[72%] w-[66px] md:w-[104px] lg:w-[140px]" parallax={-0.06} delay={0.8} duration={8} amplitude={12} tilt={4} />
      <FloatingIsland className="right-[2%] top-[86%] hidden w-[90px] md:block lg:w-[124px]" parallax={0.05} flip delay={0.3} duration={6.8} tilt={-5} />
    </div>
  );
}
