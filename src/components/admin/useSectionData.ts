"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import type { Row } from "./FieldList";
import type { Source } from "./sections";

export type SiteDocument = Record<string, unknown>;
export type SiteDocuments = Record<Source, SiteDocument>;

async function getJson(url: string) {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error(`Load failed with ${response.status}`);
  return response.json();
}

async function send(url: string, method: string, body?: unknown) {
  const response = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) {
    const failure: { error?: string; details?: Array<{ path?: unknown[]; message?: string }> } = await response.json().catch(() => ({}));
    const detail = failure.details?.[0];
    throw new Error(detail ? `${detail.path?.join(" ")}: ${detail.message}` : failure.error ?? `Save failed with ${response.status}`);
  }
}

/** The column a row cannot be saved without; the server drops rows that leave it empty. */
const REQUIRED_COLUMNS: Record<string, string> = {
  navLinks: "name",
  homeToolCategories: "name",
  homeTools: "name",
  homeCreativeCategories: "title",
  aboutHighlights: "title",
  aboutTimelineEntries: "role",
  testimonials: "quote",
  servicesFaqItems: "question",
};

function findIncompleteList(copy: SiteDocument): string | undefined {
  return Object.entries(REQUIRED_COLUMNS).find(([list, column]) =>
    ((copy[list] as SiteDocument[] | undefined) ?? []).some((row) => !String(row[column] ?? "").trim())
  )?.[1];
}

/** Loads the three content documents and saves only the ones that were edited. */
export function useSiteDocuments() {
  const [documents, setDocuments] = useState<SiteDocuments | null>(null);
  const [dirty, setDirty] = useState<ReadonlySet<Source>>(new Set());
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // Without the saved content, editing would overwrite it with blanks, so show an error instead.
    Promise.all([getJson("/api/admin/site-content"), getJson("/api/admin/site-copy")])
      .then(([content, copy]) => setDocuments({ hero: content.hero, home: content.home, copy: copy.siteCopy }))
      .catch(() => setFailed(true));
  }, []);

  const update = useCallback((source: Source, next: SiteDocument) => {
    setDocuments((current) => (current ? { ...current, [source]: next } : current));
    setDirty((current) => new Set(current).add(source));
  }, []);

  const save = useCallback(async () => {
    if (!documents || dirty.size === 0) return;
    const missing = dirty.has("copy") ? findIncompleteList(documents.copy) : undefined;
    if (missing) {
      toast.error(`Fill in "${missing}" on every row, or remove the empty row.`);
      return;
    }
    setSaving(true);
    const toastId = toast.loading("Saving…");
    try {
      for (const source of dirty) {
        if (source === "copy") await send("/api/admin/site-copy", "PUT", { siteCopy: documents.copy });
        else await send("/api/admin/site-content", "PUT", { type: source, data: documents[source] });
      }
      setDirty(new Set());
      toast.success("Saved.", { id: toastId });
    } catch (error) {
      const reason = error instanceof Error ? error.message : "";
      toast.error(`Could not save. Your changes are still here. ${reason}`, { id: toastId });
    } finally {
      setSaving(false);
    }
  }, [documents, dirty]);

  return { documents, update, save, saving, failed };
}

/** Achievements are their own records, saved one by one. */
export function useAchievements(enabled: boolean) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [dirty, setDirty] = useState(false);

  const show = useCallback((data: Row[]) => {
    setRows(data);
    setSavedIds(data.map((row) => String(row.id)));
    setDirty(false);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    getJson("/api/admin/achievements").then(show).catch(() => toast.error("Achievements could not be loaded."));
  }, [enabled, show]);

  const change = useCallback((next: Row[]) => {
    setRows(next);
    setDirty(true);
  }, []);

  const save = useCallback(async () => {
    if (!rows || !dirty) return;
    if (rows.some((row) => !String(row.title ?? "").trim() || !String(row.description ?? "").trim())) {
      toast.error("Each achievement needs a title and a description.");
      return;
    }
    const toastId = toast.loading("Saving achievements…");
    try {
      const kept = new Set(rows.map((row) => row.id));
      for (const id of savedIds.filter((savedId) => !kept.has(savedId))) {
        await send(`/api/admin/achievements/${id}`, "DELETE");
      }
      for (const [orderIndex, row] of rows.entries()) {
        const { localId: _localId, ...record } = row;
        const body = { ...record, orderIndex, date: record.date || null, category: record.category || "Achievement" };
        if (typeof row.id === "string") await send(`/api/admin/achievements/${row.id}`, "PUT", body);
        else await send("/api/admin/achievements", "POST", body);
      }
      show(await getJson("/api/admin/achievements"));
      toast.success("Achievements saved.", { id: toastId });
    } catch {
      toast.error("Could not save achievements. Reload before trying again.", { id: toastId });
    }
  }, [rows, dirty, savedIds, show]);

  return { rows, change, save };
}
