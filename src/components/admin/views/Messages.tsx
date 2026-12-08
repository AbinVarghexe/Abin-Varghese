"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import AdminSectionWorkspace, { Field, TextareaField, SettingsGroup, SettingsRow } from "@/components/admin/AdminSectionWorkspace";
import { RiDeleteBinLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Switch } from "@/components/base/switch/switch";
import { toast } from "sonner";
import { PillTab, PillTabList } from "@/components/base/tabs/pill-tab";
import { useAdmin } from "@/components/admin/AdminContext";

type ContactSettings = {
  introText: string;
  instagramUrl: string;
  linkedinUrl: string;
  contactEmail: string;
  formEnabled: boolean;
};

type ContactSubmission = {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  status: "unread" | "read" | "replied";
  createdAt: string;
};

const defaultSettings: ContactSettings = {
  introText: "I promise to reply within 24 hours, every time.",
  instagramUrl: "https://www.instagram.com/abeeeein/",
  linkedinUrl: "https://www.linkedin.com/in/toabinvarghese/",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "toabinvarghese@gmail.com",
  formEnabled: true,
};

export default function AdminContactPage() {
  const [settings, setSettings] = useState<ContactSettings>(defaultSettings);
  const [submissions, setSubmissions] = useState<ContactSubmission[]>([]);
  const [activeFilter, setActiveFilter] = useState<"all" | "unread" | "read" | "replied">("all");
  const [loading, setLoading] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);
  const { setSaveAction, setIsSaving, setStatusText } = useAdmin();

  // Must keep its identity between renders: the effect below hands it to the admin shell,
  // and a new function each render loops until React crashes the page.
  const saveSettings = useCallback(async () => {
    setSavingSettings(true);
    const toastId = toast.loading("Saving...");
    try {
      const response = await fetch("/api/admin/forms/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (!response.ok) throw new Error(`Save failed with ${response.status}`);
      toast.success("Saved.", { id: toastId });
    } catch {
      toast.error("Could not save.", { id: toastId });
    } finally {
      setSavingSettings(false);
    }
  }, [settings]);

  useEffect(() => {
    setSaveAction(saveSettings);
    setStatusText(savingSettings ? "Synchronizing..." : "System Standby");
    setIsSaving(savingSettings);
    
    return () => {
      setSaveAction(null);
    };
  }, [saveSettings, savingSettings, setSaveAction, setIsSaving, setStatusText]);

  const filteredSubmissions = useMemo(() => {
    if (activeFilter === "all") return submissions;
    return submissions.filter((s) => s.status === activeFilter);
  }, [activeFilter, submissions]);

  async function loadData() {
    setLoading(true);
    try {
      const [settingsRes, submissionsRes] = await Promise.all([
        fetch("/api/admin/forms/settings", { cache: "no-store" }),
        fetch("/api/admin/forms/submissions", { cache: "no-store" }),
      ]);

      if (settingsRes.ok) {
        const settingsData = await settingsRes.json();
        setSettings(settingsData.settings);
      }

      if (submissionsRes.ok) {
        const submissionsData = await submissionsRes.json();
        const rows: (ContactSubmission & { created_at?: string })[] = submissionsData.submissions || [];
        // The database column is created_at.
        setSubmissions(rows.map((row) => ({ ...row, createdAt: row.created_at ?? row.createdAt })));
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  async function updateStatus(id: string, status: ContactSubmission["status"]) {
    await fetch(`/api/admin/forms/submissions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });

    setSubmissions((current) =>
      current.map((item) => (item.id === id ? { ...item, status } : item))
    );
    toast.success(`Marked as ${status}.`);
  }

  async function deleteSubmission(id: string) {
    if (!confirm("Delete this message permanently?")) return;
    const toastId = toast.loading("Deleting...");
    await fetch(`/api/admin/forms/submissions/${id}`, { method: "DELETE" });
    setSubmissions((current) => current.filter((item) => item.id !== id));
    toast.success("Deleted.", { id: toastId });
  }

  if (loading) {
    return <p className="py-16 text-center text-body-regular text-text-secondary">Loading…</p>;
  }

  const unread = submissions.filter((s) => s.status === "unread").length;

  return (
    <AdminSectionWorkspace sectionTitle="Messages" sectionDescription="Messages from visitors and the details they see.">
      <SettingsGroup
        title="Inbox"
        description={`${unread} unread`}
        action={
          <PillTabList aria-label="Filter messages" className="flex flex-wrap gap-1">
            {(["all", "unread", "read", "replied"] as const).map((filter) => (
              <PillTab key={filter} variant="gray" isSelected={activeFilter === filter} onSelect={() => setActiveFilter(filter)} className="capitalize">
                {filter}
              </PillTab>
            ))}
          </PillTabList>
        }
      >
        {filteredSubmissions.length === 0 ? <p className="py-8 text-center text-body-regular text-text-secondary">No messages here.</p> : null}
        {filteredSubmissions.map((submission) => (
          <div key={submission.id} className="flex items-start gap-3 py-3">
            <span aria-hidden className={`mt-2 size-2 shrink-0 rounded-full ${submission.status === "unread" ? "bg-accent-500" : "bg-border-default"}`} />
            <div className="min-w-0 flex-1">
              <p className="text-body-medium text-text-primary">{submission.subject || "No subject"}</p>
              <p className="break-words text-caption-1-regular text-text-secondary">
                {submission.name} ·{" "}
                <a href={`mailto:${submission.email}`} className="text-accent-500 hover:underline">{submission.email}</a> ·{" "}
                {new Date(submission.createdAt).toLocaleDateString()}
              </p>
              <p className="mt-2 whitespace-pre-wrap break-words text-body-regular text-text-primary">{submission.message}</p>
              <div className="mt-3 flex items-center gap-2">
                <select
                  aria-label={`Status of message from ${submission.name}`}
                  value={submission.status}
                  onChange={(e) => updateStatus(submission.id, e.target.value as ContactSubmission["status"])}
                  className="h-8 rounded-lg border border-border-default bg-background-primary-default px-2 text-caption-1-medium text-text-primary"
                >
                  <option value="unread">Unread</option>
                  <option value="read">Read</option>
                  <option value="replied">Replied</option>
                </select>
                <Button size="small" variant="ghost" iconOnly leadingIcon={RiDeleteBinLine} aria-label={`Delete message from ${submission.name}`} onClick={() => deleteSubmission(submission.id)} />
              </div>
            </div>
          </div>
        ))}
      </SettingsGroup>

      <SettingsGroup title="Contact details" description="What visitors see.">
        <SettingsRow label="Introduction">
          <TextareaField className="w-full" hideLabel label="Introduction" value={settings.introText} onChange={(v) => setSettings({ ...settings, introText: v })} rows={3} />
        </SettingsRow>
        <SettingsRow label="Email">
          <Field className="w-full" hideLabel label="Email" value={settings.contactEmail} onChange={(v) => setSettings({ ...settings, contactEmail: v })} />
        </SettingsRow>
        <SettingsRow label="Instagram link">
          <Field className="w-full" hideLabel label="Instagram link" value={settings.instagramUrl} onChange={(v) => setSettings({ ...settings, instagramUrl: v })} />
        </SettingsRow>
        <SettingsRow label="LinkedIn link">
          <Field className="w-full" hideLabel label="LinkedIn link" value={settings.linkedinUrl} onChange={(v) => setSettings({ ...settings, linkedinUrl: v })} />
        </SettingsRow>
        <SettingsRow label="Contact form" hint="Accept messages from visitors.">
          <Switch aria-label="Accept messages from the contact form" isSelected={settings.formEnabled} onChange={(formEnabled) => setSettings({ ...settings, formEnabled })} />
        </SettingsRow>
      </SettingsGroup>
    </AdminSectionWorkspace>
  );
}
