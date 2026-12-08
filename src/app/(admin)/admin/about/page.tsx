"use client";

import { useCallback, useEffect, useState } from "react";
import type React from "react";
import {
  Sparkles,
  BookOpen,
  User,
  History,
  Trophy,
  AlignLeft,
} from "lucide-react";
import AdminSectionWorkspace, {
  SectionTitle,
  Field,
  TextareaField,
  SectionPanel,
  ListEditor,
} from "@/components/admin/AdminSectionWorkspace";
import { toast } from "sonner";
import { useAdmin } from "@/components/admin/AdminContext";
import { aboutContentDefaults, type AboutContent } from "@/lib/about-content-defaults";
import { type SiteCopyContent, siteCopyDefaults } from "@/types/site-copy";

function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export default function AdminAboutPage() {
  const [about, setAbout] = useState<AboutContent>(aboutContentDefaults);
  const [siteCopy, setSiteCopy] = useState<SiteCopyContent>(siteCopyDefaults);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const { setSaveAction, setIsSaving, setStatusText } = useAdmin();

  const saveAbout = useCallback(async () => {
    setSaving(true);
    const toastId = toast.loading("Deploying About section updates...");
    try {
      const requests = [
        fetch("/api/admin/site-content", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "about", data: about }),
        }),
        fetch("/api/admin/site-copy", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ siteCopy }),
        }),
      ];

      const responses = await Promise.all(requests);
      const allOk = responses.every((r) => r.ok);

      if (!allOk) {
        throw new Error("One or more requests failed.");
      }

      toast.success("About workspace successfully synchronized.", { id: toastId });
    } catch {
      toast.error("Deployment failed. Check integrity logs.", { id: toastId });
    } finally {
      setSaving(false);
    }
  }, [about, siteCopy]);

  useEffect(() => {
    setSaveAction(saveAbout);
    setStatusText(saving ? "Deploying..." : "System Standby");
    setIsSaving(saving);
    
    return () => {
      setSaveAction(null);
    };
  }, [saveAbout, saving, setSaveAction, setIsSaving, setStatusText]);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [contentRes, copyRes] = await Promise.all([
          fetch("/api/admin/site-content", { cache: "no-store" }),
          fetch("/api/admin/site-copy", { cache: "no-store" }),
        ]);

        if (contentRes.ok) {
          const data = await contentRes.json();
          setAbout({ ...aboutContentDefaults, ...(data.about || {}) });
        }
        if (copyRes.ok) {
          const data = await copyRes.json();
          setSiteCopy({ ...siteCopyDefaults, ...(data.siteCopy || {}) });
        }
      } catch (error) {
        toast.error("Critical failure during workspace initialization.");
      } finally {
        setLoading(false);
      }
    }
    void loadData();
  }, []);

  function updateSiteCopy<K extends keyof SiteCopyContent>(field: K, value: SiteCopyContent[K]) {
    setSiteCopy((current) => ({ ...current, [field]: value }));
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] gap-8 bg-background-secondary-default/50 rounded-3xl border-[5px] border-border-default">
        <div className="relative">
          <div className="h-16 w-16 border-4 border-accent-500/10 border-t-[#0020d7] rounded-full animate-spin" />
          <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-accent-500" size={24} />
        </div>
        <p className="text-[14px] font-semibold text-text-primary uppercase tracking-[0.16em]">Initialising About Workspace</p>
      </div>
    );
  }

  return (
    <AdminSectionWorkspace
      sectionLabel="Visual Narrative"
      sectionTitle="About Management Workspace"
      sectionDescription="Curate your personal story, professional timeline, and identity assets."
      icon={BookOpen}
      iconColor="#0020d7"
    >
      <main className="max-w-[1400px] mx-auto space-y-10 pb-40">
              <div className="space-y-10">
                <SectionPanel className="p-10 bg-white/50 backdrop-blur-sm">
                  <SectionTitle 
                    title="Introduction" 
                    copy="Shown in the About Me section." 
                    icon={BookOpen} 
                  />
                  <TextareaField
                    label="About text"
                    value={siteCopy.aboutIntroBody}
                    onChange={(v) => updateSiteCopy("aboutIntroBody", v)}
                    rows={10}
                    icon={AlignLeft}
                  />
                </SectionPanel>

                <ListEditor
                  title="Professional Timeline"
                  addLabel="Register Milestone"
                  items={siteCopy.aboutTimelineEntries}
                  onAdd={() => {
                    const next = [...siteCopy.aboutTimelineEntries, { role: "New Role", organization: "", duration: "", copy: "", category: "experience" as const }];
                    updateSiteCopy("aboutTimelineEntries", next);
                  }}
                  onRemove={(idx) => {
                    const next = siteCopy.aboutTimelineEntries.filter((_, i) => i !== idx);
                    updateSiteCopy("aboutTimelineEntries", next);
                  }}
                  onMove={(idx, dir) => {
                    const next = [...siteCopy.aboutTimelineEntries];
                    const target = idx + dir;
                    if (target < 0 || target >= next.length) return;
                    [next[idx], next[target]] = [next[target], next[idx]];
                    updateSiteCopy("aboutTimelineEntries", next);
                  }}
                  icon={History}
                  renderItem={(entry, idx) => (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Field 
                        label="Designation / Role" 
                        value={entry.role} 
                        onChange={(v) => {
                          const next = [...siteCopy.aboutTimelineEntries];
                          next[idx] = { ...next[idx], role: v };
                          updateSiteCopy("aboutTimelineEntries", next);
                        }} 
                        icon={Sparkles} 
                      />
                      <Field 
                        label="Organization / Institute" 
                        value={entry.organization} 
                        onChange={(v) => {
                          const next = [...siteCopy.aboutTimelineEntries];
                          next[idx] = { ...next[idx], organization: v };
                          updateSiteCopy("aboutTimelineEntries", next);
                        }} 
                        icon={User} 
                      />
                      <Field 
                        label="Duration / Timeline" 
                        value={entry.duration} 
                        onChange={(v) => {
                          const next = [...siteCopy.aboutTimelineEntries];
                          next[idx] = { ...next[idx], duration: v };
                          updateSiteCopy("aboutTimelineEntries", next);
                        }} 
                        icon={History} 
                      />
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[11px] font-semibold uppercase tracking-widest text-neutral-400">Section</label>
                        <select
                          value={entry.category ?? "experience"}
                          onChange={(e) => {
                            const next = [...siteCopy.aboutTimelineEntries];
                            next[idx] = { ...next[idx], category: e.target.value as "experience" | "education" };
                            updateSiteCopy("aboutTimelineEntries", next);
                          }}
                          className="h-11 rounded-xl border border-black/10 bg-white px-3.5 text-sm text-neutral-900 outline-none focus:border-black/30"
                        >
                          <option value="experience">Experience</option>
                          <option value="education">Education</option>
                        </select>
                      </div>
                      <TextareaField 
                        label="Narrative Context" 
                        value={entry.copy} 
                        onChange={(v) => {
                          const next = [...siteCopy.aboutTimelineEntries];
                          next[idx] = { ...next[idx], copy: v };
                          updateSiteCopy("aboutTimelineEntries", next);
                        }} 
                        className="md:col-span-2"
                        rows={3}
                        icon={BookOpen}
                      />
                    </div>
                  )}
                />

                <ListEditor
                  title="Certifications & Accolades"
                  addLabel="Register Certificate"
                  items={siteCopy.homeReviewsItems}
                  onAdd={() => {
                    const next = [...siteCopy.homeReviewsItems, { id: uid("cert"), name: "New Achievement", content: "", designation: "Achievement", rating: 0 }];
                    updateSiteCopy("homeReviewsItems", next);
                  }}
                  onRemove={(idx) => {
                    const next = siteCopy.homeReviewsItems.filter((_, i) => i !== idx);
                    updateSiteCopy("homeReviewsItems", next);
                  }}
                  icon={Trophy}
                  renderItem={(item, idx) => (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Field 
                        label="Achievement Title" 
                        value={item.name} 
                        onChange={(v) => {
                          const next = [...siteCopy.homeReviewsItems];
                          next[idx] = { ...next[idx], name: v };
                          updateSiteCopy("homeReviewsItems", next);
                        }} 
                        icon={Trophy} 
                      />
                      <Field 
                        label="Category Label" 
                        value={item.designation || ""} 
                        onChange={(v) => {
                          const next = [...siteCopy.homeReviewsItems];
                          next[idx] = { ...next[idx], designation: v };
                          updateSiteCopy("homeReviewsItems", next);
                        }} 
                        icon={Sparkles} 
                      />
                      <TextareaField 
                        label="Achievement Narrative" 
                        value={item.content} 
                        onChange={(v) => {
                          const next = [...siteCopy.homeReviewsItems];
                          next[idx] = { ...next[idx], content: v };
                          updateSiteCopy("homeReviewsItems", next);
                        }} 
                        className="md:col-span-2"
                        rows={2}
                      />
                    </div>
                  )}
                />
              </div>
      </main>
    </AdminSectionWorkspace>
  );
}
