import type { Metadata } from "next";
import SectionIntro from "@/components/onepage/SectionIntro";
import { SectionBody, NumberedList } from "@/components/onepage/SectionBody";
import { buildOnePageSections } from "@/components/onepage/content";
import { getHeroContent } from "@/lib/site-content";
import { getSiteCopyContent } from "@/lib/site-copy-content";
import { getAllProjects } from "@/lib/github-projects";

export const metadata: Metadata = {
  title: "Abin Varghese | One-page portfolio",
  description: "UI/UX designer and full-stack developer. Every section opens with its own intro.",
  alternates: { canonical: "/" },
  robots: { index: false, follow: true },
};

export default async function OnePage() {
  const [hero, copy, projects] = await Promise.all([getHeroContent(), getSiteCopyContent(), getAllProjects()]);
  const sections = buildOnePageSections({ hero, copy, projects });

  return (
    <main className="relative w-full overflow-x-clip bg-[var(--home-color-canvas)] pb-24 pt-24 text-black">
      <h1 className="sr-only">Abin Varghese, UI/UX designer and full-stack developer</h1>
      {sections.map((section) => (
        <section key={section.id} className="mb-8 md:mb-16">
          <SectionIntro id={section.id} {...section.intro} />
          <div id={`${section.id}-body`} className="scroll-mt-24">
            <SectionBody label={section.label} heading={section.heading}>
              <NumberedList items={section.items} />
            </SectionBody>
          </div>
        </section>
      ))}
    </main>
  );
}
