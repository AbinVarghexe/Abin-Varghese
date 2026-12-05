"use client";

import { useEffect } from "react";
import { playUiSound } from "@/lib/ui-sound";

const CLICK_TARGETS = "a, button, [role='button']";
const HOVER_TARGETS = "[data-sound-hover]";

/**
 * One delegated listener for the whole site: a soft "pop" on clicks and a
 * "tick" when the pointer enters anything marked `data-sound-hover`.
 * playUiSound is a no-op until the visitor turns sounds on.
 */
export default function UiSoundBridge(): null {
  useEffect(() => {
    let lastHover: Element | null = null;

    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (target?.closest(CLICK_TARGETS)) playUiSound("pop");
    };

    const onPointerOver = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const hovered = (event.target as Element | null)?.closest(HOVER_TARGETS) ?? null;
      if (hovered && hovered !== lastHover) playUiSound("tick");
      lastHover = hovered;
    };

    document.addEventListener("click", onClick, { capture: true });
    document.addEventListener("pointerover", onPointerOver, { passive: true });
    return () => {
      document.removeEventListener("click", onClick, { capture: true });
      document.removeEventListener("pointerover", onPointerOver);
    };
  }, []);

  return null;
}
