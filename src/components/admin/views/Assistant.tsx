"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import AdminSectionWorkspace, { SettingsGroup, SettingsRow, TextareaField } from "@/components/admin/AdminSectionWorkspace";
import { PillTab, PillTabList } from "@/components/base/tabs/pill-tab";
import { Button } from "@/components/base/buttons/button";

interface KnowledgeStats {
  total: number;
  bySource: Record<string, number>;
  lastUpdated: string | null;
}

type OperationStatus = "idle" | "loading" | "success" | "error";

interface OperationState {
  status: OperationStatus;
  message: string;
}

const initialOp: OperationState = { status: "idle", message: "" };

// ── STATUS BADGE ─────────────────────────────────────────────────────────────

function LocalStatusBadge({ op }: { op: OperationState }) {
  if (op.status === "idle") return null;
  const color = op.status === "error" ? "text-red-700" : op.status === "success" ? "text-green-700" : "text-text-secondary";
  return <p role="status" className={`py-3 text-body-medium ${color}`}>{op.message}</p>;
}

// ── MAIN PAGE ────────────────────────────────────────────────────────────────

export default function AdminJarvisPage() {
  const [stats, setStats] = useState<KnowledgeStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  // Operation states for each panel
  const [githubOp, setGithubOp] = useState<OperationState>(initialOp);
  const [manualOp, setManualOp] = useState<OperationState>(initialOp);
  const [pdfOp, setPdfOp] = useState<OperationState>(initialOp);

  // Form states
  const [manualText, setManualText] = useState("");
  const [manualSource, setManualSource] = useState<"manual" | "resume">("manual");
  const [pdfText, setPdfText] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const res = await fetch("/api/jarvis/sync?source=stats");
      if (res.ok) {
        const data = await res.json() as KnowledgeStats;
        setStats(data);
      }
    } catch {
      // Stats fetch optional
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchStats();
  }, [fetchStats]);

  // ── GITHUB SYNC ──────────────────────────────────────────────────────────

  const handleGithubSync = async () => {
    setGithubOp({ status: "loading", message: "Reading GitHub…" });
    try {
      const res = await fetch("/api/jarvis/sync?source=github");
      const data = await res.json() as { message?: string; error?: string };
      if (!res.ok) throw new Error(data.error ?? "GitHub sync failed");
      setGithubOp({ status: "success", message: data.message ?? "GitHub synced." });
      void fetchStats();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "GitHub sync failed";
      setGithubOp({ status: "error", message: msg });
    }
  };

  // ── MANUAL TEXT INGEST ───────────────────────────────────────────────────

  const handleManualIngest = async () => {
    if (!manualText.trim()) return;

    setManualOp({ status: "loading", message: "Adding…" });
    try {
      const res = await fetch("/api/jarvis/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: manualText, source: manualSource }),
      });
      const data = await res.json() as { message?: string; error?: string };
      if (!res.ok) throw new Error(data.error ?? "Ingest failed");
      setManualOp({ status: "success", message: data.message ?? "Added." });
      setManualText("");
      void fetchStats();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Ingest failed";
      setManualOp({ status: "error", message: msg });
    }
  };

  // ── PDF TEXT INGEST ──────────────────────────────────────────────────────

  const handleFileRead = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPdfOp({ status: "loading", message: "Reading file…" });
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      setPdfText(text);
      setPdfOp({ status: "idle", message: "" });
    };
    reader.onerror = () => setPdfOp({ status: "error", message: "Failed to read file" });
    reader.readAsText(file);
  };

  const handlePdfIngest = async () => {
    if (!pdfText.trim()) return;

    setPdfOp({ status: "loading", message: "Adding…" });
    try {
      const res = await fetch("/api/jarvis/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: pdfText, source: "linkedin_pdf" }),
      });
      const data = await res.json() as { message?: string; error?: string };
      if (!res.ok) throw new Error(data.error ?? "Ingest failed");
      setPdfOp({ status: "success", message: data.message ?? "Added." });
      setPdfText("");
      void fetchStats();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Ingest failed";
      setPdfOp({ status: "error", message: msg });
    }
  };

  return (
    <AdminSectionWorkspace
      sectionTitle="AI assistant"
      sectionDescription="What your assistant knows when visitors ask it questions."
    >
      <SettingsGroup title="What it knows">
        {[
          { label: "All knowledge", value: stats?.total },
          { label: "From GitHub", value: stats?.bySource.github },
          { label: "Work record", value: stats?.bySource.linkedin_pdf },
          { label: "Written facts", value: (stats?.bySource.manual ?? 0) + (stats?.bySource.resume ?? 0) },
        ].map(({ label, value }) => (
          <SettingsRow key={label} label={label}>
            <span className="text-body-semibold tabular-nums text-text-primary">{statsLoading ? "…" : (value ?? 0)}</span>
          </SettingsRow>
        ))}
      </SettingsGroup>

      <SettingsGroup title="GitHub" description="Reads your public repositories and their READMEs.">
        <SettingsRow label="Sync repositories" hint={`Last updated: ${stats?.lastUpdated ? new Date(stats.lastUpdated).toLocaleString() : "never"}`}>
          <Button variant="secondary" size="small" onClick={() => void fetchStats()} disabled={statsLoading}>Refresh counts</Button>
          <Button size="small" onClick={handleGithubSync} disabled={githubOp.status === "loading"}>
            {githubOp.status === "loading" ? "Syncing…" : "Sync GitHub"}
          </Button>
        </SettingsRow>
        <LocalStatusBadge op={githubOp} />
      </SettingsGroup>

      <SettingsGroup
        title="Add knowledge"
        description="Facts about you, or text from your résumé."
        action={
          <PillTabList aria-label="Kind of text" className="flex gap-1">
            {(["manual", "resume"] as const).map((source) => (
              <PillTab key={source} variant="gray" isSelected={manualSource === source} onSelect={() => setManualSource(source)}>
                {source === "manual" ? "Facts" : "Résumé"}
              </PillTab>
            ))}
          </PillTabList>
        }
      >
        <div className="flex flex-col items-start gap-3 py-3">
          <TextareaField
            className="w-full"
            label={manualSource === "resume" ? "Résumé text" : "Facts"}
            value={manualText}
            onChange={setManualText}
            placeholder={manualSource === "resume" ? "Paste your résumé text" : "Write facts about yourself"}
            rows={6}
          />
          <Button size="small" onClick={handleManualIngest} disabled={manualText.trim().length < 10 || manualOp.status === "loading"}>Add to assistant</Button>
        </div>
        <LocalStatusBadge op={manualOp} />
      </SettingsGroup>

      <SettingsGroup title="Work record" description="The text of your LinkedIn export.">
        <SettingsRow label="Text file" hint="Upload it as .txt, or paste it below.">
          <Button variant="secondary" size="small" onClick={() => fileInputRef.current?.click()}>Upload .txt</Button>
          <input ref={fileInputRef} type="file" accept=".txt" onChange={handleFileRead} className="hidden" />
        </SettingsRow>
        <div className="flex flex-col items-start gap-3 py-3">
          <TextareaField className="w-full" label="Work record text" value={pdfText} onChange={setPdfText} placeholder="Paste here" rows={6} />
          <Button size="small" onClick={handlePdfIngest} disabled={pdfText.trim().length < 10 || pdfOp.status === "loading"}>Add to assistant</Button>
        </div>
        <LocalStatusBadge op={pdfOp} />
      </SettingsGroup>
    </AdminSectionWorkspace>
  );
}
