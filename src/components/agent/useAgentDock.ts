import { useEffect } from "react";
import { useJarvisStore } from "@/store/useJarvisStore";

export function useAgentDock(isOpen: boolean, close: () => void): void {
  const openJarvis = useJarvisStore((state) => state.openJarvis);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const isShortcut = (event.ctrlKey || event.metaKey) && event.altKey && event.code === "Slash";
      if (!isShortcut) return;
      event.preventDefault();
      if (isOpen) close();
      else openJarvis();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, close, openJarvis]);
}
