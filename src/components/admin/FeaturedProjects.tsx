"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { RiArrowDownSLine, RiArrowUpSLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { SectionPanel, SectionTitle } from "./AdminSectionWorkspace";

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
      <SectionPanel>
        <SectionTitle title="Shown first, in this order" copy="Other coding projects follow, up to 14 in total." />
        {selected.length === 0 ? <p className="text-body-regular text-text-secondary">None picked, so your coding projects show in their usual order.</p> : null}
        <ol className="divide-y divide-separator-border">
          {selected.map((id, index) => (
            <li key={id} className="flex items-center gap-2 py-2">
              <span className="min-w-0 flex-1 truncate text-body-medium text-text-primary">{index + 1}. {titleOf(id)}</span>
              <Button type="button" size="small" variant="ghost" iconOnly leadingIcon={RiArrowUpSLine} aria-label="Move up" disabled={index === 0} onClick={() => move(index, -1)} />
              <Button type="button" size="small" variant="ghost" iconOnly leadingIcon={RiArrowDownSLine} aria-label="Move down" disabled={index === selected.length - 1} onClick={() => move(index, 1)} />
              <Button type="button" size="small" variant="secondary" onClick={() => onChange(selected.filter((item) => item !== id))}>Remove</Button>
            </li>
          ))}
        </ol>
      </SectionPanel>

      <SectionPanel>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <SectionTitle title="All projects" copy="Tick the ones to show first." />
          <Link href="/admin/projects" className="text-body-medium underline">Add or edit projects</Link>
        </div>
        {projects === null ? <p className="text-body-regular text-text-secondary">Loading…</p> : null}
        <ul className="grid gap-x-6 md:grid-cols-2">
          {projects?.map((project) => (
            <li key={project.id}>
              <label className="flex min-h-11 cursor-pointer items-center gap-3 text-body-medium text-text-primary">
                <input
                  type="checkbox"
                  checked={selected.includes(project.id)}
                  onChange={(event) => onChange(event.target.checked ? [...selected, project.id] : selected.filter((id) => id !== project.id))}
                  className="size-4"
                />
                <span className="min-w-0 truncate">{project.title}</span>
              </label>
            </li>
          ))}
        </ul>
      </SectionPanel>
    </>
  );
}
