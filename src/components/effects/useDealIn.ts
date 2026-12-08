"use client";

import { useCallback, useEffect, useState } from "react";

/** Long enough for the last card of a staggered entrance to land. */
const SETTLE_MS = 1200;

type Phase = "waiting" | "dealing" | "settled";

/** A one-time entrance for a stack of cards: call `deal` when it scrolls into view. */
export function useDealIn() {
  const [phase, setPhase] = useState<Phase>("waiting");

  useEffect(() => {
    if (phase !== "dealing") return;
    const timer = setTimeout(() => setPhase("settled"), SETTLE_MS);
    return () => clearTimeout(timer);
  }, [phase]);

  const deal = useCallback(() => setPhase((current) => (current === "waiting" ? "dealing" : current)), []);

  // Stagger delays belong to the entrance only; later moves should answer at once
  return { isDealt: phase !== "waiting", isDealing: phase === "dealing", deal };
}
