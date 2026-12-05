import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import "@/styles/globals.css";
import { PersonSchema, WebSiteSchema } from "@/seo/schema";
import { metadata as seoMetadata, viewport } from "@/seo/metadata";
import { getSiteCopyContent } from "@/lib/site-copy-content";
import { Toaster } from "sonner";
import ClientLayoutWrapper from "@/components/common/ClientLayoutWrapper";
import { Analytics } from "@vercel/analytics/next";
import GoogleAnalytics from "@/components/common/GoogleAnalytics";
import { Agentation } from "agentation";

// ── Typography (Single Unified Font) ────────────────────────────
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  axes: ["opsz"],
});

const poppins = Poppins({
  weight: ["300", "400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-poppins",
  display: "swap",
  preload: true,
});

export const metadata: Metadata = seoMetadata;
export { viewport };

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const siteCopy = await getSiteCopyContent();
  const name = siteCopy.seoSiteName.replace(" Portfolio", "").trim();

  return (
    <html lang="en-IN" className={inter.variable}>
      <head>
        <link rel="dns-prefetch" href="https://opengraph.githubassets.com" />
        <link rel="dns-prefetch" href="https://raw.githubusercontent.com" />
      </head>
      <body
        className={`${poppins.variable} ${poppins.className} antialiased select-none`}
      >
        <WebSiteSchema
          name={siteCopy.seoSiteName}
          alternateName={[name, "Abin Varghese Dev"]}
          description={siteCopy.seoDescription}
        />
        <PersonSchema
          name={name}
          jobTitle={siteCopy.seoJobTitle}
          description={siteCopy.seoDescription}
          employer={siteCopy.seoEmployer}
          education={siteCopy.seoEducation}
          phone={siteCopy.seoPhone}
          email={siteCopy.footerEmail}
          knowsAbout={siteCopy.seoKnowsAbout}
          knowsLanguage={siteCopy.seoKnowsLanguage}
          profileImage={siteCopy.seoProfileImage}
          socialProfiles={[
            "https://www.linkedin.com/in/toabinvarghese",
            "https://github.com/AbinVarghexe",
            "https://www.behance.net/toabinvarghese",
          ]}
        />
        <Toaster position="top-right" richColors closeButton />

        <ClientLayoutWrapper>{children}</ClientLayoutWrapper>
        <Analytics />
        <GoogleAnalytics />
        {process.env.NODE_ENV === "development" && <Agentation />}
      </body>
    </html>
  );
}
