"use client";

import { RiExternalLinkLine } from "@remixicon/react";
import Image from "next/image";
import { ButtonLink } from "@/components/base/buttons/button";
import { useCallback, useEffect } from "react";
import { useAdmin } from "./AdminContext";
import AdminSectionWorkspace, { SettingsGroup, SettingsRow } from "./AdminSectionWorkspace";
import FeaturedProjects from "./FeaturedProjects";
import FieldList, { FieldInput, type Options, type Row } from "./FieldList";
import { PAGE_SECTIONS, type Column, type SectionField, type Source } from "./sections";
import { useAchievements, useSiteDocuments, type SiteDocument, type SiteDocuments } from "./useSectionData";

const ACHIEVEMENT_COLUMNS: Column[] = [
  { key: "title", label: "Title" },
  { key: "category", label: "Category" },
  { key: "date", label: "Date" },
  { key: "externalLink", label: "Link" },
  { key: "description", label: "Description", kind: "textarea" },
];

const TIMELINE_TYPES: Options = [
  { label: "Experience", value: "experience" },
  { label: "Education", value: "education" },
];

/** Reads and writes keys such as "socialLinks.github" without changing the original. */
function readPath(document: SiteDocument, key: string): unknown {
  return key.split(".").reduce<unknown>((value, part) => (value as SiteDocument | undefined)?.[part], document);
}

function writePath(document: SiteDocument, key: string, value: unknown): SiteDocument {
  const [head, ...rest] = key.split(".");
  return { ...document, [head]: rest.length ? writePath((document[head] as SiteDocument) ?? {}, rest.join("."), value) : value };
}

interface FieldEditorProps {
  field: SectionField;
  documents: SiteDocuments;
  update: (source: Source, next: SiteDocument) => void;
}

function FieldEditor({ field, documents, update }: FieldEditorProps) {
  const value = readPath(documents[field.source], field.key);
  const set = (next: unknown) => update(field.source, writePath(documents[field.source], field.key, next));

  if (field.kind === "strings") {
    return (
      <FieldList title={field.label} hint={field.hint} addLabel={field.addLabel} columns={[field.item]}
        rows={((value as string[]) ?? []).map((url) => ({ url }))} newRow={() => ({ url: "" })}
        onChange={(next) => set(next.map((row) => String(row.url ?? "")))} />
    );
  }

  if (field.kind === "list") {
    const isTools = field.key === "homeTools";
    const groups = (documents.copy.homeToolCategories as Array<{ id: string; name: string }>) ?? [];
    // The page always has an AI group, whether or not it is saved.
    const allGroups = groups.some((group) => group.id === "ai") ? groups : [{ id: "ai", name: "AI Tools" }, ...groups];
    const options = isTools ? allGroups.map((group) => ({ label: group.name, value: group.id })) : TIMELINE_TYPES;
    const needsId = isTools || field.key === "homeToolCategories";
    return (
      <FieldList title={field.label} hint={field.hint} addLabel={field.addLabel} columns={field.columns}
        rows={(value as Row[]) ?? []} optionsFor={() => options} onChange={set}
        newRow={() => ({
          ...Object.fromEntries(field.columns.map((column) => [column.key, column.kind === "select" ? options[0]?.value ?? "" : ""])),
          ...(needsId ? { id: crypto.randomUUID() } : {}),
        })} />
    );
  }

  return (
    <SettingsRow label={field.label} hint={field.hint}>
      <div className="w-full">
        <FieldInput hideLabel column={{ key: field.key, label: field.label, kind: field.kind }} value={String(value ?? "")} onChange={set} />
      </div>
    </SettingsRow>
  );
}

/** One editor for one section of the public page. */
export default function SectionEditor({ id }: { id: string }) {
  const section = PAGE_SECTIONS.find((item) => item.id === id);
  const { documents, update, save, saving, failed } = useSiteDocuments();
  const { rows: achievements, change: changeAchievements, save: saveAchievements } = useAchievements(id === "achievements");
  const { setSaveAction, setIsSaving, setStatusText } = useAdmin();
  const editable = Boolean(section && (section.fields.length > 0 || id === "projects"));

  const saveAll = useCallback(async () => {
    await saveAchievements();
    await save();
  }, [saveAchievements, save]);

  useEffect(() => {
    setSaveAction(editable && documents ? saveAll : null);
    setIsSaving(saving);
    setStatusText("Saving…");
    return () => setSaveAction(null);
  }, [editable, documents, saveAll, saving, setSaveAction, setIsSaving, setStatusText]);

  const isList = (field: SectionField) => field.kind === "list" || field.kind === "strings";
  const singles = section?.fields.filter((field) => !isList(field)) ?? [];
  const lists = section?.fields.filter(isList) ?? [];

  if (!section) return <p className="py-16 text-center text-body-regular text-text-secondary">That section does not exist.</p>;

  return (
    <AdminSectionWorkspace sectionTitle={section.label} sectionDescription={section.description}>
      {section.preview !== false || section.note ? (
        <SettingsGroup>
          {section.preview !== false ? (
            <SettingsRow
              label="On your site"
              hint="How this section looks to visitors."
              leading={<Image src={`/section-previews/${section.id}.jpg`} alt={`The ${section.label} section on your site`} width={800} height={499} className="h-auto w-32 shrink-0 rounded-lg border border-border-default sm:w-44" />}
            >
              <ButtonLink variant="secondary" size="small" leadingIcon={RiExternalLinkLine} href={`/section-previews/${section.id}.jpg`} target="_blank">
                Enlarge
              </ButtonLink>
            </SettingsRow>
          ) : null}
          {section.note ? <p className="py-3 text-body-regular text-text-secondary">{section.note}</p> : null}
        </SettingsGroup>
      ) : null}
      {editable && failed ? <p role="alert" className="rounded-2xl border border-border-default p-4 text-body-medium text-text-primary">Your saved content could not be loaded. Reload the page before editing.</p> : null}
      {editable && !documents && !failed ? <p className="text-body-regular text-text-secondary">Loading…</p> : null}
      {documents ? (
        <>
          {singles.length > 0 ? (
            <SettingsGroup>
              {singles.map((field) => <FieldEditor key={field.key} field={field} documents={documents} update={update} />)}
            </SettingsGroup>
          ) : null}
          {lists.map((field) => <FieldEditor key={field.key} field={field} documents={documents} update={update} />)}
          {id === "projects" ? (
            <FeaturedProjects
              selected={(documents.copy.homeRecentWebProjectIds as string[]) ?? []}
              onChange={(ids) => update("copy", { ...documents.copy, homeRecentWebProjectIds: ids })}
            />
          ) : null}
          {id === "design" ? (
            <FeaturedProjects
              kind="design"
              selected={(documents.copy.homeDesignIds as string[]) ?? []}
              onChange={(ids) => update("copy", { ...documents.copy, homeDesignIds: ids })}
            />
          ) : null}
          {achievements ? (
            <FieldList title="Achievements" addLabel="Add achievement" columns={ACHIEVEMENT_COLUMNS} rows={achievements} onChange={changeAchievements}
              newRow={() => ({ localId: crypto.randomUUID(), title: "", description: "", category: "Achievement", date: "", externalLink: "", imageUrl: "", featured: false })} />
          ) : null}
        </>
      ) : null}
    </AdminSectionWorkspace>
  );
}
