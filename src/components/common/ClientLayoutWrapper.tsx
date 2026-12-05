"use client";

import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { MobileDock } from "@/components/common/MobileDock";
import Preloader from "@/components/layout/Preloader";
import UiSoundBridge from "@/components/story/UiSoundBridge";
import CalEmbed from "@/components/common/CalEmbed";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { PreviewProvider } from "@/lib/contexts/PreviewContext";
import { siteCopyDefaults, type SiteCopyContent } from "@/types/site-copy";
import { fetchSiteShellCached } from "@/lib/site-shell-client";
import { useIsDesktop, useIsTabVisible, prefersReducedMotion } from "@/lib/performance";

const JarvisAssistant = dynamic(() => import("@/components/ui/JarvisAssistant"), {
  ssr: false,
});

const AgentLauncher = dynamic(() => import("@/components/characters/AgentLauncher"), {
  ssr: false,
});

const FONT = {
  A: [[0, 1, 1, 0], [1, 0, 0, 1], [1, 1, 1, 1], [1, 0, 0, 1], [1, 0, 0, 1]],
  B: [[1, 1, 1, 0], [1, 0, 0, 1], [1, 1, 1, 0], [1, 0, 0, 1], [1, 1, 1, 0]],
  I: [[1, 1, 1], [0, 1, 0], [0, 1, 0], [0, 1, 0], [1, 1, 1]],
  N: [[1, 0, 0, 0, 1], [1, 1, 0, 0, 1], [1, 0, 1, 0, 1], [1, 0, 0, 1, 1], [1, 0, 0, 0, 1]],
  V: [[1, 0, 0, 0, 1], [1, 0, 0, 0, 1], [0, 1, 0, 1, 0], [0, 1, 0, 1, 0], [0, 0, 1, 0, 0]],
  R: [[1, 1, 1, 0], [1, 0, 0, 1], [1, 1, 1, 0], [1, 0, 1, 0], [1, 0, 0, 1]],
  G: [[0, 1, 1, 1], [1, 0, 0, 0], [1, 0, 1, 1], [1, 0, 0, 1], [0, 1, 1, 1]],
  H: [[1, 0, 0, 1], [1, 0, 0, 1], [1, 1, 1, 1], [1, 0, 0, 1], [1, 0, 0, 1]],
  E: [[1, 1, 1, 1], [1, 0, 0, 0], [1, 1, 1, 0], [1, 0, 0, 0], [1, 1, 1, 1]],
  S: [[0, 1, 1, 1], [1, 0, 0, 0], [0, 1, 1, 0], [0, 0, 0, 1], [1, 1, 1, 0]],
  " ": [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0]],
} as const;

const consoleMetaStyle = [
  "font-family: Menlo, Monaco, Consolas, 'Courier New', monospace",
  "font-size: 14px",
  "line-height: 1.35",
  "color: #f3f4f6",
].join(";");

export default function ClientLayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdminPath = pathname?.startsWith("/admin");
  const isAgentsPath = pathname?.startsWith("/agents");
  const isStandaloneShell = Boolean(isAdminPath || isAgentsPath);
  const [siteCopy, setSiteCopy] = useState<SiteCopyContent>(siteCopyDefaults);
  const isDesktop = useIsDesktop();
  const isTabVisible = useIsTabVisible();
  const reduceMotion = prefersReducedMotion();

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const data = await fetchSiteShellCached();
        if (mounted) setSiteCopy(data.siteCopy || siteCopyDefaults);
      } catch { /* keep defaults */ }
    }
    void load();
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (isStandaloneShell) {
      return;
    }

    const cellStyle = (background: string) => [
      `background: ${background}`,
      "padding: 1px 3px",
      "margin: 1px 0",
    ].join(";");

    const spacerStyle = "background: transparent; padding: 1px 1px;";

    const getPixelWidth = (text: string) => {
      return text
        .toUpperCase()
        .split("")
        .reduce((width, char) => width + (FONT[char as keyof typeof FONT] ?? FONT[" "])[0].length + 1, 0);
    };

    const appendCells = (count: number, style: string, formatParts: string[], styles: string[]) => {
      for (let index = 0; index < count; index += 1) {
        formatParts.push("%c  ");
        styles.push(style);
      }
    };

    const buildPixelLine = (text: string, color: string, targetWidth: number) => {
      let format = "";
      const styles: string[] = [];
      const chars = text.toUpperCase().split("");
      const textWidth = getPixelWidth(text);
      const horizontalPadding = Math.max(0, targetWidth - textWidth);
      const rightPadding = horizontalPadding;

      for (let row = 0; row < 5; row += 1) {
        const rowFormatParts: string[] = [];

        for (const char of chars) {
          const bitmap = FONT[char as keyof typeof FONT] ?? FONT[" "];

          for (const cell of bitmap[row]) {
            rowFormatParts.push("%c  ");
            styles.push([
              `background: ${cell ? color : "transparent"}`,
              "padding: 1px 3px",
              "margin: 1px 0",
            ].join(";"));
          }

          rowFormatParts.push("%c  ");
          styles.push(spacerStyle);
        }

        appendCells(rightPadding, spacerStyle, rowFormatParts, styles);
        format += `${rowFormatParts.join("")}\n`;
      }

      return { format, styles };
    };

    const printAll = (...lines: Array<{ text: string; color: string }>) => {
      let finalFormat = "";
      const finalStyles: string[] = [];
      const targetWidth = Math.max(...lines.map(({ text }) => getPixelWidth(text)));

      for (const { text, color } of lines) {
        const { format, styles } = buildPixelLine(text, color, targetWidth);
        finalFormat += `${format}\n`;
        finalStyles.push(...styles);
      }

      console.log(finalFormat, ...finalStyles);
    };

    const printConsoleBanner = () => {
      const pageName = pathname === "/" ? "home" : pathname.replace("/", "") || "home";

      console.log("%cStarting initial load...", consoleMetaStyle);
      console.log("%cStarting basic initialization...", consoleMetaStyle);
      console.log(`%cInitializing page: ${pageName}`, consoleMetaStyle);
      console.log("%cPage enter started", consoleMetaStyle);
      console.log("%cPage enter completed", consoleMetaStyle);
      console.log("%c ", consoleMetaStyle);
      printAll(
        { text: "ABIN", color: "#0020d7" },
        { text: "VARGHESE", color: "#ffffff" }
      );
      console.log("%c ", consoleMetaStyle);
      console.log("%cresize issue prevention", consoleMetaStyle);
    };

    if (document.readyState === "complete") {
      requestAnimationFrame(printConsoleBanner);
      return;
    }

    window.addEventListener("load", printConsoleBanner, { once: true });

    return () => {
      window.removeEventListener("load", printConsoleBanner);
    };
  }, [isStandaloneShell, pathname]);

  if (isStandaloneShell) {
    return <>{children}</>;
  }

  return (
    <>
      <CalEmbed />
      {/* Home opens with the sketchbook intro instead of the logo preloader */}
      {pathname === "/" ? null : <Preloader />}
      <UiSoundBridge />

      {/* Personal agent: available on every public page */}
      <JarvisAssistant />
      <AgentLauncher />

      <div className="hidden md:block select-none">
        <Navbar />
      </div>
      <div className="block md:hidden select-none">
        <MobileDock />
      </div>
      
      <PreviewProvider>
        <main className="relative w-full">
          {children}
        </main>
      </PreviewProvider>
      
      <Footer />
    </>
  );
}
