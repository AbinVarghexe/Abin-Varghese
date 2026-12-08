"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { RiArrowDownSLine, RiArrowUpSLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Switch } from "@/components/base/switch/switch";
import { SettingsGroup, SettingsRow } from "./AdminSectionWorkspace";

interface Project {
  id: string;
  title: string;
}

/** Picks and orders the projects at the front of Selected deployments. */
export default function FeaturedProjects({ selected, onChange }: { selected: string[]; onChange: (ids: string[]) => void }) {
  const [projects, setProjects] = useState<Project[] | null>(null);

  useEffect(() => {
    fetch("/api/admin/all-projects", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : []))
      .then((data: Project[]) => setProjects(Array.isArray(data) ? data : []))
      .catch(() => setProjects([]));
  }, []);

  const move = (index: number, step: -1 | 1) => {
    const next = [...selected];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    onChange(next);
  };
  const titleOf = (id: string) => projects?.find((project) => project.id === id)?.title ?? id;

  return (
    <>
      <SettingsGroup title="Shown first, in this order" description="Other coding projects follow, up to 14 in total.">
        {selected.length === 0 ? <p className="py-3 text-body-regular text-text-secondary">None picked, so your coding projects show in their usual order.</p> : null}
        {selected.map((id, index) => (
          <SettingsRow key={id} label={`${index + 1}. ${titleOf(id)}`}>
            <Button type="button" size="small" variant="ghost" iconOnly leadingIcon={RiArrowUpSLine} aria-label="Move up" disabled={index === 0} onClick={() => move(index, -1)} />
            <Button type="button" size="small" variant="ghost" iconOnly leadingIcon={RiArrowDownSLine} aria-label="Move down" disabled={index === selected.length - 1} onClick={() => move(index, 1)} />
            <Button type="button" size="small" variant="secondary" onClick={() => onChange(selected.filter((item) => item !== id))}>Remove</Button>
          </SettingsRow>
        ))}
      </SettingsGroup>

      <SettingsGroup
        title="All projects"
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
