"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { RiArrowDownSLine, RiArrowUpSLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Switch } from "@/components/base/switch/switch";
import { SettingsGroup, SettingsRow } from "./AdminSectionWorkspace";
import { buildRows } from "@/components/home/DesignShowcaseSection";
import type { WorkspaceProject } from "@/lib/github-projects";
import type { BehanceShowcaseEmbed } from "@/lib/site-content";

interface Choice {
  id: string;
  title: string;
}

async function getJson<T>(url: string, fallback: T): Promise<T> {
  const response = await fetch(url, { cache: "no-store" }).catch(() => null);
  return response?.ok ? response.json() : fallback;
}

/** Everything that can be put first: coding projects, or the rows of the design section. */
async function loadChoices(kind: "coding" | "design"): Promise<Choice[]> {
  const projects = await getJson<WorkspaceProject[]>("/api/admin/all-projects", []);
  if (kind === "coding") return projects;
  const { behanceShowcase = [] } = await getJson<{ behanceShowcase?: BehanceShowcaseEmbed[] }>("/api/admin/site-content", {});
  return buildRows(projects.filter((project) => project.workspace === "designing" && project.title !== "Untitled Project"), behanceShowcase, []);
}

const COPY = {
  coding: { rest: "Other coding projects follow, up to 14 in total.", none: "None picked, so your coding projects show in their usual order.", all: "All projects" },
  design: { rest: "Behance work follows. Other design projects appear only when switched on.", none: "None picked, so your design work shows in its usual order.", all: "All design work" },
};

/** Picks and orders what comes first in the coding or the design section. */
export default function FeaturedProjects({ kind = "coding", selected, onChange }: { kind?: "coding" | "design"; selected: string[]; onChange: (ids: string[]) => void }) {
  const [projects, setProjects] = useState<Choice[] | null>(null);

  useEffect(() => {
    loadChoices(kind).then(setProjects).catch(() => setProjects([]));
  }, [kind]);

  const move = (index: number, step: -1 | 1) => {
    const next = [...selected];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    onChange(next);
  };
  const titleOf = (id: string) => projects?.find((project) => project.id === id)?.title ?? id;

  return (
    <>
      <SettingsGroup title="Shown first, in this order" description={COPY[kind].rest}>
        {selected.length === 0 ? <p className="py-3 text-body-regular text-text-secondary">{COPY[kind].none}</p> : null}
        {selected.map((id, index) => (
          <SettingsRow key={id} label={`${index + 1}. ${titleOf(id)}`}>
            <Button type="button" size="small" variant="ghost" iconOnly leadingIcon={RiArrowUpSLine} aria-label="Move up" disabled={index === 0} onClick={() => move(index, -1)} />
            <Button type="button" size="small" variant="ghost" iconOnly leadingIcon={RiArrowDownSLine} aria-label="Move down" disabled={index === selected.length - 1} onClick={() => move(index, 1)} />
            <Button type="button" size="small" variant="secondary" onClick={() => onChange(selected.filter((item) => item !== id))}>Remove</Button>
          </SettingsRow>
        ))}
      </SettingsGroup>

      <SettingsGroup
        title={COPY[kind].all}
        description="Switch on the ones to show first."
        action={<Link href="/admin/projects" className="text-body-medium text-accent-500 hover:underline">Add or edit projects</Link>}
      >
        {projects === null ? <p className="py-3 text-body-regular text-text-secondary">Loading…</p> : null}
        {projects?.map((project) => (
          <SettingsRow key={project.id} label={project.title}>
            <Switch
              aria-label={`Show ${project.title} first`}
              isSelected={selected.includes(project.id)}
              onChange={(on) => onChange(on ? [...selected, project.id] : selected.filter((id) => id !== project.id))}
            />
          </SettingsRow>
        ))}
      </SettingsGroup>
    </>
  );
}
