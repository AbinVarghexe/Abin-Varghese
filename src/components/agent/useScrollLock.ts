import { useEffect } from "react";

/** Below Tailwind's `sm` the agent is a sheet over the page; above it the page stays usable. */
const SHEET_QUERY = "(max-width: 639px)";

/** Stops the page behind the agent sheet from scrolling on phones. */
export function useScrollLock(isLocked: boolean): void {
  useEffect(() => {
    if (!isLocked) return;
    const query = window.matchMedia(SHEET_QUERY);
    const targets = [document.documentElement, document.body];
    const previous = targets.map((el) => el.style.overflow);
    const apply = () => {
      targets.forEach((el, index) => {
        el.style.overflow = query.matches ? "hidden" : previous[index];
      });
    };
    apply();
    query.addEventListener("change", apply);
    return () => {
      query.removeEventListener("change", apply);
      targets.forEach((el, index) => {
        el.style.overflow = previous[index];
      });
    };
  }, [isLocked]);
}
