"use client";

import { useMemo, useState } from "react";
import { RiDownloadLine } from "@remixicon/react";
import { FcDownload, FcUpload } from "react-icons/fc";
import AdminSectionWorkspace, { SectionPanel, SectionTitle } from "@/components/admin/AdminSectionWorkspace";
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
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <SectionPanel>
          <span className="flex size-[52px] items-center justify-center rounded-full bg-background-full">
            <FcDownload className="size-8" aria-hidden />
          </span>
          <div className="mt-4">
            <SectionTitle title="Export" copy="Download your hero, home, about, contact and project content as one file." />
          </div>
          <Button leadingIcon={RiDownloadLine} onClick={handleExport}>Download backup</Button>
        </SectionPanel>

        <SectionPanel>
          <span className="flex size-[52px] items-center justify-center rounded-full bg-background-full">
            <FcUpload className="size-8" aria-hidden />
          </span>
          <div className="mt-4">
            <SectionTitle title="Restore" copy="Choose a backup file or paste its contents. This replaces what is saved now." />
          </div>

          <label className="inline-flex h-9 cursor-pointer items-center rounded-2lg border border-border-default px-3 text-body-medium text-text-primary hover:bg-background-secondary-hover focus-within:outline-2 focus-within:outline-accent-500">
            <input type="file" accept="application/json" className="sr-only" onChange={onFileUpload} />
            Choose file
          </label>

          <textarea
            aria-label="Backup contents"
            value={rawPayload}
            onChange={(event) => setRawPayload(event.target.value)}
            className="mt-4 h-72 w-full rounded-xl border border-border-default bg-background-full p-3 font-mono text-xs text-text-primary"
            placeholder="Paste a backup here"
          />

          {parsedPreview ? (
            <p className="mt-3 text-caption-1-regular text-text-secondary">Contains: {Object.keys(parsedPreview).join(", ") || "nothing"}</p>
          ) : rawPayload.trim() ? (
            <p role="alert" className="mt-3 text-caption-1-regular text-red-700">This is not valid JSON.</p>
          ) : null}

          <div className="mt-4 flex items-center gap-3">
            <Button disabled={!parsedPreview} onClick={handleImport}>Restore</Button>
            <p aria-live="polite" className="text-body-regular text-text-secondary">{status}</p>
          </div>
        </SectionPanel>
      </div>
    </AdminSectionWorkspace>
  );
}
