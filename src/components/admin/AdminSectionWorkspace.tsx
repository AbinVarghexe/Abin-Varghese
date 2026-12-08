"use client";

import { cx } from "@/utils/cx";
import { Input } from "@/components/base/input/input";
import { Textarea } from "@/components/base/textarea/textarea";
import { RiArrowDownSLine } from "@remixicon/react";
import type { LucideIcon } from "lucide-react";

interface AdminSectionWorkspaceProps {
  sectionTitle: string;
  sectionDescription: string;
  children: React.ReactNode;
}

/** One admin page: a heading, then groups of settings. */
export default function AdminSectionWorkspace({ sectionTitle, sectionDescription, children }: AdminSectionWorkspaceProps) {
  return (
    <div className="flex flex-col gap-8 pb-16">
      <header className="-mb-4">
        <h1 className="text-headline-medium text-text-primary">{sectionTitle}</h1>
        <p className="mt-0.5 text-pretty text-body-regular text-text-secondary">{sectionDescription}</p>
      </header>
      {children}
    </div>
  );
}

/** A titled card of rows. The title sits above the card. */
export function SettingsGroup({ title, description, action, children, className }: {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section>
      {title || action ? (
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            {title ? <h2 className="text-headline-medium text-text-primary">{title}</h2> : null}
            {description ? <p className="mt-0.5 text-body-regular text-text-secondary">{description}</p> : null}
          </div>
          {action}
        </div>
      ) : null}
      <div className={cx("divide-y divide-separator-border rounded-xl bg-background-full px-4", className)}>{children}</div>
    </section>
  );
}

/** What a setting is on the left, its control on the right. `wide` puts the control underneath. */
export function SettingsRow({ label, hint, leading, wide, children }: {
  label: React.ReactNode;
  hint?: React.ReactNode;
  leading?: React.ReactNode;
  wide?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className={cx("flex flex-col gap-2 py-3", !wide && "sm:flex-row sm:items-center sm:justify-between sm:gap-6")}>
      <div className="flex min-w-0 items-center gap-3">
        {leading}
        <div className="min-w-0">
          <p className="break-words text-body-medium text-text-primary">{label}</p>
          {hint ? <p className="break-words text-caption-1-regular text-text-secondary">{hint}</p> : null}
        </div>
      </div>
      {children ? <div className={cx("min-w-0", !wide && "flex shrink-0 items-center gap-2 sm:w-72 sm:justify-end")}>{children}</div> : null}
    </div>
  );
}

/* ─── Form controls (BoardUI-backed) ─── */

export function Field({
  label,
  value,
  onChange,
  onBlur,
  className = "",
  type = "text",
  placeholder,
  icon: FieldIcon,
  hideLabel,
}: {
  hideLabel?: boolean;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  className?: string;
  type?: string;
  placeholder?: string;
  icon?: LucideIcon;
}) {
  return (
    <Input
      label={hideLabel ? undefined : label}
      aria-label={hideLabel ? label : undefined}
      type={type}
      value={value || ""}
      onChange={onChange}
      onBlur={onBlur}
      placeholder={placeholder}
      leadingIcon={FieldIcon}
      className={className}
    />
  );
}

export function TextareaField({
  label,
  value,
  onChange,
  className = "",
  rows = 4,
  placeholder,
  icon: _AreaIcon,
  hideLabel,
}: {
  hideLabel?: boolean;
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
  rows?: number;
  placeholder?: string;
  icon?: LucideIcon;
}) {
  void _AreaIcon;
  return (
    <Textarea
      label={hideLabel ? undefined : label}
      aria-label={hideLabel ? label : undefined}
      rows={rows}
      value={value || ""}
      onChange={onChange}
      placeholder={placeholder}
      className={className}
    />
  );
}

export function SelectField({
  label,
  value,
  options,
  onChange,
  className = "",
}: {
  label: string;
  value: string;
  options: Array<{ label: string; value: string }>;
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <label className={cx("flex flex-col gap-1.5 text-body-medium", className)}>
      <span className="text-body-medium text-text-primary">{label}</span>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 w-full appearance-none rounded-2lg border border-border-default bg-background-tertiary-default px-3 pe-8 text-body-medium text-text-primary outline-none transition-[background-color,box-shadow] focus:ring-2 focus:ring-border-focus-ring"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <RiArrowDownSLine
          className="pointer-events-none absolute end-2.5 top-1/2 size-4 -translate-y-1/2 text-foreground-icon-secondary"
          aria-hidden
        />
      </div>
    </label>
  );
}

