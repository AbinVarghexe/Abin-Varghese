import type { Metadata } from 'next';
import ProjectsPageShell from '@/components/projects/ProjectsPageShell';
import {
  getConfiguredGithubSourceUrl,
  getAllProjects,
} from '@/lib/github-projects';
import { getBehanceShowcaseEmbeds } from '@/lib/site-content';
import { createPageMetadata } from '@/seo/page-metadata';

export const revalidate = 60;

export const metadata: Metadata = createPageMetadata({
  title: "Web, Design & Robotics Projects | Abin Varghese",
  description:
    "Explore web apps, AI integrations, and UI/UX designs built by Abin Varghese using React, Next.js, and Figma. Browse open-source projects and live demos.",
  path: "/projects",
  keywords: [
    "Abin Varghese projects",
    "Next.js project portfolio",
    "React web app projects",
    "AI integration projects",
    "Open source Next.js apps",
    "UI/UX design portfolio",
    "Figma design projects",
    "Front-end developer portfolio",
  ],
});

export default async function ProjectsPage() {
  const [projects, githubSourceUrl, behanceShowcaseEmbeds] = await Promise.all([
    getAllProjects(),
    Promise.resolve(getConfiguredGithubSourceUrl()),
    getBehanceShowcaseEmbeds(),
  ]);

  return (
    <ProjectsPageShell
      projects={projects}
      sourceUrl={githubSourceUrl}
      behanceShowcaseEmbeds={behanceShowcaseEmbeds}
    />
  );
}
