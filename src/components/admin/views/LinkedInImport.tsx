"use client";

import { useEffect, useState } from "react";
import { RiUpload2Line } from "@remixicon/react";
import { toast } from "sonner";
import AdminSectionWorkspace, { SettingsGroup, SettingsRow, TextareaField } from "@/components/admin/AdminSectionWorkspace";
import { useAdmin } from "@/components/admin/AdminContext";
import { Button } from "@/components/base/buttons/button";
import { Switch } from "@/components/base/switch/switch";
import type { ImportSuggestions } from "@/lib/linkedin-import";
import type { SiteCopyContent, SiteCopyTimelineEntry } from "@/types/site-copy";

async function readPdf(file: File): Promise<string> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
  const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  const pages: string[] = [];
  for (let number = 1; number <= pdf.numPages; number += 1) {
    const content = await (await pdf.getPage(number)).getTextContent();
    pages.push(content.items.map((item) => ("str" in item ? item.str + (item.hasEOL ? "\n" : " ") : "")).join(""));
  }
  return pages.join("\n");
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { cache: "no-store", ...init, headers: { "Content-Type": "application/json" } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Something went wrong.");
  return data as T;
}

const sameRole = (a: SiteCopyTimelineEntry, b: SiteCopyTimelineEntry) => a.role === b.role && a.organization === b.organization;

/** Writes only the approved items, on top of what the site holds right now. */
async function apply({ experience, achievements }: ImportSuggestions) {
  if (experience.length > 0) {
    const { siteCopy } = await request<{ siteCopy: SiteCopyContent }>("/api/admin/site-copy");
    const updates = experience.filter((item) => item.previousDuration !== undefined).map((item) => item.entry);
    const additions = experience.filter((item) => item.previousDuration === undefined).map((item) => item.entry);
    const timeline = siteCopy.aboutTimelineEntries.map((entry) => updates.find((update) => sameRole(update, entry)) ?? entry);
    await request("/api/admin/site-copy", {
      method: "PUT",
      body: JSON.stringify({ siteCopy: { ...siteCopy, aboutTimelineEntries: [...additions, ...timeline] } }),
    });
  }
  for (const item of achievements) {
    await request("/api/admin/achievements", {
      method: "POST",
      body: JSON.stringify({ ...item, category: item.category || "Achievement", description: item.description || item.title }),
    });
  }
}

export default function LinkedInImport() {
  const { setSaveAction } = useAdmin();
  const [source, setSource] = useState("");
  const [found, setFound] = useState<ImportSuggestions | null>(null);
  const [skipped, setSkipped] = useState<readonly string[]>([]);
  const [busy, setBusy] = useState<"reading" | "saving" | null>(null);

  // This page has its own button, so the header Save is hidden.
  useEffect(() => setSaveAction(null), [setSaveAction]);

  async function run(kind: "reading" | "saving", task: () => Promise<void>) {
    setBusy(kind);
    try {
      await task();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setBusy(null);
    }
  }

  const read = () =>
    run("reading", async () => {
      setFound(await request<ImportSuggestions>("/api/admin/linkedin-import", { method: "POST", body: JSON.stringify({ text: source }) }));
      setSkipped([]);
    });

  const chosen: ImportSuggestions = {
    experience: found?.experience.filter((_, index) => !skipped.includes(`e${index}`)) ?? [],
    achievements: found?.achievements.filter((_, index) => !skipped.includes(`a${index}`)) ?? [],
  };
  const count = chosen.experience.length + chosen.achievements.length;
  const total = (found?.experience.length ?? 0) + (found?.achievements.length ?? 0);

  const save = () =>
    run("saving", async () => {
      await apply(chosen);
      toast.success("Added to your site.");
      setFound(null);
      setSource("");
    });

  const toggle = (key: string, label: string) => (
    <Switch
      aria-label={`Add ${label}`}
      isSelected={!skipped.includes(key)}
      onChange={(on) => setSkipped((keys) => (on ? keys.filter((item) => item !== key) : [...keys, key]))}
    />
  );

  return (
    <AdminSectionWorkspace sectionTitle="LinkedIn import" sectionDescription="Bring in new experience and achievements. Nothing changes until you approve it.">
      <SettingsGroup title="Your profile" description="On LinkedIn, open your profile, then More → Save to PDF. For an award, paste the post.">
        <SettingsRow label="Profile PDF">
          <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-2lg border border-border-default bg-background-primary-default px-3 text-body-medium text-text-primary focus-within:ring-2 focus-within:ring-border-focus-ring">
            <input
              type="file"
              accept="application/pdf"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (file) void run("reading", async () => setSource(await readPdf(file)));
              }}
            />
            <RiUpload2Line className="size-4" aria-hidden />
            Choose PDF
          </label>
        </SettingsRow>
        <div className="flex flex-col items-end gap-2 py-3">
          <TextareaField className="w-full" hideLabel label="Profile text" value={source} onChange={setSource} rows={8} />
          <Button size="small" disabled={!source.trim() || busy !== null} onClick={() => void read()}>
            {busy === "reading" ? "Reading…" : "Find changes"}
          </Button>
        </div>
      </SettingsGroup>

      {found && total === 0 ? <p className="text-body-regular text-text-secondary">Nothing new. Your site already has everything in that text.</p> : null}

      {found?.experience.length ? (
        <SettingsGroup title="Experience and education" description="Switch off anything you do not want.">
          {found.experience.map((item, index) => (
            <SettingsRow
              key={`${item.entry.role}-${item.entry.organization}-${index}`}
              label={`${item.entry.role} · ${item.entry.organization}`}
              hint={item.previousDuration !== undefined ? `Dates: ${item.previousDuration} → ${item.entry.duration}` : `New · ${item.entry.duration}${item.entry.copy ? ` · ${item.entry.copy}` : ""}`}
            >
              {toggle(`e${index}`, item.entry.role)}
            </SettingsRow>
          ))}
        </SettingsGroup>
      ) : null}

      {found?.achievements.length ? (
        <SettingsGroup title="Achievements" description="Switch off anything you do not want.">
          {found.achievements.map((item, index) => (
            <SettingsRow key={`${item.title}-${index}`} label={item.title} hint={[item.date, item.description].filter(Boolean).join(" · ")}>
              {toggle(`a${index}`, item.title)}
            </SettingsRow>
          ))}
        </SettingsGroup>
      ) : null}

      {total > 0 ? (
        <div className="flex justify-end">
          <Button disabled={count === 0 || busy !== null} onClick={() => void save()}>
            {busy === "saving" ? "Saving…" : `Add ${count} to my site`}
          </Button>
        </div>
      ) : null}
    </AdminSectionWorkspace>
  );
}
