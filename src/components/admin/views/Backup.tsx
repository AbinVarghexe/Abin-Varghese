"use client";

import { useMemo, useState } from "react";
import { RiDownloadLine } from "@remixicon/react";
import AdminSectionWorkspace, { SettingsGroup, SettingsRow } from "@/components/admin/AdminSectionWorkspace";
import { Button } from "@/components/base/buttons/button";

export default function AdminImportPage() {
  const [rawPayload, setRawPayload] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  const parsedPreview = useMemo(() => {
    if (!rawPayload.trim()) {
      return null;
    }

    try {
      return JSON.parse(rawPayload) as Record<string, unknown>;
    } catch {
      return null;
    }
  }, [rawPayload]);

  async function handleExport() {
    setStatus("Preparing export...");

    const response = await fetch("/api/admin/import", { cache: "no-store" });
    if (!response.ok) {
      setStatus("Export failed.");
      return;
    }

    const data = await response.json();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `admin-export-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setStatus("Export complete.");
  }

  async function handleImport() {
    if (!parsedPreview) {
      setStatus("Invalid JSON payload.");
      return;
    }

    if (!window.confirm("Replace the saved content with this backup?")) return;

    setStatus("Applying import...");

    const response = await fetch("/api/admin/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ payload: parsedPreview }),
    });

    if (!response.ok) {
      setStatus("Import failed.");
      return;
    }

    setStatus("Import completed successfully.");
  }

  async function onFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const text = await file.text();
    setRawPayload(text);
    setStatus(`Loaded file: ${file.name}`);
  }

  return (
    <AdminSectionWorkspace
      sectionTitle="Import / export"
      sectionDescription="Back up your content as a file, or restore it."
    >
      <SettingsGroup>
        <SettingsRow label="Export" hint="Your hero, home, about, contact and project content as one file.">
          <Button variant="secondary" size="small" leadingIcon={RiDownloadLine} onClick={handleExport}>Download backup</Button>
        </SettingsRow>
      </SettingsGroup>

      <SettingsGroup title="Restore" description="This replaces what is saved now.">
        <SettingsRow label="Backup file" hint="A .json file downloaded from here.">
          <label className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-border-default bg-background-primary-default px-3 text-body-medium text-text-primary hover:bg-background-secondary-hover focus-within:outline-2 focus-within:outline-accent-500">
            <input type="file" accept="application/json" className="sr-only" onChange={onFileUpload} />
            Choose file
          </label>
        </SettingsRow>
        <SettingsRow wide label="Or paste its contents">
          <textarea
            aria-label="Backup contents"
            value={rawPayload}
            onChange={(event) => setRawPayload(event.target.value)}
            className="h-56 w-full rounded-lg border border-border-default bg-background-primary-default p-3 font-mono text-xs text-text-primary"
            placeholder="Paste a backup here"
          />
          {parsedPreview ? (
            <p className="mt-2 text-caption-1-regular text-text-secondary">Contains: {Object.keys(parsedPreview).join(", ") || "nothing"}</p>
          ) : rawPayload.trim() ? (
            <p role="alert" className="mt-2 text-caption-1-regular text-red-700">This is not valid JSON.</p>
          ) : null}
        </SettingsRow>
        <SettingsRow label={<span aria-live="polite">{status ?? "Ready when you are."}</span>}>
          <Button size="small" disabled={!parsedPreview} onClick={handleImport}>Restore</Button>
        </SettingsRow>
      </SettingsGroup>
    </AdminSectionWorkspace>
  );
}
