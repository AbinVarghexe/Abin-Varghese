'use client';

/**
 * Device capability helpers for battery-friendly animation decisions.
 *
 * All functions are safe to call during a client render — they never touch
 * layout (no measurement) so they do not trigger reflow.
 */

import { useEffect, useState, useSyncExternalStore } from 'react';

/** Reactive media query hook (no layout reads; listener-based). */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onStoreChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onStoreChange);
      return () => mql.removeEventListener('change', onStoreChange);
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}

/**
 * Single source of truth for the desktop breakpoint used to decide which
 * Hero3DLayer mount exists. Using a JS media query (instead of CSS-only
 * hidden/d-none) guarantees only ONE WebGL instance is ever mounted.
 */
export function useIsDesktop(): boolean {
  return useMediaQuery('(min-width: 768px)');
}

/** True while the document is visible; swaps on foreground/background. */
export function useIsTabVisible(): boolean {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const onChange = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', onChange);
    return () => document.removeEventListener('visibilitychange', onChange);
  }, []);
  return visible;
}

/** True when the user prefers reduced motion (OS-level setting). */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Heuristic low-end device detection.
 * Uses device memory, CPU cores, network budget, and mobile layout width.
 */
export function isLowEndDevice(): boolean {
  if (typeof window === 'undefined') return false;

  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean; effectiveType?: string };
  };

  if (nav.connection?.saveData) return true;
  if (nav.connection?.effectiveType === '2g' || nav.connection?.effectiveType === 'slow-2g') return true;
  // deviceMemory is capped at 8 by the spec; <=4 GB is considered low tier.
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4) return true;
  // <=4 logical cores is a weak device.
  if (typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4) return true;

  return false;
}

/** True when heavy effects (WebGL, rAF marquees, shadows) should be dialed back. */
export function shouldReduceHeavyEffects(): boolean {
  return prefersReducedMotion() || isLowEndDevice();
}

/** Convenience: only animate when motion is allowed at all. */
export function shouldSkipAnimations(): boolean {
  return prefersReducedMotion();
}

/** Sticky shouldReduceHeavyEffects() evaluated once (module scope safe for hydration). */
export function detectHeavyEffectsReduction(): boolean {
  return shouldReduceHeavyEffects();
}
