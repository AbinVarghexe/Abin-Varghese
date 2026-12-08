"use client";

import { RiAddLine, RiArrowDownSLine, RiArrowUpSLine, RiDeleteBinLine } from "@remixicon/react";
import { toast } from "sonner";
import { Button } from "@/components/base/buttons/button";
import { Field, SelectField, SettingsGroup, TextareaField } from "./AdminSectionWorkspace";
import type { Column } from "./sections";
import SkillIconPicker from "./SkillIconPicker";

export type Row = Record<string, unknown>;
export type Options = Array<{ label: string; value: string }>;

/** A link to a picture, with a preview and an upload button. */
function ImageInput({ label, value, onChange, skillIcons, hideLabel }: { hideLabel?: boolean; label: string; value: string; onChange: (url: string) => void; skillIcons?: boolean }) {
  async function upload(file: File) {
    const body = new FormData();
    body.append("file", file);
    const toastId = toast.loading("Uploading…");
    const response = await fetch("/api/admin/upload/logo", { method: "POST", body }).catch(() => null);
    if (!response?.ok) {
      const failure: { error?: string } = await response?.json().catch(() => ({})) ?? {};
      toast.error(failure.error ? `Upload failed: ${failure.error}` : "Upload failed.", { id: toastId });
      return;
    }
    const data: { url: string } = await response.json();
    onChange(data.url);
    toast.success("Uploaded.", { id: toastId });
  }

  return (
    <div className="flex items-end gap-2">
      <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border-default bg-background-full">
        {/* Any host can be pasted here, so next/image cannot be used. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {value ? <img src={value} alt="" className="size-full object-contain" /> : null}
      </span>
      <div className="min-w-0 flex-1">
        <Field label={label} hideLabel={hideLabel} value={value} onChange={onChange} />
      </div>
      {skillIcons ? <SkillIconPicker onPick={onChange} /> : null}
      <label className="inline-flex h-9 shrink-0 cursor-pointer items-center rounded-2lg border border-border-default px-3 text-body-medium text-text-primary focus-within:ring-2 focus-within:ring-border-focus-ring">
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void upload(file);
            event.target.value = ""; // lets the same file be picked again
          }}
        />
        Upload
      </label>
    </div>
  );
}

export function FieldInput({ column, value, options, hideLabel, onChange }: { column: Column; value: string; options?: Options; hideLabel?: boolean; onChange: (value: string) => void }) {
  if (column.kind === "image") return <ImageInput label={column.label} value={value} onChange={onChange} skillIcons={column.skillIcons} hideLabel={hideLabel} />;
  if (column.kind === "select") return <SelectField label={column.label} value={value} options={options ?? []} onChange={onChange} />;
  if (column.kind === "textarea") return <TextareaField label={column.label} hideLabel={hideLabel} value={value} onChange={onChange} rows={3} />;
  return <Field label={column.label} hideLabel={hideLabel} value={value} onChange={onChange} />;
}

interface FieldListProps {
  title: string;
  hint?: string;
  addLabel: string;
  columns: Column[];
  rows: Row[];
  optionsFor?: (key: string) => Options | undefined;
  onChange: (rows: Row[]) => void;
  newRow: () => Row;
}

/** An ordered list of records: add, edit, move and remove. */
export default function FieldList({ title, hint, addLabel, columns, rows, optionsFor, onChange, newRow }: FieldListProps) {
  const move = (index: number, step: -1 | 1) => {
    const next = [...rows];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    onChange(next);
  };

  return (
    <SettingsGroup
      title={title}
      description={hint}
      action={
        <Button type="button" size="small" variant="secondary" leadingIcon={RiAddLine} onClick={() => onChange([...rows, newRow()])}>
          {addLabel}
        </Button>
      }
    >
      {rows.length === 0 ? <p className="py-6 text-center text-body-regular text-text-secondary">Nothing here yet.</p> : null}
      <ol className="divide-y divide-separator-border empty:hidden">
        {rows.map((row, index) => (
          <li key={String(row.id ?? row.localId ?? index)} className="flex flex-col gap-3 py-4 sm:flex-row">
            <div className="grid min-w-0 flex-1 gap-3 md:grid-cols-2">
              {columns.map((column) => (
                <div key={column.key} className={column.kind === "textarea" || column.kind === "image" ? "md:col-span-2" : ""}>
                  <FieldInput
                    column={column}
                    value={String(row[column.key] ?? "")}
                    options={optionsFor?.(column.key)}
                    onChange={(value) => onChange(rows.map((item, i) => (i === index ? { ...item, [column.key]: value } : item)))}
                  />
                </div>
              ))}
            </div>
            <div className="flex shrink-0 justify-end gap-1 sm:flex-col sm:justify-start">
              <Button type="button" size="small" variant="ghost" iconOnly leadingIcon={RiArrowUpSLine} aria-label="Move up" disabled={index === 0} onClick={() => move(index, -1)} />
              <Button type="button" size="small" variant="ghost" iconOnly leadingIcon={RiArrowDownSLine} aria-label="Move down" disabled={index === rows.length - 1} onClick={() => move(index, 1)} />
              <Button type="button" size="small" variant="ghost" iconOnly leadingIcon={RiDeleteBinLine} aria-label="Remove" onClick={() => onChange(rows.filter((_, i) => i !== index))} />
            </div>
          </li>
        ))}
      </ol>
    </SettingsGroup>
  );
}
