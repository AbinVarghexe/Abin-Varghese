"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import AdminSectionWorkspace, { 
  SectionTitle, 
  Field, 
  TextareaField, 
  SectionPanel, 
} from "@/components/admin/AdminSectionWorkspace";
import { Mail, Settings, Trash2, Inbox, Instagram, Linkedin } from "lucide-react";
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
    <AdminSectionWorkspace
      sectionTitle="Contact"
      sectionDescription="Messages from visitors and the details they see."
      icon={Inbox}
    >
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <SectionPanel>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-title-3-semibold text-text-primary">
              Inbox <span className="text-body-regular text-text-secondary">{unread} unread</span>
            </h2>
            <PillTabList aria-label="Filter messages" className="flex flex-wrap gap-1">
              {(["all", "unread", "read", "replied"] as const).map((filter) => (
                <PillTab key={filter} variant="gray" isSelected={activeFilter === filter} onSelect={() => setActiveFilter(filter)} className="capitalize">
                  {filter}
                </PillTab>
              ))}
            </PillTabList>
          </div>

          {filteredSubmissions.length === 0 ? (
            <p className="py-12 text-center text-body-regular text-text-secondary">No messages here.</p>
          ) : (
            <ul className="mt-3 divide-y divide-separator-border">
              {filteredSubmissions.map((submission) => (
                <li key={submission.id} className="py-4">
                  <div className="flex items-start gap-3">
                    <span aria-hidden className={`mt-2 size-2 shrink-0 rounded-full ${submission.status === "unread" ? "bg-accent-500" : "bg-border-default"}`} />
                    <div className="min-w-0 flex-1">
                      <p className="text-body-semibold text-text-primary">{submission.subject || "No subject"}</p>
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
                          className="h-9 rounded-lg border border-border-default bg-background-primary-default px-2 text-caption-1-medium text-text-primary"
                        >
                          <option value="unread">Unread</option>
                          <option value="read">Read</option>
                          <option value="replied">Replied</option>
                        </select>
                        <button
                          type="button"
                          aria-label={`Delete message from ${submission.name}`}
                          onClick={() => deleteSubmission(submission.id)}
                          className="flex size-9 items-center justify-center rounded-lg border border-border-default text-text-secondary hover:border-red-600 hover:text-red-600"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </SectionPanel>

        <SectionPanel className="flex flex-col gap-5">
          <SectionTitle title="Contact details" copy="What visitors see." icon={Settings} />
          <TextareaField label="Introduction" value={settings.introText} onChange={(v) => setSettings({ ...settings, introText: v })} rows={3} />
          <Field label="Email" value={settings.contactEmail} onChange={(v) => setSettings({ ...settings, contactEmail: v })} icon={Mail} />
          <Field label="Instagram link" value={settings.instagramUrl} onChange={(v) => setSettings({ ...settings, instagramUrl: v })} icon={Instagram} />
          <Field label="LinkedIn link" value={settings.linkedinUrl} onChange={(v) => setSettings({ ...settings, linkedinUrl: v })} icon={Linkedin} />
          <label className="flex items-center justify-between gap-3 text-body-medium text-text-primary">
            Accept messages from the contact form
            <input
              type="checkbox"
              checked={settings.formEnabled}
              onChange={(e) => setSettings({ ...settings, formEnabled: e.target.checked })}
              className="size-5 accent-[var(--color-accent-500)]"
            />
          </label>
        </SectionPanel>
      </div>
    </AdminSectionWorkspace>
  );
}
