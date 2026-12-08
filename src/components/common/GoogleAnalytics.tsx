"use client";

import { useSyncExternalStore } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";

const MEASUREMENT_ID_PATTERN = /^G-[A-Z0-9]{6,}$/;
/** Public ID of the portfolio's GA4 web stream; it ships in the page source anyway. */
const DEFAULT_MEASUREMENT_ID = "G-8RBMK4GDMW";
const TRACKED_HOSTNAME = "www.abinvarghese.app";

const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || DEFAULT_MEASUREMENT_ID;
const isEnabled = process.env.NODE_ENV === "production" && MEASUREMENT_ID_PATTERN.test(measurementId);

const subscribeToNothing = (): (() => void) => () => {};
const isTrackedHost = (): boolean => window.location.hostname === TRACKED_HOSTNAME;
const isTrackedHostOnServer = (): boolean => false;

/**
 * Google Analytics 4. NEXT_PUBLIC_GA_MEASUREMENT_ID overrides the default stream.
 * Only the live domain is tracked, so local and preview builds stay out of the reports.
 * Loads when the browser is idle so it never competes with first paint, and stays
 * off the admin area. Client-side navigations are counted by GA4 enhanced measurement.
 */
export default function GoogleAnalytics(): React.ReactElement | null {
  const pathname = usePathname();
  const isLiveSite = useSyncExternalStore(subscribeToNothing, isTrackedHost, isTrackedHostOnServer);
  if (!isEnabled || !isLiveSite || pathname?.startsWith("/admin")) return null;

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`} strategy="lazyOnload" />
      <Script id="ga4-init" strategy="lazyOnload">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${measurementId}');`}
      </Script>
    </>
  );
}
