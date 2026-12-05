"use client";

import { useState, useSyncExternalStore } from 'react';
import WorkspaceProjectsSection, {
  type WorkspaceFilter,
} from '@/components/projects/WorkspaceProjectsSection';
import ProjectsHeroBanner from '@/components/projects/ProjectsHeroBanner';
import type { WorkspaceProject } from '@/lib/github-projects';
import type { BehanceShowcaseEmbed } from '@/lib/site-content';

interface ProjectsPageShellProps {
  projects: WorkspaceProject[];
  sourceUrl: string;
  behanceShowcaseEmbeds: BehanceShowcaseEmbed[];
}

const subscribeToHistory = (onChange: () => void): (() => void) => {
  window.addEventListener('popstate', onChange);
  return () => window.removeEventListener('popstate', onChange);
};

const readUrlWorkspace = (): WorkspaceFilter =>
  new URLSearchParams(window.location.search).get('workspace') === 'designing' ? 'designing' : 'coding';

const readServerWorkspace = (): WorkspaceFilter => 'coding';

export default function ProjectsPageShell({
  projects,
  sourceUrl,
  behanceShowcaseEmbeds,
}: ProjectsPageShellProps) {
  const urlWorkspace = useSyncExternalStore(subscribeToHistory, readUrlWorkspace, readServerWorkspace);
  const [pickedWorkspace, setWorkspace] = useState<WorkspaceFilter | null>(null);
  const workspace = pickedWorkspace ?? urlWorkspace;

  return (
    <main className="min-h-screen bg-[#f8f5f2]">
      <ProjectsHeroBanner
        workspace={workspace}
        onWorkspaceChange={setWorkspace}
      />

      <WorkspaceProjectsSection
        projects={projects}
        sourceUrl={sourceUrl}
        workspace={workspace}
        behanceShowcaseEmbeds={behanceShowcaseEmbeds}
      />
    </main>
  );
}