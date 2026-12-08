"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type React from "react";
import {
  ExternalLink,
  ImageIcon,
  Plus,
  Upload,
  Home,
  Package,
  FolderKanban,
  Building2,
  User,
  Trophy,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Trash2,
  Zap,
  Globe,
  ShieldCheck,
  Layout,
  AlignLeft,
} from "lucide-react";
import AdminSectionWorkspace, { 
  SectionTitle, 
  Field, 
  TextareaField, 
  SectionPanel, 
  TinyButton, 
  ListEditor, 
} from "@/components/admin/AdminSectionWorkspace";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { useAdmin } from "@/components/admin/AdminContext";

import { heroContentDefaults, type HeroContent } from "@/lib/hero-content-defaults";
import { homeContentDefaults, type HomeContent } from "@/lib/home-content-defaults";
import { type SiteCopyContent, siteCopyDefaults, type SiteCopyTool } from "@/types/site-copy";
import type { Achievement } from "@/lib/achievements";

type ProjectOption = {
  id: string;
  title: string;
  category?: string;
  imageUrl?: string;
  workspace?: string;
  liveUrl?: string | null;
};

type DraftAchievement = Achievement & { localId: string; persisted: boolean };

type HomeAdminTab = "hero" | "toolbox" | "projects" | "brands" | "about" | "achievements";

const homeAdminTabs: Array<{
  id: HomeAdminTab;
  label: string;
  description: string;
  icon: React.ElementType;
}> = [
  { id: "hero", label: "Hero Context", description: "Name, CTA, banner, socials", icon: Home },
  { id: "toolbox", label: "Toolbox Assets", description: "Categories, tools, icons", icon: Package },
  { id: "projects", label: "Featured Work", description: "Curated work selections", icon: FolderKanban },
  { id: "brands", label: "Brand Node", description: "Partner strip logos", icon: Building2 },
  { id: "about", label: "Identity", description: "Homepage bio narrative", icon: User },
  { id: "achievements", label: "Milestones", description: "Verified success cards", icon: Trophy },
];

const DESIGN_TOOL_DOMAINS = [
  "figma.com",
  "behance.net",
  "dribbble.com",
  "pinterest.com",
  "pinterest.co",
  "canva.com",
  "sketch.com",
  "invisionapp.com",
  "adobe.com",
  "framer.com",
  "zeplin.io",
  "miro.com",
];

function isLiveWebsiteUrl(url?: string | null): boolean {
  if (!url) return false;
  try {
    const hostname = new URL(url).hostname.toLowerCase();
    return !DESIGN_TOOL_DOMAINS.some(d => hostname === d || hostname.endsWith(`.${d}`));
  } catch {
    return false;
  }
}

function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export default function AdminHomePage() {
  const [hero, setHero] = useState<HeroContent>(heroContentDefaults);
  const [home, setHome] = useState<HomeContent>(homeContentDefaults);
  const [siteCopy, setSiteCopy] = useState<SiteCopyContent>(siteCopyDefaults);
  const [projects, setProjects] = useState<ProjectOption[]>([]);
  const [achievements, setAchievements] = useState<DraftAchievement[]>([]);
  const [deletedAchievementIds, setDeletedAchievementIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<HomeAdminTab>("hero");
  const saveInFlightRef = useRef(false);

  const { setSaveAction, setIsSaving, setStatusText } = useAdmin();

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [contentRes, copyRes, projectsRes, achievementsRes] = await Promise.all([
          fetch("/api/admin/site-content", { cache: "no-store" }),
          fetch("/api/admin/site-copy", { cache: "no-store" }),
          fetch("/api/admin/all-projects", { cache: "no-store" }),
          fetch("/api/admin/achievements", { cache: "no-store" }),
        ]);

        if (contentRes.ok) {
          const data = await contentRes.json();
          setHero(data.hero || heroContentDefaults);
          setHome({ ...homeContentDefaults, ...(data.home || {}) });
        }
        if (copyRes.ok) {
          const data = await copyRes.json();
          setSiteCopy({ ...siteCopyDefaults, ...(data.siteCopy || {}) });
        }
        if (projectsRes.ok) setProjects(await projectsRes.json());
        if (achievementsRes.ok) {
          const data: Achievement[] = await achievementsRes.json();
          setAchievements(
            data.map((item) => ({
              ...item,
              localId: item.id || uid("achievement"),
              persisted: Boolean(item.id),
            }))
          );
        }
      } catch {
        toast.error("Initialization failure. System offline.");
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  const selectedProjects = useMemo(() => siteCopy.homeRecentWebProjectIds || [], [siteCopy.homeRecentWebProjectIds]);

  function updateSiteCopy<K extends keyof SiteCopyContent>(field: K, value: SiteCopyContent[K]) {
    setSiteCopy((current) => ({ ...current, [field]: value }));
  }

  async function uploadLogo(file: File, onUrl: (url: string) => void) {
    const formData = new FormData();
    formData.append("file", file);
    const toastId = toast.loading("Uploading asset...");
    const response = await fetch("/api/admin/upload/logo", { method: "POST", body: formData });
    if (!response.ok) {
      toast.error("Asset upload failed.", { id: toastId });
      return;
    }
    const data = await response.json();
    onUrl(data.url);
    toast.success("Asset live.", { id: toastId });
  }

  function moveSelectedProject(id: string, direction: -1 | 1) {
    const current = [...selectedProjects];
    const index = current.indexOf(id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= current.length) return;
    [current[index], current[target]] = [current[target], current[index]];
    updateSiteCopy("homeRecentWebProjectIds", current);
  }

  function toggleProject(id: string) {
    const current = selectedProjects;
    updateSiteCopy(
      "homeRecentWebProjectIds",
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  }
  function addAchievement() {
    const achievementId = crypto.randomUUID();
    const newAchievement: DraftAchievement = {
      id: achievementId,
      localId: uid("achievement"),
      title: "New Achievement",
      description: "Description",
      date: new Date().toISOString().split("T")[0],
      category: "Award",
      imageUrl: "",
      externalLink: "",
      featured: false,
      orderIndex: achievements.length,
      persisted: false,
    };
    setAchievements([...achievements, newAchievement]);
  }

  function updateAchievement(localId: string, updates: Partial<DraftAchievement>) {
    setAchievements(achievements.map((a) => (a.localId === localId ? { ...a, ...updates } : a)));
  }

  function removeAchievement(localId: string) {
    const target = achievements.find((a) => a.localId === localId);
    if (target?.id) {
      setDeletedAchievementIds((prev) => [...prev, target.id as string]);
    }
    setAchievements(achievements.filter((a) => a.localId !== localId));
  }

  const saveHome = useCallback(async () => {
    if (saveInFlightRef.current) {
      return;
    }

    saveInFlightRef.current = true;
    setSaving(true);
    const toastId = toast.loading("Deploying homepage updates...");
    try {
      const uniqueAchievements = Array.from(
        new Map(achievements.map((item) => [item.id || item.localId, item] as const)).values()
      );

      const requests = [
        fetch("/api/admin/site-content", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "hero", data: hero }),
        }),
        fetch("/api/admin/site-content", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "home", data: home }),
        }),
        fetch("/api/admin/site-copy", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ siteCopy }),
        }),
      ];

      for (const id of deletedAchievementIds) {
        requests.push(fetch(`/api/admin/achievements/${id}`, { method: "DELETE" }));
      }

      for (const item of uniqueAchievements) {
        const payload = {
          id: item.id || undefined,
          title: item.title,
          description: item.description,
          date: item.date?.trim() ? item.date.trim() : null,
          category: item.category?.trim() || "Achievement",
          imageUrl: item.imageUrl || "",
          externalLink: item.externalLink || "",
          featured: item.featured,
          orderIndex: item.orderIndex,
        };
        requests.push(
          fetch(item.persisted && item.id ? `/api/admin/achievements/${item.id}` : "/api/admin/achievements", {
            method: item.persisted && item.id ? "PUT" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        );
      }

      const responses = await Promise.all(requests);
      const allOk = responses.every(r => r.ok);

      if (!allOk) {
        throw new Error("One or more requests failed.");
      }

      setAchievements((current) =>
        current.map((item) => ({
          ...item,
          persisted: Boolean(item.id) || item.persisted,
        }))
      );
      setDeletedAchievementIds([]);
      toast.success("Homepage successfully synchronized.", { id: toastId });
    } catch {
      toast.error("Deployment failed. Check integrity logs.", { id: toastId });
    } finally {
      setSaving(false);
      saveInFlightRef.current = false;
    }
  }, [achievements, deletedAchievementIds, hero, home, siteCopy]);

  useEffect(() => {
    setSaveAction(saveHome);
    setStatusText(saving ? "Deploying..." : "System Standby");
    setIsSaving(saving);

    return () => {
      setSaveAction(null);
    };
  }, [saveHome, saving, setSaveAction, setIsSaving, setStatusText]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] gap-8 bg-background-secondary-default/50 rounded-3xl border-[5px] border-border-default">
        <div className="relative">
          <div className="h-16 w-16 border-4 border-accent-500/10 border-t-[#0020d7] rounded-full animate-spin" />
          <Globe className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-accent-500" size={24} />
        </div>
        <p className="text-[14px] font-semibold text-text-primary uppercase tracking-[0.16em]">Initialising Command Deck</p>
      </div>
    );
  }

  return (
    <AdminSectionWorkspace
      sectionLabel="Core Engine"
      sectionTitle="Central Command Deck"
      sectionDescription="Orchestrate your public presence. Unified control for all homepage modules and assets."
      icon={Globe}
      iconColor="#0020d7"
    >
      <HomeAdminTabs activeTab={activeTab} onChange={setActiveTab} />

      <main className="max-w-[1400px] mx-auto space-y-10 pb-40">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              {activeTab === "hero" && (
                <SectionPanel className="flex flex-col gap-10 bg-white/50 backdrop-blur-sm">
                  <SectionTitle title="Hero Identity" copy="Primary name and CTA label shown in the hero section." icon={Layout} />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <Field label="Primary Designation (Name)" value={hero.heroName} onChange={(v) => setHero({ ...hero, heroName: v })} icon={User} />
                    <Field label="Primary CTA Label" value={hero.heroCtaPrimaryLabel} onChange={(v) => setHero({ ...hero, heroCtaPrimaryLabel: v })} icon={Zap} />
                  </div>

                  <div className="pt-10 border-t-2 border-separator-border">
                    <SectionTitle
                      title="Role Marquee"
                      copy="Comma-separated roles for the crossed scrolling ribbons below the hero."
                      icon={Sparkles}
                    />
                    <div className="mt-8 grid grid-cols-1 gap-6">
                      <TextareaField
                        label="Scrolling banner phrases"
                        placeholder="Web Developer, Graphic Designer, Motion Designer"
                        rows={3}
                        value={home.scrollingBannerItems}
                        onChange={(v) => setHome({ ...home, scrollingBannerItems: v })}
                        icon={AlignLeft}
                      />
                    </div>
                  </div>

                  <div className="pt-10 border-t-2 border-separator-border">
                    <SectionTitle title="Social Nodes" copy="Direct links to external professional ecosystems." icon={Globe} />
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mt-10">
                      {(Object.keys(home.socialLinks) as Array<keyof HomeContent["socialLinks"]>).map((key) => (
                        <div key={key} className="p-6 rounded-2xl bg-white border-2 border-border-default hover:border-accent-500/10 transition-all shadow-sm">
                          <Field
                            label={key.charAt(0).toUpperCase() + key.slice(1)}
                            value={home.socialLinks[key]}
                            onChange={(v) => setHome({ ...home, socialLinks: { ...home.socialLinks, [key]: v } })}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </SectionPanel>
              )}

              {activeTab === "toolbox" && (
                <SectionPanel className="flex flex-col gap-8">
                  <SectionTitle title="Creative Toolbox" copy="Curate the technology stack and design tools." icon={Package} />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Field label="Module Heading" value={siteCopy.homeToolboxHeading} onChange={(v) => updateSiteCopy("homeToolboxHeading", v)} icon={Package} />
                    <TextareaField label="Module Narrative" value={siteCopy.homeToolboxIntro} onChange={(v) => updateSiteCopy("homeToolboxIntro", v)} rows={2} icon={AlignLeft} />
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-6">
                    {siteCopy.homeToolCategories.map((item, idx) => (
                      <div key={item.id} className="p-4 rounded-2xl bg-white border-2 border-border-default">
                        <div className="grid grid-cols-1 gap-4">
                          <Field label="Domain Name" value={item.name} onChange={(v) => {
                            const next = [...siteCopy.homeToolCategories];
                            next[idx] = { ...next[idx], name: v };
                            updateSiteCopy("homeToolCategories", next);
                          }} />
                          <Field label="Brief Description" value={item.description} onChange={(v) => {
                            const next = [...siteCopy.homeToolCategories];
                            next[idx] = { ...next[idx], description: v };
                            updateSiteCopy("homeToolCategories", next);
                          }} />
                        </div>
                        <div className="flex items-center justify-end mt-2">
                          <button type="button" onClick={() => updateSiteCopy("homeToolCategories", siteCopy.homeToolCategories.filter((_, i) => i !== idx))}
                            className="text-sm text-[#d63939] hover:underline">
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                    <button 
                      type="button" 
                      onClick={() => updateSiteCopy("homeToolCategories", [...siteCopy.homeToolCategories, { id: uid("cat"), name: "New Domain", description: "" }])}
                      className="flex flex-col items-center justify-center p-8 rounded-2xl border-[3px] border-dashed border-border-default bg-white/50 hover:bg-white hover:border-accent-500/30 transition-all gap-4 group"
                    >
                      <div className="h-10 w-10 rounded-full bg-background-secondary-default flex items-center justify-center text-text-secondary group-hover:bg-accent-500 group-hover:text-white transition-all">
                        <Plus size={20} strokeWidth={3} />
                      </div>
                      <span className="text-[11px] font-semibold text-text-secondary uppercase tracking-widest group-hover:text-text-primary">Add Domain</span>
                    </button>
                  </div>

                  <ToolboxToolsEditor
                    categories={siteCopy.homeToolCategories}
                    tools={siteCopy.homeTools}
                    onChange={(t) => updateSiteCopy("homeTools", t)}
                    onUpload={uploadLogo}
                  />
                </SectionPanel>
              )}

              {activeTab === "projects" && (
                <SectionPanel className="flex flex-col gap-10 bg-white/50 backdrop-blur-sm">
                  <SectionTitle title="Featured Repository" copy="Select and order coding projects shown in the Selected Deployments showcase." icon={FolderKanban} />

                  <div className="p-10 rounded-3xl bg-background-secondary-default border-2 border-border-default">
                    <h4 className="text-[15px] font-semibold text-text-primary mb-8 flex items-center gap-3">
                      <ShieldCheck size={20} className="text-accent-500" /> Selection Interface
                    </h4>
                                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {(() => {
                          const liveProjects = projects.filter(p => isLiveWebsiteUrl(p.liveUrl) && p.workspace !== "designing");
                          if (liveProjects.length === 0) {
                            return <p className="col-span-full text-center text-text-secondary">No live projects available.</p>;
                          }
                          return liveProjects.map(p => {
                            const active = selectedProjects.includes(p.id);
                            return (
                              <button 
                                key={p.id} 
                                onClick={() => toggleProject(p.id)}
                                className={`group/card rounded-2xl border-2 text-left transition-all active:scale-[0.97] overflow-hidden ${
                                  active ? "bg-white border-accent-500 shadow-2xl shadow-black/10 ring-4 ring-accent-500/5" : "bg-white/50 border-border-default opacity-60 hover:opacity-100 hover:border-accent-500/20"
                                }`}
                              >
                                {p.imageUrl ? (
                                  <div className="aspect-video w-full bg-background-secondary-default overflow-hidden relative">
                                    <img src={p.imageUrl} alt={p.title} className="w-full h-full object-cover transition-transform duration-500 group-hover/card:scale-105" />
                                    {active && (
                                      <div className="absolute top-2 right-2 h-6 w-6 rounded-full bg-accent-500 flex items-center justify-center shadow-lg">
                                        <ShieldCheck size={12} className="text-white" />
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <div className="aspect-video w-full bg-background-secondary-default flex items-center justify-center">
                                    <ImageIcon size={28} className="text-text-secondary opacity-20" />
                                  </div>
                                )}
                                <div className="p-4 space-y-2">
                                  <p className="text-[14px] font-semibold truncate tracking-tight">{p.title}</p>
                                  <p className="text-[11px] text-text-secondary uppercase font-semibold tracking-widest">{p.category || "General"}</p>
                                  {p.liveUrl && (
                                    <p className="text-[11px] text-accent-500 truncate flex items-center gap-1 font-semibold opacity-70">
                                      <Globe size={10} strokeWidth={2.5} />
                                      {p.liveUrl.replace(/^https?:\/\//, "")}
                                    </p>
                                  )}
                                </div>
                              </button>
                            );
                          });
                        })()}
                      </div>
                  </div>

                  <div className="space-y-4">
                    <p className="text-[11px] font-semibold text-text-secondary uppercase tracking-[0.16em] px-2">Active Sequencing</p>
                    <div className="space-y-3">
                      {selectedProjects.map((id, idx) => {
                        const p = projects.find(x => x.id === id);
                        return (
                          <div key={id} className="flex items-center justify-between p-5 rounded-2xl bg-white border-2 border-border-default group hover:border-accent-500/30 transition-all">
                            <div className="flex items-center gap-5">
                              <div className="h-10 w-10 rounded-2xl bg-background-secondary-default border border-border-default flex items-center justify-center text-[14px] font-semibold text-text-primary">{idx + 1}</div>
                              <p className="text-[14px] font-semibold tracking-tight">{p?.title || id}</p>
                            </div>
                            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
                              <TinyButton onClick={() => moveSelectedProject(id, -1)}><ArrowUp size={14} strokeWidth={2.5} /></TinyButton>
                              <TinyButton onClick={() => moveSelectedProject(id, 1)}><ArrowDown size={14} strokeWidth={2.5} /></TinyButton>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </SectionPanel>
              )}

              {activeTab === "brands" && (
                <SectionPanel className="flex flex-col gap-10 bg-white/50 backdrop-blur-sm">
                  <SectionTitle title="Partner Ecosystem" copy="Manage the scrolling brand strip logos." icon={Building2} />
                  <ListEditor
                    title="Logo Index"
                    addLabel="Add Brand"
                    items={home.scrollingLogos}
                    onAdd={() => setHome({ ...home, scrollingLogos: [...home.scrollingLogos, ""] })}
                    onRemove={(idx) => setHome({ ...home, scrollingLogos: home.scrollingLogos.filter((_, i) => i !== idx) })}
                    renderItem={(logo, idx) => (
                      <div className="flex items-center gap-8 p-4 rounded-2xl bg-background-secondary-default/50 border-2 border-transparent hover:border-accent-500/20 transition-all">
                        <div className="h-24 w-24 rounded-2xl bg-white flex items-center justify-center border-2 border-border-default overflow-hidden p-4 shadow-sm ring-4 ring-transparent hover:ring-accent-500/5 transition-all shrink-0">
                          {logo ? <img src={logo} className="w-full h-full object-contain" /> : <ImageIcon className="text-text-secondary opacity-30" size={32} />}
                        </div>
                        <div className="flex-1 space-y-4">
                          <Field label="Logo URI" value={logo} onChange={(v) => {
                            const next = [...home.scrollingLogos];
                            next[idx] = v;
                            setHome({ ...home, scrollingLogos: next });
                          }} />
                          <div className="flex items-center gap-3">
                            <input 
                              type="file" 
                              className="hidden" 
                              id={`brand-upload-${idx}`} 
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) uploadLogo(f, (url) => {
                                  const next = [...home.scrollingLogos];
                                  next[idx] = url;
                                  setHome({ ...home, scrollingLogos: next });
                                });
                              }} 
                            />
                            <button 
                              onClick={() => document.getElementById(`brand-upload-${idx}`)?.click()}
                              className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-border-default text-[11px] font-semibold uppercase tracking-widest hover:bg-neutral-950 hover:text-white transition-all active:scale-95 shadow-sm"
                            >
                              <Upload size={12} strokeWidth={2.5} />
                              Replace Asset
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  />
                </SectionPanel>
              )}

              {activeTab === "about" && (
                <SectionPanel className="flex flex-col gap-8 bg-white/50 backdrop-blur-sm">
                  <SectionTitle title="Identity Narrative" copy="Opening bio paragraph displayed in the homepage About section." icon={User} />
                  <TextareaField label="Homepage Bio Narrative" value={siteCopy.homeAboutBody} onChange={(v) => updateSiteCopy("homeAboutBody", v)} rows={8} icon={AlignLeft} />
                </SectionPanel>
              )}

              {activeTab === "achievements" && (
                <ListEditor
                  title="Highlighted Milestones"
                  addLabel="Register Achievement"
                  items={achievements}
                  onAdd={addAchievement}
                  onRemove={(idx) => removeAchievement(achievements[idx].localId)}
                  icon={Trophy}
                  renderItem={(achievement) => (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                      <div className="md:col-span-5 space-y-6">
                        <div className="aspect-video rounded-3xl bg-background-secondary-default border-4 border-border-default flex items-center justify-center overflow-hidden relative group shadow-inner">
                          {achievement.imageUrl ? (
                            <img src={achievement.imageUrl} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                          ) : (
                            <ImageIcon size={48} className="text-text-secondary opacity-20" />
                          )}
                          <input 
                            type="file" 
                            className="hidden" 
                            id={`achievement-img-${achievement.localId}`} 
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) uploadLogo(f, (url) => updateAchievement(achievement.localId, { imageUrl: url }));
                            }}
                          />
                          <div 
                            onClick={() => document.getElementById(`achievement-img-${achievement.localId}`)?.click()}
                            className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer pointer-events-auto"
                          >
                             <div className="bg-white/20 backdrop-blur-md rounded-full p-4 border border-white/30">
                               <Upload size={24} className="text-white" />
                             </div>
                          </div>
                        </div>
                        <Field label="Evidence Asset URI" value={achievement.imageUrl} onChange={(v) => updateAchievement(achievement.localId, { imageUrl: v })} icon={ImageIcon} />
                      </div>
                      
                      <div className="md:col-span-7 grid grid-cols-1 gap-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <Field label="Achievement Title" value={achievement.title} onChange={(v) => updateAchievement(achievement.localId, { title: v })} icon={Sparkles} />
                          <Field label="Category Label" value={achievement.category} onChange={(v) => updateAchievement(achievement.localId, { category: v })} icon={Package} />
                          <Field label="Completion Date" value={achievement.date || ""} onChange={(v) => updateAchievement(achievement.localId, { date: v })} icon={Globe} />
                          <Field label="Evidence Link" value={achievement.externalLink} onChange={(v) => updateAchievement(achievement.localId, { externalLink: v })} icon={ExternalLink} />
                        </div>
                        
                        <div className="flex items-center gap-4 p-6 rounded-2xl bg-background-secondary-default/50 border-2 border-border-default shadow-sm">
                           <input 
                             type="checkbox" 
                             checked={achievement.featured} 
                             onChange={(e) => updateAchievement(achievement.localId, { featured: e.target.checked })}
                             className="h-6 w-6 rounded-lg border-2 border-border-default text-accent-500 focus:ring-accent-500/20"
                           />
                           <span className="text-[14px] font-semibold text-text-primary uppercase tracking-widest opacity-80">Feature in High-Priority Highlights</span>
                        </div>

                        <TextareaField label="Narrative Context" value={achievement.description} onChange={(v) => updateAchievement(achievement.localId, { description: v })} rows={3} icon={AlignLeft} />
                      </div>
                    </div>
                  )}
                />
              )}
            </motion.div>
          </AnimatePresence>

        </main>

    </AdminSectionWorkspace>
  );
}



// Field definition moved to import from AdminSectionWorkspace


function HomeAdminTabs({
  activeTab,
  onChange,
}: {
  activeTab: HomeAdminTab;
  onChange: (tab: HomeAdminTab) => void;
}) {
  return (
    <div className="rounded-3xl border border-black/5 bg-white p-1.5 shadow-[0_8px_40px_-12px_rgba(0,0,0,0.1)] sticky top-28 z-20 mx-auto max-w-[1400px] mb-12">
      <div className="flex items-center overflow-x-auto scrollbar-hide no-scrollbar gap-1 p-1">
        {homeAdminTabs.map((tab) => {
          const active = activeTab === tab.id;
          const Icon = tab.icon as React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              className={`flex items-center gap-4 rounded-3xl px-6 py-4 text-left transition-all relative group whitespace-nowrap ${
                active
                  ? "bg-accent-500/[0.03] ring-1 ring-accent-500/20 shadow-sm"
                  : "bg-transparent text-text-tertiary hover:bg-black/[0.02]"
              }`}
            >
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl transition-all ${
                active 
                  ? "bg-accent-500 text-white shadow-lg shadow-accent-500/20" 
                  : "bg-background-secondary-default text-text-tertiary group-hover:bg-background-secondary-hover"
              }`}>
                <Icon size={18} strokeWidth={active ? 2.5 : 2} />
              </div>
              <div className="flex flex-col">
                <span className={`text-[13px] font-semibold tracking-tight transition-colors ${
                  active ? "text-accent-500" : "text-text-primary"
                }`}>
                  {tab.label}
                </span>
                <span className={`text-[11px] font-medium transition-colors ${
                  active ? "text-accent-500/60" : "text-text-tertiary"
                }`}>
                  {tab.description}
                </span>
              </div>
              {active && (
                <motion.div
                  layoutId="activeTabPill"
                  className="absolute inset-0 border-2 border-accent-500 rounded-3xl pointer-events-none"
                  initial={false}
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ToolboxToolsEditor({
  categories,
  tools,
  onChange,
  onUpload,
}: {
  categories: SiteCopyContent["homeToolCategories"];
  tools: SiteCopyTool[];
  onChange: (tools: SiteCopyTool[]) => void;
  onUpload: (file: File, onUrl: (url: string) => void) => Promise<void>;
}) {
  const [activeCategory, setActiveCategory] = useState(categories[0]?.id || "all");
  const [expandedToolId, setExpandedToolId] = useState<string | null>(null);
  const categoryOptions = categories.map((category) => ({ label: category.name, value: category.id }));
  const visibleTools = activeCategory === "all" ? tools : tools.filter((tool) => tool.category === activeCategory);

  function addTool(category = categories[0]?.id || "design") {
    onChange([
      ...tools,
      {
        id: uid("tool"),
        name: "New Tool",
        description: "",
        icon: "https://skillicons.dev/icons?i=vscode",
        category,
        url: "",
      },
    ]);
    setActiveCategory(category);
  }

  function updateTool(id: string, patch: Partial<SiteCopyTool>) {
    onChange(tools.map((tool) => (tool.id === id ? { ...tool, ...patch } : tool)));
  }

  function removeTool(id: string) {
    onChange(tools.filter((tool) => tool.id !== id));
  }

  return (
    <div className="mt-10 rounded-3xl border-2 border-border-default bg-background-secondary-default/40 p-10">
      <div className="flex flex-wrap items-center justify-between gap-6 mb-8">
        <div>
          <h4 className="text-[18px] font-semibold text-text-primary tracking-tight">System Toolbox</h4>
          <p className="mt-1.5 text-[14px] text-text-secondary font-medium leading-relaxed">Preview icons, assign categories, and manage redirection protocols.</p>
        </div>
        <button 
          onClick={() => addTool(activeCategory === "all" ? undefined : activeCategory)}
          className="flex items-center gap-2.5 px-6 py-2.5 rounded-full bg-accent-500 text-white text-[11px] font-semibold uppercase tracking-widest hover:bg-accent-500/90 transition-all active:scale-95 shadow-xl shadow-accent-500/20"
        >
          <Plus size={14} strokeWidth={3} />
          Add Tool
        </button>
      </div>

      <div className="flex flex-wrap gap-2.5 mb-10">
        <button
          type="button"
          onClick={() => setActiveCategory("all")}
          className={`rounded-full px-6 py-2 text-[11px] font-semibold uppercase tracking-widest transition-all ${activeCategory === "all" ? "bg-neutral-950 text-white shadow-xl shadow-black/20" : "bg-white border-2 border-border-default text-text-secondary hover:bg-background-secondary-hover"}`}
        >
          All <span className="ml-2 opacity-40">{tools.length}</span>
        </button>
        {categories.map((category) => {
          const count = tools.filter((tool) => tool.category === category.id).length;
          return (
            <button
              key={category.id}
              type="button"
              onClick={() => setActiveCategory(category.id)}
              className={`rounded-full px-6 py-2 text-[11px] font-semibold uppercase tracking-widest transition-all ${activeCategory === category.id ? "bg-neutral-950 text-white shadow-xl shadow-black/20" : "bg-white border-2 border-border-default text-text-secondary hover:bg-background-secondary-hover"}`}
            >
              {category.name} <span className="ml-2 opacity-40">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {visibleTools.map((tool) => (
          <div key={tool.id} className="rounded-3xl border-2 border-border-default bg-white p-8 shadow-sm hover:shadow-2xl hover:border-accent-500/20 transition-all group relative overflow-hidden">
            <div className="flex items-start gap-6 relative z-10">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-background-secondary-default border border-border-default p-4 shadow-inner ring-4 ring-transparent group-hover:ring-accent-500/5 transition-all">
                {tool.icon ? (
                  <img src={tool.icon} alt="" className="h-full w-full object-contain" />
                ) : (
                  <ImageIcon className="size-10 text-text-secondary opacity-20" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <input
                    value={tool.name}
                    onChange={(event) => updateTool(tool.id, { name: event.target.value })}
                    placeholder="Tool name"
                    className="min-w-[160px] flex-1 border-0 border-b-2 border-separator-border bg-transparent px-0 py-1 text-[18px] font-semibold text-text-primary outline-none focus:border-accent-500 transition-all"
                  />
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setExpandedToolId(expandedToolId === tool.id ? null : tool.id)}
                      className={`px-4 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-widest transition-all ${expandedToolId === tool.id ? "bg-accent-500 text-white shadow-lg shadow-accent-500/20" : "bg-background-secondary-default text-text-secondary hover:bg-background-secondary-hover"}`}
                    >
                      {expandedToolId === tool.id ? "Done" : "Details"}
                    </button>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-[1fr_auto]">
                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-widest text-text-secondary opacity-60 ml-1">Classification</p>
                    <select 
                      value={tool.category} 
                      onChange={(e) => updateTool(tool.id, { category: e.target.value })}
                      className="w-full bg-background-secondary-default border-2 border-border-default rounded-full px-5 py-2 text-[12px] font-semibold text-text-primary outline-none focus:border-accent-500 appearance-none"
                    >
                      {categoryOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                    </select>
                  </div>
                  <label className="flex items-end">
                    <span className="sr-only">Upload icon</span>
                    <span className="inline-flex cursor-pointer items-center rounded-full border-2 border-border-default bg-white px-5 py-2 text-[11px] font-semibold uppercase tracking-widest text-text-secondary hover:bg-neutral-950 hover:text-white transition-all shadow-sm">
                      <Upload className="mr-2 size-3.5" strokeWidth={2.5} />
                      Asset Upload
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          if (!file) return;
                          void onUpload(file, (url) => updateTool(tool.id, { icon: url }));
                        }}
                      />
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t-2 border-separator-border">
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-text-secondary opacity-60 ml-1">Icon Intelligence</p>
              <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-hide">
                {toolIconPresets.map((preset) => (
                  <button
                    key={`${tool.id}-${preset.name}`}
                    type="button"
                    title={preset.name}
                    onClick={() => updateTool(tool.id, { icon: preset.icon })}
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 bg-white p-2.5 transition-all active:scale-90 ${tool.icon === preset.icon ? "border-accent-500 bg-accent-500/5 shadow-xl shadow-accent-500/10" : "border-separator-border hover:border-accent-500/20"}`}
                  >
                    <img src={preset.icon} alt={preset.name} className="h-full w-full object-contain" />
                  </button>
                ))}
              </div>
            </div>

            {expandedToolId === tool.id ? (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="mt-6 grid grid-cols-1 gap-6 rounded-2xl bg-background-secondary-default/50 p-6 border-2 border-border-default"
              >
                <Field label="Custom icon URL" value={tool.icon} onChange={(value) => updateTool(tool.id, { icon: value })} />
                <Field label="Redirect URL" value={tool.url || ""} onChange={(value) => updateTool(tool.id, { url: value })} />
                <TextareaField label="Description" value={tool.description} onChange={(value) => updateTool(tool.id, { description: value })} className="md:col-span-2" rows={3} />
              </motion.div>
            ) : null}

            <div className="mt-6 flex justify-between items-center">
              <div className="flex items-center gap-2">
                {tool.url && <div className="px-3 py-1 rounded-full bg-[#34c759]/10 text-[#34c759] text-[11px] font-semibold uppercase tracking-widest border border-[#34c759]/20">Linked</div>}
              </div>
              <button 
                type="button" 
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[#ff3b30] text-[11px] font-semibold uppercase tracking-widest hover:bg-[#ff3b30]/10 transition-all" 
                onClick={() => removeTool(tool.id)}
              >
                <Trash2 size={12} strokeWidth={2.5} />
                Detach
              </button>
            </div>
            
            {/* Hover decoration */}
            <div className="absolute -top-10 -right-10 h-24 w-24 bg-accent-500 rounded-full blur-[60px] opacity-0 group-hover:opacity-[0.03] transition-opacity" />
          </div>
        ))}
        {visibleTools.length === 0 ? (
          <div className="lg:col-span-2 rounded-3xl border-4 border-dashed border-border-default bg-white p-16 text-center">
            <div className="h-20 w-20 rounded-2xl bg-background-secondary-default flex items-center justify-center mx-auto mb-6">
              <Package className="size-10 text-text-secondary opacity-30" />
            </div>
            <p className="text-[16px] font-semibold text-text-primary tracking-tight">Empty Classification Repository</p>
            <p className="text-[13px] text-text-secondary mt-2 mb-8 font-medium">Add tools to populate this system module.</p>
            <button 
              onClick={() => addTool(activeCategory === "all" ? undefined : activeCategory)}
              className="px-8 py-3 rounded-full bg-neutral-950 text-white text-[11px] font-semibold uppercase tracking-widest hover:bg-accent-500 transition-all shadow-xl shadow-black/20"
            >
              Add First Tool
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

const toolIconPresets = [
  { name: "VS Code", icon: "https://skillicons.dev/icons?i=vscode" },
  { name: "Figma", icon: "https://skillicons.dev/icons?i=figma" },
  { name: "React", icon: "https://skillicons.dev/icons?i=react" },
  { name: "Next.js", icon: "https://skillicons.dev/icons?i=nextjs" },
  { name: "TypeScript", icon: "https://skillicons.dev/icons?i=ts" },
  { name: "Tailwind", icon: "https://skillicons.dev/icons?i=tailwind" },
  { name: "Node.js", icon: "https://skillicons.dev/icons?i=nodejs" },
  { name: "Supabase", icon: "https://skillicons.dev/icons?i=supabase" },
  { name: "PostgreSQL", icon: "https://skillicons.dev/icons?i=postgres" },
  { name: "Adobe Illustrator", icon: "https://skillicons.dev/icons?i=ai" },
  { name: "Adobe Photoshop", icon: "https://skillicons.dev/icons?i=ps" },
];




