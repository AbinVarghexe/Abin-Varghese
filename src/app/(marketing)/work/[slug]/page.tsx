import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CaseStudyView from "@/components/work/CaseStudyView";
import { CASE_STUDIES, getCaseStudy } from "@/lib/case-studies";
import { createPageMetadata } from "@/seo/page-metadata";
import { BreadcrumbSchema, CaseStudySchema } from "@/seo/schema";

interface CaseStudyPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams(): Array<{ slug: string }> {
  return CASE_STUDIES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: CaseStudyPageProps): Promise<Metadata> {
  const study = getCaseStudy((await params).slug);
  if (!study) return {};
  return createPageMetadata({
    title: `${study.name} case study | Abin Varghese`,
    description: study.summary,
    path: `/work/${study.slug}`,
    keywords: [study.name, ...study.services],
  });
}

export default async function CaseStudyPage({ params }: CaseStudyPageProps) {
  const { slug } = await params;
  const index = CASE_STUDIES.findIndex((study) => study.slug === slug);
  if (index < 0) notFound();
  // The studies that follow this one, wrapping round to the start
  const others = [...CASE_STUDIES.slice(index + 1), ...CASE_STUDIES.slice(0, index)];
  const study = CASE_STUDIES[index];
  const path = `/work/${study.slug}`;
  return (
    <main>
      <BreadcrumbSchema items={[{ name: "Home", path: "/" }, { name: study.name, path }]} />
      <CaseStudySchema
        name={study.name}
        headline={study.headline}
        description={study.summary}
        path={path}
        keywords={study.services}
      />
      <CaseStudyView study={study} others={others} />
    </main>
  );
}
