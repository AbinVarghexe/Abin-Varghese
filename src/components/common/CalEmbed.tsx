"use client";

import { useEffect } from "react";

export default function CalEmbed() {
  useEffect(() => {
    // Defer loading heavy third-party calendar widget until browser is idle
    const loadCal = async () => {
      try {
        const { getCalApi } = await import("@calcom/embed-react");
        const cal = await getCalApi();
        cal("ui", {
          theme: "light",
          styles: { branding: { brandColor: "#000000" } },
          hideEventTypeDetails: false,
        });
      } catch {
        // non-blocking
      }
    };

    if (typeof window !== "undefined") {
      const idleWindow = window as Window & { requestIdleCallback?: (cb: () => void) => void };
      if (idleWindow.requestIdleCallback) {
        idleWindow.requestIdleCallback(() => setTimeout(loadCal, 1200));
      } else {
        setTimeout(loadCal, 2000);
      }
    }
  }, []);

  return null;
}
