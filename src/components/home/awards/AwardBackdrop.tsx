'use client';

import { motion, useReducedMotion } from 'framer-motion';

/** Faint constellation and drifting sparkles behind the award cards. */
const sparkleConfigs = [
  { x: "12%", y: "18%", duration: 7.4, delay: 0.6 },
  { x: "22%", y: "66%", duration: 9.1, delay: 1.4 },
  { x: "33%", y: "32%", duration: 8.2, delay: 2.2 },
  { x: "48%", y: "74%", duration: 10.3, delay: 0.9 },
  { x: "58%", y: "20%", duration: 7.8, delay: 3.1 },
  { x: "71%", y: "52%", duration: 11.2, delay: 2.7 },
  { x: "82%", y: "24%", duration: 8.6, delay: 4.1 },
  { x: "90%", y: "68%", duration: 9.7, delay: 1.9 },
];

export default function AwardBackdrop() {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) return null;

  const starsList = [
    { x: 100, y: 150, size: 2, connects: [1, 2] },
    { x: 300, y: 220, size: 3, connects: [2, 3] },
    { x: 220, y: 400, size: 2, connects: [0, 3] },
    { x: 150, y: 550, size: 3, connects: [1, 4] },
    { x: 450, y: 320, size: 2, connects: [] },
    { x: 800, y: 180, size: 3, connects: [6, 7] },
    { x: 1050, y: 120, size: 2, connects: [7, 8] },
    { x: 950, y: 350, size: 3, connects: [5, 8] },
    { x: 1100, y: 500, size: 2, connects: [6, 9] },
    { x: 850, y: 650, size: 2, connects: [7, 5] },
  ];

  return (
    <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden select-none opacity-40">
      <svg className="absolute w-full h-full" viewBox="0 0 1200 800" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <filter id="starGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>
        
        {/* Constellation Network */}
        {starsList.map((star, i) => (
          <g key={`star-group-${i}`}>
            {star.connects.map((neighborIdx) => (
              <motion.line
                key={`line-${i}-${neighborIdx}`}
                x1={star.x}
                y1={star.y}
                x2={starsList[neighborIdx].x}
                y2={starsList[neighborIdx].y}
                stroke="var(--story-act-blue)"
                strokeWidth="0.5"
                strokeOpacity="0.2"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: [0, 0.3, 0] }}
                transition={{ duration: 6, repeat: Infinity, delay: i * 0.4, ease: "easeInOut" }}
              />
            ))}
            <motion.circle
              cx={star.x}
              cy={star.y}
              r={star.size}
              fill="var(--story-act-blue)"
              filter="url(#starGlow)"
              animate={{ opacity: [0.3, 0.8, 0.3], scale: [1, 1.25, 1] }}
              transition={{ duration: 4 + (i % 3), repeat: Infinity, delay: i * 0.3 }}
            />
          </g>
        ))}
      </svg>
      
      {/* Floating Sparkle Particles */}
      <div className="absolute inset-0">
        {sparkleConfigs.map((sparkle, i) => (
          <motion.div
            key={`sparkle-${i}`}
            className="absolute"
            initial={{ x: sparkle.x, y: sparkle.y, opacity: 0 }}
            animate={{ y: [null, '-15%'], opacity: [0, 0.4, 0], scale: [0.5, 1, 0.5] }}
            transition={{ duration: sparkle.duration, repeat: Infinity, delay: sparkle.delay }}
          >
            <div className="w-1 h-1 bg-[var(--home-color-brand-soft)] rounded-full blur-[1px]" />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
