"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import AdminSectionWorkspace, { SectionPanel, SectionTitle, TextareaField, ActionButton } from "@/components/admin/AdminSectionWorkspace";
import { PillTab, PillTabList } from "@/components/base/tabs/pill-tab";
import { FcBriefcase, FcCommandLine, FcDatabase, FcDocument } from "react-icons/fc";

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
  return <p role="status" className={`mt-3 text-body-medium ${color}`}>{op.message}</p>;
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
      <ul className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[
          { label: "All knowledge", value: stats?.total, icon: FcDatabase },
          { label: "From GitHub", value: stats?.bySource.github ?? 0, icon: FcCommandLine },
          { label: "Work record", value: stats?.bySource.linkedin_pdf ?? 0, icon: FcBriefcase },
          { label: "Written facts", value: (stats?.bySource.manual ?? 0) + (stats?.bySource.resume ?? 0), icon: FcDocument },
        ].map(({ label, value, icon: Icon }) => (
          <li key={label} className="rounded-2xl border border-border-default p-[18px]">
            <span className="flex size-[52px] items-center justify-center rounded-full bg-background-full">
              <Icon className="size-8" aria-hidden />
            </span>
            <span className="mt-4 block text-2xl font-semibold tabular-nums text-text-primary">{statsLoading ? "…" : (value ?? 0)}</span>
            <span className="text-body-regular text-text-secondary">{label}</span>
          </li>
        ))}
      </ul>

      <SectionPanel>
        <SectionTitle title="GitHub" copy="Read your public repositories and their READMEs." />
        <div className="flex flex-wrap items-center gap-3">
          <ActionButton onClick={handleGithubSync} disabled={githubOp.status === "loading"}>
            {githubOp.status === "loading" ? "Syncing…" : "Sync GitHub"}
          </ActionButton>
          <ActionButton variant="secondary" onClick={() => void fetchStats()} disabled={statsLoading}>
            Refresh counts
          </ActionButton>
          <span className="text-caption-1-regular text-text-tertiary">
            Last updated: {stats?.lastUpdated ? new Date(stats.lastUpdated).toLocaleString() : "never"}
          </span>
        </div>
        <LocalStatusBadge op={githubOp} />
      </SectionPanel>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <SectionPanel className="flex flex-col gap-4">
          <SectionTitle title="Add knowledge" copy="Facts about you, or text from your résumé." />
          <PillTabList aria-label="Kind of text" className="flex gap-2">
            {(["manual", "resume"] as const).map((source) => (
              <PillTab key={source} variant="gray" isSelected={manualSource === source} onSelect={() => setManualSource(source)} className="border border-border-default px-3.5 py-2">
                {source === "manual" ? "Facts" : "Résumé"}
              </PillTab>
            ))}
          </PillTabList>
          <TextareaField
            label={manualSource === "resume" ? "Résumé text" : "Facts"}
            value={manualText}
            onChange={setManualText}
            placeholder={manualSource === "resume" ? "Paste your résumé text" : "Write facts about yourself"}
            rows={8}
          />
          <div>
            <ActionButton onClick={handleManualIngest} disabled={manualText.trim().length < 10 || manualOp.status === "loading"}>
              Add to assistant
            </ActionButton>
          </div>
          <LocalStatusBadge op={manualOp} />
        </SectionPanel>

        <SectionPanel className="flex flex-col gap-4">
          <SectionTitle title="Work record" copy="Paste the text of your LinkedIn export, or upload it as a .txt file." />
          <div>
            <ActionButton variant="secondary" onClick={() => fileInputRef.current?.click()}>Upload .txt</ActionButton>
            <input ref={fileInputRef} type="file" accept=".txt" onChange={handleFileRead} className="hidden" />
          </div>
          <TextareaField label="Work record text" value={pdfText} onChange={setPdfText} placeholder="Paste here" rows={8} />
          <div>
            <ActionButton onClick={handlePdfIngest} disabled={pdfText.trim().length < 10 || pdfOp.status === "loading"}>
              Add to assistant
            </ActionButton>
          </div>
          <LocalStatusBadge op={pdfOp} />
        </SectionPanel>
      </div>
    </AdminSectionWorkspace>
  );
}
