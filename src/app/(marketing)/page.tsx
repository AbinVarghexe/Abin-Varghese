// Home Page
import { RESUME_URL } from "@/lib/resume-link";
import type { Metadata } from "next";
import Image from "next/image";
import Herosection from "@/components/home/Herosection";
import AboutStatement from "@/components/home/AboutStatement";
import AboutMe from "@/components/home/AboutMe";
import IslandField from "@/components/home/IslandField";
import ScrollingBanner from "@/components/ui/ScrollingBanner";
import dynamic from "next/dynamic";
import SketchbookIntro from "@/components/story/SketchbookIntro";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import GithubStats from "@/components/home/GithubStats";
import { getGithubStats } from "@/lib/github-stats";

const RadialToolbox = dynamic(() => import("@/components/home/RadialToolbox"));
const TrustedByStrip = dynamic(() => import("@/components/home/TrustedByStrip"));
const ReviewsSection = dynamic(() => import("@/components/home/ReviewsSection"));
const ShippedProjectsShowcase = dynamic(() => import("@/components/home/ShippedProjectsShowcase"));
const DesignShowcaseSection = dynamic(() => import("@/components/home/DesignShowcaseSection"));
const HomeContactSection = dynamic(() => import("@/components/home/HomeContactSection"));
import { getHeroContent, getHomeContent, getBehanceShowcaseEmbeds } from "@/lib/site-content";
import { getSiteCopyContent } from "@/lib/site-copy-content";
import { getContactSectionSettings } from "@/lib/contact-content";
import { getAllProjects } from "@/lib/github-projects";
import { getAchievements } from "@/lib/achievements";
import type { AwardItem } from "@/components/home/ReviewsSection";
import { homeContentDefaults } from "@/lib/home-content-defaults";
import { homePageContentClass, homePageShellClass } from "@/lib/home-page-design-system";
import { createPageMetadata } from "@/seo/page-metadata";

/** Anchor wrapper for each act: offsets the jump so the desktop floating nav does not cover the start. */
const ACT_ANCHOR_CLASS = "scroll-mt-6 md:scroll-mt-28";

function parseCommaPhrases(raw: string) {
  return raw.split(",").map((item) => item.trim()).filter(Boolean);
}

export async function generateMetadata(): Promise<Metadata> {
  const { seoDescription } = await getSiteCopyContent();

  return createPageMetadata({
    title: "Abin Varghese | Front-End Developer & UI/UX Designer",
    description: seoDescription,
    path: "/",
    keywords: [
      "Abin Varghese",
      "Abin Varghese portfolio",
      "Next.js developer portfolio",
      "React front-end developer",
      "UI UX designer portfolio",
      "Front-End Developer Kerala",
      "Hire React developer India",
      "Freelance Next.js developer",
      "Web developer Kottayam",
      "UI designer portfolio India",
    ],
  });
}

export default async function Home() {
  const [heroData, homeData, siteCopy, allProjects, dbAchievements, contactSettings, githubStats, behanceEmbeds] =
    await Promise.all([
      getHeroContent(),
      getHomeContent(),
      getSiteCopyContent(),
      getAllProjects(),
      getAchievements(),
      getContactSectionSettings(),
      getGithubStats(),
      getBehanceShowcaseEmbeds(),
    ]);
  
  // Populate the shipped projects fan with featured coding projects first, then remaining coding/live projects (up to 14)
  const codingProjects = allProjects.filter((p) => p.workspace === "coding" || Boolean(p.liveUrl));
  const behanceProjects = allProjects.filter(
    (p) => p.type === "BEHANCE" || Boolean(p.liveUrl && /behance\.net/i.test(p.liveUrl)) || siteCopy.homeDesignIds.includes(p.id)
  );
  let webProjects = codingProjects.slice(0, 14);
  if (siteCopy.homeRecentWebProjectIds && siteCopy.homeRecentWebProjectIds.length > 0) {
    const selectedOrder = siteCopy.homeRecentWebProjectIds;
    const idSet = new Set(selectedOrder);
    const featured = allProjects
      .filter((p) => idSet.has(p.id))
      .sort((a, b) => selectedOrder.indexOf(a.id) - selectedOrder.indexOf(b.id));
    const remaining = codingProjects.filter((p) => !idSet.has(p.id));
    webProjects = [...featured, ...remaining].slice(0, 14);
  }
  
  let mappedAchievements: AwardItem[] = dbAchievements.map((a, index) => ({
    id: a.id || `achievement-${index + 1}`,
    name: a.title,
    content: a.description,
    designation: a.category,
    rating: a.featured ? 5 : 0,
    date: a.date || undefined,
    link: a.externalLink || undefined,
  }));

  // Fallback to default demo content if no achievements are in the database
  if (mappedAchievements.length === 0 && siteCopy.homeReviewsItems) {
    mappedAchievements = siteCopy.homeReviewsItems.map((item) => ({
      ...item,
      designation: item.designation || "",
      rating: item.rating || 5 // Ensure stars show up for demo content
    }));
  }

  const scrollingItems = (() => {
    const parsed = parseCommaPhrases(homeData.scrollingBannerItems);
    if (parsed.length > 0) {
      return parsed;
    }
    return parseCommaPhrases(homeContentDefaults.scrollingBannerItems);
  })();

  // Origin story, then the latest paragraph of the About page intro (where Abin is now)
  const aboutParagraphs = [siteCopy.homeAboutBody, siteCopy.aboutIntroBody.split(/\n\s*\n/).at(-1) ?? ""]
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <main className={homePageShellClass("relative")}>
      <IslandField />
      <SketchbookIntro />

      {/* Act 01 · Hello */}
      <div id="act-01" data-act="01" className={`${ACT_ANCHOR_CLASS} relative`}>
        <div aria-hidden className="pointer-events-none absolute inset-0 z-0 bg-white">
          <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
            <div className="relative h-full w-full">
            <Image
              src="/Home/hero-bg-sky.webp"
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover opacity-75"
            />
            </div>
          </div>
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-96 md:h-[36rem]"
            style={{
              background:
                "linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(255,255,255,0.12) 22%, rgba(255,255,255,0.42) 48%, rgba(255,255,255,0.78) 74%, rgba(255,255,255,0.96) 90%, rgba(255,255,255,1) 100%)",
            }}
          />
        </div>
      <Herosection
        data={heroData}
        homeLinks={{
          socialLinks: homeData.socialLinks,
          otherSocialLinks: homeData.otherSocialLinks,
          pageLinks: homeData.pageLinks,
        }}
        statusLine={siteCopy.heroStatusLine}
        siteCopy={siteCopy}
      />

      {/* Crossed role banners sit between the hero and the about-me statement */}
      <div className="relative z-20 w-full overflow-x-clip">
        <ScrollingBanner items={scrollingItems} speed={30} />
      </div>

      <div id="about" className={ACT_ANCHOR_CLASS}>
        <AboutStatement text={siteCopy.statementText} />
      </div>
      </div>

      {/* overflow-x-clip (not hidden) so the sticky folder stack keeps working */}
      <div className="relative w-full overflow-x-clip pointer-events-auto bg-white">
        {/* All content below the hero section (Content Layer z-20) */}
        <div className={homePageContentClass("z-20")}>
          <TrustedByStrip heading={siteCopy.companiesHeading} logos={homeData.scrollingLogos} />
          <div id="act-02" data-act="02" className={ACT_ANCHOR_CLASS}>
            <RadialToolbox
              heading={siteCopy.skillsHeading}
              intro={siteCopy.homeToolboxIntro}
              categories={siteCopy.homeToolCategories}
              tools={siteCopy.homeTools}
            />
          </div>

          {/* Projects Showcase */}
          <div id="projects" className={ACT_ANCHOR_CLASS}>
            <div id="act-04" data-act="04" className={ACT_ANCHOR_CLASS}>
              <ShippedProjectsShowcase heading={siteCopy.projectsHeading} intro={siteCopy.projectsIntro} projects={webProjects} maxProjects={14} />
            </div>
          </div>

          {/* GitHub Contribution Graph & Stats */}
          <GithubStats stats={githubStats} />

          {/* Design / Creative Section: after the development work */}
          <div id="design" className={ACT_ANCHOR_CLASS}>
            <DesignShowcaseSection
              heading={siteCopy.designHeading}
              intro={siteCopy.designIntro}
              projects={behanceProjects}
              behanceEmbeds={behanceEmbeds}
              creativeCategories={siteCopy.homeCreativeCategories}
              shownFirst={siteCopy.homeDesignIds}
            />
          </div>

          {/* About Me: bio and experience, once the coding and design work has been shown */}
          <div id="about-me" className={ACT_ANCHOR_CLASS}>
            <AboutMe
              heading={siteCopy.aboutHeading}
              highlights={siteCopy.aboutHighlights}
              paragraphs={aboutParagraphs}
              timeline={siteCopy.aboutTimelineEntries}
              email={siteCopy.footerEmail || contactSettings.contactEmail}
              resumeUrl={RESUME_URL}
            />
          </div>

          {/* Achievements */}
          <div id="achievements" className={ACT_ANCHOR_CLASS}>
            <div id="act-06" data-act="06" className={ACT_ANCHOR_CLASS}>
              <ReviewsSection
                heading={siteCopy.homeReviewsHeading}
                intro={siteCopy.homeReviewsIntro}
                items={mappedAchievements}
              />
            </div>
          </div>

          {/* Testimonials: last, just above contact */}
          <div id="testimonials" className={ACT_ANCHOR_CLASS}>
            <TestimonialsSection heading={siteCopy.testimonialsHeading} intro={siteCopy.testimonialsIntro} items={siteCopy.testimonials} email={siteCopy.footerEmail || contactSettings.contactEmail} />
          </div>
        </div>
      </div>

      <div id="contact" className={ACT_ANCHOR_CLASS}>
        <HomeContactSection
          heading={siteCopy.homeContactHeading}
          intro={siteCopy.homeContactIntro}
          isEnabled={contactSettings.formEnabled}
          email={siteCopy.footerEmail || contactSettings.contactEmail}
          instagramUrl={homeData.socialLinks.instagram}
          linkedinUrl={homeData.socialLinks.linkedin}
        />
      </div>
    </main>
  );
}
