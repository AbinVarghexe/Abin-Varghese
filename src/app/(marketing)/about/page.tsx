import type { Metadata } from "next";
import ScrapbookHero from "@/components/about/ScrapbookHero";
import ProfileRecord from "@/components/about/ProfileRecord";
import DeskBookSection from "@/components/about/DeskBookSection";
import TelevisionSection from "@/components/about/TypewriterSection";
import { getAboutContent } from "@/lib/site-content";
import { getSiteCopyContent } from "@/lib/site-copy-content";
import { createPageMetadata } from "@/seo/page-metadata";
import { PROFILE_FAQ } from "@/lib/profile";
import { BreadcrumbSchema, FaqSchema, ProfilePageSchema } from "@/seo/schema";

export const revalidate = 60;

export const metadata: Metadata = createPageMetadata({
  title: "About Abin Varghese | Front-End Developer & UI/UX Designer",
  description:
    "Discover the story of Abin Varghese — a self-driven front-end developer and UI/UX designer from Kerala, India, studying at Amal Jyothi College of Engineering. Expert in React, Next.js, Figma, and Tailwind CSS.",
  path: "/about",
  keywords: [
    "Abin Varghese about",
    "Front-End Developer Kerala",
    "Amal Jyothi College of Engineering",
    "UI/UX Designer India",
    "React developer background",
    "Figma designer portfolio",
    "Next.js developer Kerala",
    "Abin Varghese experience and certifications",
  ],
});

export default async function AboutPage() {
  const aboutContent = await getAboutContent();
  const siteCopy = await getSiteCopyContent();

  return (
    <main
      className="relative min-h-screen overflow-hidden bg-[#f4f1eb]"
      style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.85\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\' opacity=\'0.06\'/%3E%3C/svg%3E")', backgroundSize: '100px 100px' }}
    >
      <h1 className="sr-only">About Abin Varghese, front-end developer and UI/UX designer</h1>
      <ProfilePageSchema path="/about" />
      <FaqSchema items={PROFILE_FAQ} />
      <BreadcrumbSchema items={[{ name: "Home", path: "/" }, { name: "About", path: "/about" }]} />
      <ScrapbookHero
        content={aboutContent}
        copy={{
          aboutStickyNote: siteCopy.aboutStickyNote,
          aboutLowerRightNote: siteCopy.aboutLowerRightNote,
          aboutFooterTag: siteCopy.aboutFooterTag,
        }}
      />
      <DeskBookSection
        copy={{
          aboutIntroTitle: siteCopy.aboutIntroTitle,
          aboutIntroBody: siteCopy.aboutIntroBody,
          aboutBookImage: siteCopy.aboutBookImage,
          aboutTimelineTitle: siteCopy.aboutTimelineTitle,
          aboutTimelineEntries: siteCopy.aboutTimelineEntries,
          homeReviewsItems: siteCopy.homeReviewsItems,
          aboutResumeUrl: siteCopy.aboutResumeUrl,
          aboutDesignResumeUrl: siteCopy.aboutDesignResumeUrl,
        }}
      />
      <div className="relative z-20 -mt-28">
        <TelevisionSection quote={siteCopy.aboutTypewriterQuote} />
      </div>
      <ProfileRecord />
    </main>
  );
}
