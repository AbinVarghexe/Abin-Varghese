"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import AdminSectionWorkspace, { Field, SettingsGroup, SettingsRow, TextareaField } from "@/components/admin/AdminSectionWorkspace";
import { useAdmin } from "@/components/admin/AdminContext";
import { Button } from "@/components/base/buttons/button";
import type { AgentStats, QuestionGroup } from "@/lib/agent/learning";

interface Overview {
  stats: AgentStats;
  questions: QuestionGroup[];
  facts: Array<{ id: string; question: string; answer: string }>;
}

type LoadState = { status: "loading" } | { status: "not_set_up" } | { status: "error"; message: string } | { status: "ready"; data: Overview };
type SaveAction = (body: Record<string, unknown>, done: string) => Promise<boolean>;

const PROVIDER_NAMES: Record<string, string> = {
  gemini: "Gemini",
  "nvidia-nim": "NVIDIA",
  cloudflare: "Cloudflare",
};

async function fetchOverview(init?: RequestInit): Promise<Overview> {
  const response = await fetch("/api/admin/agent", { cache: "no-store", ...init });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Something went wrong.");
  return data as Overview;
}

function Health({ stats }: { stats: AgentStats }) {
  const rows = [
    { label: "Questions", value: stats.total },
    { label: "Answered", value: stats.answered },
    { label: "Didn't know", value: stats.unknown },
    { label: "Failed", value: stats.errors },
    { label: "Ratings", value: `${stats.liked} good, ${stats.disliked} bad` },
    { label: "Usual wait", value: stats.medianSeconds === null ? "No data yet" : `${stats.medianSeconds} s` },
    { label: "Answered by", value: stats.byProvider.map((p) => `${PROVIDER_NAMES[p.name] ?? p.name} ${p.count}`).join(", ") || "No data yet" },
  ];
  return (
    <SettingsGroup title="Last 30 days" description="Up to the latest 1,000 questions. The rest were off-topic or blocked.">
      {rows.map((row) => (
        <SettingsRow key={row.label} label={row.label}>
          <span className="text-body-semibold tabular-nums text-text-primary">{row.value}</span>
        </SettingsRow>
      ))}
    </SettingsGroup>
  );
}

function OpenQuestionRow({ group, onSave }: { group: QuestionGroup; onSave: SaveAction }) {
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const reason = group.reasons.includes("thumbs_down") ? "Rated a bad answer" : "It didn't know";

  async function act(body: Record<string, unknown>, done: string): Promise<void> {
    setBusy(true);
    await onSave(body, done);
    setBusy(false);
  }

  return (
    <SettingsRow wide label={group.question} hint={`${reason} · asked ${group.count === 1 ? "once" : `${group.count} times`}`}>
      <div className="flex flex-col items-end gap-2">
        <TextareaField className="w-full" hideLabel label={`Answer to: ${group.question}`} value={answer} onChange={setAnswer} rows={2} placeholder="Write the true answer" />
        <div className="flex gap-2">
          <Button variant="secondary" size="small" disabled={busy} onClick={() => void act({ action: "dismiss", turnIds: group.ids }, "Dismissed.")}>Dismiss</Button>
          <Button size="small" disabled={busy || answer.trim().length < 3} onClick={() => void act({ action: "add_fact", question: group.question, answer, turnIds: group.ids }, "The assistant knows this now.")}>
            Teach it
          </Button>
        </div>
      </div>
    </SettingsRow>
  );
}

function AddFact({ onSave }: { onSave: SaveAction }) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);

  async function add(): Promise<void> {
    setBusy(true);
    const saved = await onSave({ action: "add_fact", question, answer }, "The assistant knows this now.");
    setBusy(false);
    if (!saved) return;
    setQuestion("");
    setAnswer("");
  }

  return (
    <SettingsGroup title="Teach it something" description="Visitors can see what you write here, so leave out anything private.">
      <div className="flex flex-col items-end gap-3 py-3">
        <Field className="w-full" label="Question" value={question} onChange={setQuestion} placeholder="What work is Abin looking for?" />
        <TextareaField className="w-full" label="Answer" value={answer} onChange={setAnswer} rows={3} />
        <Button size="small" disabled={busy || question.trim().length < 3 || answer.trim().length < 3} onClick={() => void add()}>Teach it</Button>
      </div>
    </SettingsGroup>
  );
}

export default function Assistant() {
  const { setSaveAction } = useAdmin();
  const [state, setState] = useState<LoadState>({ status: "loading" });

  // Each answer saves on its own, so the header Save is hidden.
  useEffect(() => setSaveAction(null), [setSaveAction]);

  const load = useCallback(
    () =>
      fetchOverview().then(
        (data) => setState({ status: "ready", data }),
        (error: unknown) => {
          const message = error instanceof Error ? error.message : "Something went wrong.";
          setState(message === "not_set_up" ? { status: "not_set_up" } : { status: "error", message });
        }
      ),
    []
  );

  useEffect(() => {
    void load();
  }, [load]);

  const save: SaveAction = async (body, done) => {
    try {
      const data = await fetchOverview({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      setState({ status: "ready", data });
      toast.success(done);
      return true;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong.");
      return false;
    }
  };

  return (
    <AdminSectionWorkspace sectionTitle="AI assistant" sectionDescription="How it is doing, and what it needs you to answer. It only learns what you approve here.">
      {state.status === "loading" ? <p role="status" className="text-body-regular text-text-secondary">Loading…</p> : null}
      {state.status === "not_set_up" ? (
        <p className="text-body-regular text-text-secondary">
          This page needs two new database tables. In Supabase, open the SQL Editor, run the file <code>supabase/agent-learning.sql</code>, then reload.
        </p>
      ) : null}
      {state.status === "error" ? (
        <div role="alert" className="flex items-center gap-3 text-body-regular text-text-secondary">
          {state.message}
          <Button variant="secondary" size="small" onClick={() => void load()}>Try again</Button>
        </div>
      ) : null}
      {state.status === "ready" ? (
        <>
          <SettingsGroup title="Questions it needs help with" description="Repeats are grouped, most asked first.">
            {state.data.questions.length === 0 ? <p className="py-3 text-body-regular text-text-secondary">Nothing waiting.</p> : null}
            {state.data.questions.map((group) => <OpenQuestionRow key={group.ids[0]} group={group} onSave={save} />)}
          </SettingsGroup>
          <AddFact onSave={save} />
          {state.data.facts.length > 0 ? (
            <SettingsGroup title="What you taught it">
              {state.data.facts.map((fact) => (
                <SettingsRow key={fact.id} label={fact.question} hint={fact.answer}>
                  <Button variant="secondary" size="small" aria-label={`Remove: ${fact.question}`} onClick={() => void save({ action: "delete_fact", id: fact.id }, "Removed.")}>Remove</Button>
                </SettingsRow>
              ))}
            </SettingsGroup>
          ) : null}
          <Health stats={state.data.stats} />
        </>
      ) : null}
    </AdminSectionWorkspace>
  );
}
