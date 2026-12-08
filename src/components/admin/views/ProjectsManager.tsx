"use client";

import { PillTab, PillTabList } from "@/components/base/tabs/pill-tab";
import { useEffect, useMemo, useState, useCallback } from "react";
import { RiAddLine, RiDeleteBinLine, RiImageLine, RiUpload2Line } from "@remixicon/react";
import { toast } from "sonner";
import AdminSectionWorkspace, { SettingsGroup, SettingsRow, Field, TextareaField, SelectField } from "@/components/admin/AdminSectionWorkspace";
import FieldList from "@/components/admin/FieldList";
import { useAdmin } from "@/components/admin/AdminContext";
import { Button } from "@/components/base/buttons/button";
import { Switch } from "@/components/base/switch/switch";
import { uploadToStorage } from "@/lib/supabase";

type Project = {
  id: string;
  title: string;
  description: string;
  content: string | null;
  type: "CODE" | "FIGMA" | "BEHANCE" | "PINTEREST" | "GRAPHIC"; // GRAPHIC: legacy rows
  mediaType: "IMAGE" | "VIDEO" | "GIF" | "MODEL";
  mediaUrl: string;
  externalUrl: string | null;
  iframeUrl: string | null;
  category: string | null;
  tags: string[];
  dominantColor: string | null;
  previewHeight: number | null;
  featured: boolean;
  createdAt: string;
  workspace?: "coding" | "designing";
};

type ProjectForm = {
  title: string;
  description: string;
  content: string;
  type: "CODE" | "FIGMA" | "BEHANCE" | "PINTEREST" | "GRAPHIC"; // GRAPHIC: legacy rows
  mediaType: "IMAGE" | "VIDEO" | "GIF" | "MODEL";
  mediaUrl: string;
  externalUrl: string;
  iframeUrl: string;
  category: string;
  tags: string;
  dominantColor: string;
  previewHeight: string;
  featured: boolean;
};

type GithubRepoAdminItem = {
  full_name: string;
  name: string;
  description: string | null;
  html_url: string;
  stars: number;
  language: string | null;
  updated_at: string;
  enabled: boolean;
  image_url: string | null;
  is_manual: boolean;
  draftImageUrl: string;
  isSaving?: boolean;
};

const defaultForm: ProjectForm = {
  title: "",
  description: "",
  content: "",
  type: "CODE",
  mediaType: "IMAGE",
  mediaUrl: "",
  externalUrl: "",
  iframeUrl: "",
  category: "",
  tags: "",
  dominantColor: "",
  previewHeight: "",
  featured: false,
};

type AdminWorkspace = "coding" | "designing";

function createDefaultForm(workspace: AdminWorkspace, category?: string): ProjectForm {
  return {
    ...defaultForm,
    type: workspace === "coding" ? "CODE" : "BEHANCE",
    category: category || "",
  };
}

type ProjectMainTab = "coding" | "designing";
type ProjectSubTab = 
  | "live-website" | "git-integration" // Coding
  | "graphic" | "web" | "motion" | "vfx-3d"; // Designing

const projectMainTabs: Array<{ id: ProjectMainTab; label: string }> = [
  { id: "coding", label: "Coding" },
  { id: "designing", label: "Designing" },
];

const codingSubTabs: Array<{ id: ProjectSubTab; label: string }> = [
  { id: "live-website", label: "Live websites" },
  { id: "git-integration", label: "GitHub" },
];

const designingSubTabs: Array<{ id: ProjectSubTab; label: string; category: string }> = [
  { id: "graphic", label: "Graphic", category: "Graphic Design" },
  { id: "web", label: "Web", category: "Web Design" },
  { id: "motion", label: "Motion", category: "Motion Graphics" },
  { id: "vfx-3d", label: "VFX & 3D", category: "VFX & 3D" },
];

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [githubRepos, setGithubRepos] = useState<GithubRepoAdminItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeMainTab, setActiveMainTab] = useState<ProjectMainTab>("coding");
  const [activeSubTab, setActiveSubTab] = useState<ProjectSubTab>("live-website");
  const [activeGraphicCategory, setActiveGraphicCategory] = useState<"BEHANCE" | "PINTEREST">("BEHANCE");
  const [isAdding, setIsAdding] = useState(false);
  
  const [form, setForm] = useState<ProjectForm>(() => createDefaultForm("coding"));
  const [isUploading, setIsUploading] = useState(false);
  const [isFetchingGithub, setIsFetchingGithub] = useState(false);
  const [isGeneratingContent, setIsGeneratingContent] = useState(false);
  const [isLoadingGithubRepos, setIsLoadingGithubRepos] = useState(true);
  const [uploadingRepoBanner, setUploadingRepoBanner] = useState<string | null>(null);
  const [isSaving, setIsSavingState] = useState(false);

  const { setSaveAction, setIsSaving, setStatusText } = useAdmin();

  // Showcase states
  type ShowcaseEmbed = { id: string; src: string; title: string };
  const [behanceEmbeds, setBehanceEmbeds] = useState<ShowcaseEmbed[]>([]);
  const [isSavingBehance, setIsSavingBehance] = useState(false);
  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const toastId = toast.loading("Uploading image...");

    try {
      const { url, error } = await uploadToStorage(file);
      if (error) throw error;
      if (url) {
        setForm((prev) => ({ ...prev, mediaUrl: url }));
        toast.success("Upload successful.", { id: toastId });
      }
    } catch (err) {
      console.error(err);
      toast.error("Upload failed.", { id: toastId });
    } finally {
      setIsUploading(false);
    }
  }

  // Define the save functions with useCallback
  const loadProjects = useCallback(async () => {
    const response = await fetch("/api/admin/projects", { cache: "no-store" });
    if (!response.ok) return;
    const data = await response.json();
    setProjects(data.projects || []);
  }, []);

  const loadGithubRepos = useCallback(async () => {
    setIsLoadingGithubRepos(true);
    try {
      const response = await fetch("/api/admin/github-repos", { cache: "no-store" });
      if (!response.ok) throw new Error("Failed to load GitHub repositories.");
      const data = await response.json();
      setGithubRepos((data.repos || []).map((repo: GithubRepoAdminItem) => ({
        ...repo,
        draftImageUrl: repo.image_url || "",
        isSaving: false,
      })));
    } catch (error) {
      console.error(error);
      toast.error("Could not load GitHub repository settings.");
    } finally {
      setIsLoadingGithubRepos(false);
    }
  }, []);

  const loadShowcases = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/site-content", { cache: "no-store" });
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data.behanceShowcase)) setBehanceEmbeds(data.behanceShowcase);
      }
    } catch (error) {
      console.error("Failed to load showcases:", error);
    }
  }, []);

  /** Tab switches must NOT set `isAdding` — only explicit “Add new” flows should (`draft: true`). Otherwise Graphic/Web grids & Behance embed UI flicker to the editor. */
  const resetForm = useCallback(
    (
      workspace?: AdminWorkspace,
      category?: string,
      type?: Project["type"],
      options?: { draft?: boolean }
    ) => {
      setSelectedId(null);
      setIsAdding(options?.draft ?? false);
      const defaults = createDefaultForm(
        workspace || (activeMainTab === "coding" ? "coding" : "designing"),
        category ||
          (activeMainTab === "designing"
            ? designingSubTabs.find((t) => t.id === activeSubTab)?.category
            : undefined)
      );
      setForm({
        ...defaults,
        type: type || (activeSubTab === "graphic" ? activeGraphicCategory : defaults.type),
      });
    },
    [activeMainTab, activeSubTab, activeGraphicCategory]
  );

  const saveProject = useCallback(async () => {
    const hasMedia = form.mediaUrl.trim();
    const hasExternal = form.externalUrl.trim();
    const hasIframe = form.iframeUrl.trim();

    if (!hasMedia && !hasExternal && !hasIframe) {
      toast.error("Error: Please provide at least a Project Link or a Media Asset.");
      return;
    }

    setIsSavingState(true);
    const toastId = toast.loading(selectedId ? "Updating project..." : "Creating project...");
    const method = selectedId ? "PUT" : "POST";
    const url = selectedId ? `/api/admin/projects/${selectedId}` : "/api/admin/projects";

    try {
      const payload = {
        ...form,
        tags: form.tags.split(",").map(t => t.trim()).filter(Boolean),
        previewHeight: form.previewHeight ? parseInt(form.previewHeight) : null,
        workspace: activeMainTab,
        category: form.category || (activeMainTab === "designing" ? designingSubTabs.find(t => t.id === activeSubTab)?.category : null),
      };

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error("Save failed");

      await loadProjects();
      toast.success(selectedId ? "Project updated!" : "Project created!", { id: toastId });
      setIsAdding(false);
      if (!selectedId) resetForm();
    } catch (err) {
      toast.error("Save failed. Check network logs.", { id: toastId });
    } finally {
      setIsSavingState(false);
    }
  }, [form, selectedId, activeMainTab, activeSubTab, loadProjects, resetForm]);

  const saveBehanceShowcase = useCallback(async () => {
    setIsSavingBehance(true);
    const toastId = toast.loading("Updating Behance showcase...");
    try {
      const response = await fetch("/api/admin/site-content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: 'behanceShowcase', data: behanceEmbeds }),
      });
      if (!response.ok) throw new Error();
      toast.success("Behance updated.", { id: toastId });
    } catch {
      toast.error("Failed to update Behance.", { id: toastId });
    } finally {
      setIsSavingBehance(false);
    }
  }, [behanceEmbeds]);

  const isEditing = Boolean(selectedId) || isAdding;
  const showsEmbeds = activeSubTab === "graphic" && activeGraphicCategory === "BEHANCE" && !isEditing;

  // The Save button in the header saves whatever is open, and hides when nothing is.
  useEffect(() => {
    setSaveAction(isEditing ? saveProject : showsEmbeds ? saveBehanceShowcase : null);
    setStatusText("Saving…");
    setIsSaving(isSaving || isSavingBehance);
    return () => setSaveAction(null);
  }, [isEditing, showsEmbeds, saveProject, saveBehanceShowcase, isSaving, isSavingBehance, setSaveAction, setIsSaving, setStatusText]);

  useEffect(() => {
    queueMicrotask(() => {
      void Promise.all([loadProjects(), loadGithubRepos(), loadShowcases()]);
    });
  }, [loadProjects, loadGithubRepos, loadShowcases]);

  function selectProject(project: Project) {
    setSelectedId(project.id);
    setIsAdding(false);
    setForm({
      title: project.title,
      description: project.description,
      content: project.content || "",
      type: project.type,
      mediaType: project.mediaType,
      mediaUrl: project.mediaUrl,
      externalUrl: project.externalUrl || "",
      iframeUrl: project.iframeUrl || "",
      category: project.category || "",
      tags: project.tags.join(", "),
      dominantColor: project.dominantColor || "",
      previewHeight: project.previewHeight?.toString() || "",
      featured: project.featured,
    });
  }

  const filteredProjects = useMemo(() => {
    if (activeMainTab === "coding") {
      return projects.filter(p => (p.workspace || (p.type === "CODE" ? "coding" : "designing")) === "coding");
    } else {
      const subTab = designingSubTabs.find(t => t.id === activeSubTab);
      const targetCategory = subTab?.category;
      
      let filtered = projects.filter(p => {
        if (!p.category) return false;
        // Use case-insensitive matching to handle database inconsistencies (e.g. 'Graphic design' vs 'Graphic Design')
        return p.category.toLowerCase() === targetCategory?.toLowerCase();
      });
      
      if (activeSubTab === "graphic") {
        if (activeGraphicCategory === "PINTEREST") {
          // Include PINTEREST type and legacy GRAPHIC type (if it doesn't have an iframe)
          filtered = filtered.filter(p => p.type === "PINTEREST" || (p.type === "GRAPHIC" && !p.iframeUrl));
        } else {
          // Include BEHANCE type and legacy GRAPHIC type (if it has an iframe)
          filtered = filtered.filter(p => p.type === "BEHANCE" || (p.type === "GRAPHIC" && p.iframeUrl));
        }
      }
      
      return filtered;
    }
  }, [projects, activeMainTab, activeSubTab, activeGraphicCategory]);

  async function deleteProject(id: string) {
    if (!window.confirm("Delete this project permanently?")) return;
    const toastId = toast.loading("Deleting project...");
    const response = await fetch(`/api/admin/projects/${id}`, { method: "DELETE" });
    if (!response.ok) {
      toast.error("Delete failed.", { id: toastId });
      return;
    }
    if (selectedId === id) resetForm();
    await loadProjects();
    toast.success("Project deleted.", { id: toastId });
  }

  async function handleGithubFetch() {
    const url = form.externalUrl;
    const match = url.match(/github\.com\/([^/]+)\/([^/]+)/);
    if (!match) {
      toast.error("Invalid GitHub URL.");
      return;
    }
    const [, owner, repo] = match;
    setIsFetchingGithub(true);
    const toastId = toast.loading(`Fetching ${owner}/${repo}...`);
    try {
      const res = await fetch(`https://api.github.com/repos/${owner}/${repo.replace(/\.git$/, "")}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setForm(prev => ({
        ...prev,
        title: prev.title || data.name.replace(/[-_]+/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase()),
        description: prev.description || data.description || "",
        iframeUrl: prev.iframeUrl || data.homepage || "",
      }));
      toast.success("GitHub data synced.", { id: toastId });
    } catch {
      toast.error("Fetch failed.", { id: toastId });
    } finally {
      setIsFetchingGithub(false);
    }
  }

  async function handleGithubRepoEnabledToggle(repo: GithubRepoAdminItem) {
    const nextEnabled = !repo.enabled;
    updateGithubRepoState(repo.full_name, c => ({ ...c, enabled: nextEnabled, isSaving: true }));
    try {
      const response = await fetch("/api/admin/github-repos", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates: [{ full_name: repo.full_name, enabled: nextEnabled }] }),
      });
      if (!response.ok) throw new Error();
      toast.success(nextEnabled ? "Repo visible." : "Repo hidden.");
    } catch {
      toast.error("Update failed.");
      await loadGithubRepos();
    } finally {
      updateGithubRepoState(repo.full_name, c => ({ ...c, isSaving: false }));
    }
  }

  function updateGithubRepoState(fullName: string, updater: (repo: GithubRepoAdminItem) => GithubRepoAdminItem) {
    setGithubRepos(prev => prev.map(repo => repo.full_name === fullName ? updater(repo) : repo));
  }

  async function saveRepoBanner(repo: GithubRepoAdminItem) {
    const image_url = repo.draftImageUrl.trim() || null;
    const response = await fetch("/api/admin/github-repos", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ updates: [{ full_name: repo.full_name, enabled: repo.enabled, image_url }] }),
    }).catch(() => null);
    if (!response?.ok) {
      toast.error("Could not save the banner.");
      return;
    }
    updateGithubRepoState(repo.full_name, (c) => ({ ...c, image_url, draftImageUrl: image_url ?? "" }));
    toast.success("Banner saved.");
  }

  const isPin = form.type === "PINTEREST";
  const isShowcaseForm = isPin || form.type === "BEHANCE" || form.type === "FIGMA";
  const subCategory = designingSubTabs.find((tab) => tab.id === activeSubTab)?.category;
  const set = (patch: Partial<ProjectForm>) => setForm((prev) => ({ ...prev, ...patch }));

  /** A labelled text setting of the project being edited. */
  const textRow = (label: string, key: "title" | "externalUrl" | "iframeUrl" | "tags" | "dominantColor", hint?: string) => (
    <SettingsRow label={label} hint={hint}>
      <Field className="w-full" hideLabel label={label} value={form[key]} onChange={(v) => set({ [key]: v })} />
    </SettingsRow>
  );

  return (
    <AdminSectionWorkspace sectionTitle="All projects" sectionDescription="Your coding and design work.">
      <div className="flex flex-col items-start gap-2">
        <PillTabList aria-label="Kind of work" className="flex flex-wrap gap-1">
          {projectMainTabs.map((tab) => (
            <PillTab key={tab.id} variant="gray" isSelected={activeMainTab === tab.id} onSelect={() => {
              setActiveMainTab(tab.id);
              setActiveSubTab(tab.id === "coding" ? "live-website" : "graphic");
              resetForm(tab.id, tab.id === "designing" ? "Graphic Design" : undefined);
            }}>
              {tab.label}
            </PillTab>
          ))}
        </PillTabList>
        <PillTabList aria-label="Section" className="flex flex-wrap gap-1">
          {(activeMainTab === "coding" ? codingSubTabs : designingSubTabs).map((tab) => (
            <PillTab key={tab.id} variant="gray" isSelected={activeSubTab === tab.id} onSelect={() => {
              setActiveSubTab(tab.id);
              resetForm(activeMainTab, designingSubTabs.find((t) => t.id === tab.id)?.category);
            }}>
              {tab.label}
            </PillTab>
          ))}
        </PillTabList>
        {activeSubTab === "graphic" ? (
          <PillTabList aria-label="Graphic source" className="flex flex-wrap gap-1">
            {(["BEHANCE", "PINTEREST"] as const).map((category) => (
              <PillTab key={category} variant="gray" isSelected={activeGraphicCategory === category} onSelect={() => {
                setActiveGraphicCategory(category);
                resetForm("designing", "Graphic Design", category);
              }}>
                {category === "BEHANCE" ? "Behance" : "Pinterest"}
              </PillTab>
            ))}
          </PillTabList>
        ) : null}
      </div>

      {activeSubTab === "git-integration" ? (
        <SettingsGroup title="GitHub repositories" description="Choose which repositories appear on your site.">
          {isLoadingGithubRepos ? <p className="py-6 text-center text-body-regular text-text-secondary">Loading…</p> : null}
          {githubRepos.map((repo) => (
            <div key={repo.full_name}>
              <SettingsRow label={repo.name} hint={repo.full_name}>
                <Switch aria-label={`Show ${repo.name}`} isSelected={repo.enabled} isDisabled={repo.isSaving} onChange={() => void handleGithubRepoEnabledToggle(repo)} />
              </SettingsRow>
              <div className="flex items-center gap-2 pb-3">
                <Field className="min-w-0 flex-1" hideLabel label={`Banner image for ${repo.name}`} placeholder="Banner image link" value={repo.draftImageUrl} onChange={(v) => updateGithubRepoState(repo.full_name, (c) => ({ ...c, draftImageUrl: v }))} />
                {repo.draftImageUrl !== (repo.image_url ?? "") ? <Button size="small" onClick={() => void saveRepoBanner(repo)}>Save</Button> : null}
              </div>
            </div>
          ))}
        </SettingsGroup>
      ) : isEditing ? (
        <>
          <SettingsGroup
            title={selectedId ? "Edit project" : isPin ? "New pin" : "New project"}
            description="Fill in the details, then save."
            action={
              <div className="flex gap-2">
                {selectedId ? <Button size="small" variant="ghost" iconOnly leadingIcon={RiDeleteBinLine} aria-label="Delete project" onClick={() => void deleteProject(selectedId)} /> : null}
                <Button size="small" variant="secondary" onClick={() => resetForm()}>Cancel</Button>
              </div>
            }
          >
            {textRow("Title", "title")}
            {isShowcaseForm ? (
              form.type === "BEHANCE" ? textRow("Behance embed link", "iframeUrl") : textRow(isPin ? "Pinterest link" : "Project link", "externalUrl")
            ) : (
              <>
                <SettingsRow label="Category">
                  <SelectField
                    className="w-full [&>span]:sr-only"
                    label="Category"
                    value={form.category}
                    onChange={(v) => set({ category: v })}
                    options={[
                      { label: "No category", value: "" },
                      { label: "Graphic Design", value: "Graphic Design" },
                      { label: "Web Design", value: "Web Design" },
                      { label: "Motion Graphics", value: "Motion Graphics" },
                      { label: "VFX & 3D Animation", value: "VFX & 3D" },
                      { label: "Web App", value: "Web App" },
                      { label: "Mobile", value: "Mobile" },
                    ]}
                  />
                </SettingsRow>
                <SettingsRow label="Summary">
                  <TextareaField className="w-full" hideLabel label="Summary" value={form.description} onChange={(v) => set({ description: v })} rows={3} />
                </SettingsRow>
                {textRow("Project link", "externalUrl")}
                {textRow("Embed link", "iframeUrl")}
                {textRow("Tags", "tags", "Separate with commas.")}
                {textRow("Accent colour", "dominantColor")}
                <SettingsRow label="Feature in highlights">
                  <Switch aria-label="Feature in highlights" isSelected={form.featured} onChange={(featured) => set({ featured })} />
                </SettingsRow>
              </>
            )}
          </SettingsGroup>

          <SettingsGroup title="Media" description="The picture or video shown for this project.">
            <SettingsRow wide label="Media link">
              <div className="flex items-center gap-2">
                <Field className="min-w-0 flex-1" hideLabel label="Media link" value={form.mediaUrl} onChange={(v) => set({ mediaUrl: v })} />
                <label className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-2lg border border-border-default bg-background-primary-default px-3 text-body-medium text-text-primary focus-within:ring-2 focus-within:ring-border-focus-ring">
                  <input type="file" className="sr-only" onChange={handleUpload} disabled={isUploading} />
                  <RiUpload2Line className="size-4" aria-hidden />
                  {isUploading ? "Uploading…" : "Upload"}
                </label>
              </div>
              {form.mediaUrl || form.iframeUrl ? (
                <div className={`mt-3 overflow-hidden rounded-lg border border-border-default bg-background-primary-default ${isPin ? "aspect-[3/4] max-w-56" : "aspect-video"}`}>
                  {form.mediaUrl && form.mediaType === "VIDEO" ? (
                    <video src={form.mediaUrl} className="size-full object-cover" autoPlay muted loop playsInline />
                  ) : form.mediaUrl ? (
                    // Any host can be pasted here, so next/image cannot be used.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={form.mediaUrl} className="size-full object-cover" alt="Preview" />
                  ) : (
                    <iframe src={form.iframeUrl} className="size-full border-0" title="Embed preview" />
                  )}
                </div>
              ) : null}
            </SettingsRow>
            {isShowcaseForm ? null : (
              <SettingsRow label="Media type">
                <SelectField
                  className="w-full [&>span]:sr-only"
                  label="Media type"
                  value={form.mediaType}
                  onChange={(v) => set({ mediaType: v as ProjectForm["mediaType"] })}
                  options={[
                    { label: "Image", value: "IMAGE" },
                    { label: "Video", value: "VIDEO" },
                    { label: "GIF", value: "GIF" },
                    { label: "3D model", value: "MODEL" },
                  ]}
                />
              </SettingsRow>
            )}
          </SettingsGroup>

          {isShowcaseForm ? null : (
            <SettingsGroup title="Details" description="The longer write-up, in Markdown.">
              <div className="py-3">
                <TextareaField hideLabel label="Details" value={form.content} onChange={(v) => set({ content: v })} rows={8} />
              </div>
            </SettingsGroup>
          )}
        </>
      ) : (
        <>
          {showsEmbeds ? (
            <FieldList
              title="Behance embeds"
              hint="Press Save at the top after changing these."
              addLabel="Add embed"
              columns={[{ key: "title", label: "Title" }, { key: "src", label: "Behance embed link" }]}
              rows={behanceEmbeds}
              onChange={(rows) => setBehanceEmbeds(rows as ShowcaseEmbed[])}
              newRow={() => ({ id: crypto.randomUUID(), src: "", title: "" })}
            />
          ) : null}
          <SettingsGroup
            title="In this list"
            description={`${filteredProjects.length} here`}
            action={
              <Button size="small" variant="secondary" leadingIcon={RiAddLine} onClick={() => resetForm(activeMainTab, subCategory, activeSubTab === "web" ? "FIGMA" : undefined, { draft: true })}>
                Add project
              </Button>
            }
          >
            {filteredProjects.length === 0 ? <p className="py-8 text-center text-body-regular text-text-secondary">No projects here yet.</p> : null}
            {filteredProjects.map((project) => (
              <SettingsRow
                key={project.id}
                label={project.title || "Untitled project"}
                hint={`${project.featured ? "Featured · " : ""}${project.externalUrl?.replace(/https?:\/\/(www\.)?/, "") || "No link"}`}
                leading={
                  <span className="flex h-10 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border-default bg-background-primary-default">
                    {project.mediaUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={project.mediaUrl} alt="" className="size-full object-cover" />
                    ) : (
                      <RiImageLine className="size-4 text-foreground-icon-secondary" aria-hidden />
                    )}
                  </span>
                }
              >
                <Button size="small" variant="secondary" onClick={() => selectProject(project)}>Edit</Button>
                <Button size="small" variant="ghost" iconOnly leadingIcon={RiDeleteBinLine} aria-label={`Delete ${project.title}`} onClick={() => void deleteProject(project.id)} />
              </SettingsRow>
            ))}
          </SettingsGroup>
        </>
      )}
    </AdminSectionWorkspace>
  );
}
