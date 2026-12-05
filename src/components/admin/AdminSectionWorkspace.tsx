"use client";

import { cx } from "@/utils/cx";
import { Input } from "@/components/base/input/input";
import { Textarea } from "@/components/base/textarea/textarea";
import { Button } from "@/components/base/buttons/button";
import { Chip, type ChipColor } from "@/components/base/badges/chip";
import {
  RiAddLine,
  RiAlertLine,
  RiArrowDownSLine,
  RiCheckLine,
} from "@remixicon/react";
import type { LucideIcon } from "lucide-react";

interface AdminSectionWorkspaceProps {
  sectionLabel: string;
  sectionTitle: string;
  sectionDescription: string;
  icon?: LucideIcon;
  iconColor?: string;
  children: React.ReactNode;
}

/**
 * AdminSectionWorkspace - BoardUI Design System
 * Uses BoardUI semantic tokens and base primitives.
 */
export default function AdminSectionWorkspace({
  sectionLabel,
  sectionTitle,
  sectionDescription,
  icon: Icon,
  iconColor,
  children,
}: AdminSectionWorkspaceProps) {
  return (
    <div className="flex flex-col flex-1 min-h-full overflow-hidden rounded-3xl border border-border-default bg-background-primary-default shadow-sm">
      {/* Header */}
      <header className="border-b border-separator-border bg-background-primary-default px-6 py-6 sm:px-8">
        <div className="flex items-start gap-4">
          {Icon ? (
            <div
              className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-border-default bg-background-secondary-default shadow-xs"
              style={iconColor ? { color: iconColor } : undefined}
            >
              <Icon className="size-6" strokeWidth={1.75} />
            </div>
          ) : null}
          <div className="min-w-0 flex-1">
            <p className="text-caption-1-semibold uppercase tracking-wider text-text-accent-primary">
              {sectionLabel}
            </p>
            <h2 className="mt-1 text-title-1-semibold text-text-primary">
              {sectionTitle}
            </h2>
            <p className="mt-1 max-w-2xl text-body-regular text-text-secondary">
              {sectionDescription}
            </p>
          </div>
        </div>
      </header>

      {/* Content Container */}
      <div className="flex-1 space-y-8 bg-background-secondary-default/40 p-6 sm:p-8 pb-24">
        {children}
      </div>
    </div>
  );
}

/* ─── Reusable UI Primitives (BoardUI-backed) ─── */

export function SectionPanel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cx(
        "rounded-2xl border border-border-default bg-background-primary-default p-6 shadow-xs transition-shadow hover:shadow-sm",
        className
      )}
    >
      {children}
    </div>
  );
}

export function SectionTitle({
  title,
  copy,
  icon: TitleIcon,
}: {
  title: string;
  copy?: string;
  icon?: LucideIcon;
}) {
  return (
    <div className="mb-6 flex items-start gap-3.5">
      {TitleIcon ? (
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border-default bg-background-secondary-default text-text-accent-primary">
          <TitleIcon className="size-5" strokeWidth={1.75} />
        </div>
      ) : null}
      <div>
        <h3 className="text-title-3-semibold text-text-primary">{title}</h3>
        {copy ? (
          <p className="mt-0.5 text-body-regular text-text-secondary">{copy}</p>
        ) : null}
      </div>
    </div>
  );
}

export function Field({
  label,
  value,
  onChange,
  onBlur,
  className = "",
  type = "text",
  placeholder,
  icon: FieldIcon,
}: {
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
      label={label}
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
}: {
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
      label={label}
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

export function TinyButton({
  children,
  onClick,
  variant = "default",
  disabled,
  className = "",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "default" | "danger" | "primary";
  disabled?: boolean;
  className?: string;
}) {
  const mappedVariant =
    variant === "danger"
      ? "danger"
      : variant === "primary"
        ? "primary"
        : "secondary";

  return (
    <Button
      type="button"
      size="small"
      variant={mappedVariant}
      onClick={onClick}
      disabled={disabled}
      className={className}
    >
      {children}
    </Button>
  );
}

export function ActionButton({
  children,
  onClick,
  disabled,
  className = "",
  variant = "primary",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  variant?: "primary" | "secondary" | "danger";
}) {
  return (
    <Button
      type="button"
      size="medium"
      variant={variant}
      onClick={onClick}
      disabled={disabled}
      className={className}
    >
      {children}
    </Button>
  );
}

export function ListEditor<T>({
  title,
  addLabel,
  items,
  onAdd,
  onRemove,
  onMove,
  icon: TitleIcon,
  renderItem,
  columns = 2,
}: {
  title: string;
  addLabel: string;
  items: T[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  onMove?: (index: number, direction: -1 | 1) => void;
  icon?: LucideIcon;
  renderItem: (item: T, index: number) => React.ReactNode;
  columns?: 2 | 3;
}) {
  const gridClasses = {
    2: "md:grid-cols-2",
    3: "md:grid-cols-2 lg:grid-cols-3",
  };

  return (
    <div className="mt-6 rounded-2xl border border-border-default bg-background-secondary-default/60 p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {TitleIcon ? (
            <div className="flex size-9 items-center justify-center rounded-xl border border-border-default bg-background-primary-default text-foreground-icon-secondary">
              <TitleIcon className="size-4" strokeWidth={2} />
            </div>
          ) : null}
          <h4 className="text-title-3-semibold text-text-primary">{title}</h4>
        </div>
        <Button
          type="button"
          size="small"
          variant="primary"
          leadingIcon={RiAddLine}
          onClick={onAdd}
        >
          {addLabel}
        </Button>
      </div>
      <div className={cx("grid grid-cols-1 gap-6", gridClasses[columns])}>
        {items.map((item, index) => (
          <div
            key={index}
            className="flex flex-col overflow-hidden rounded-2xl border border-border-default bg-background-primary-default shadow-xs transition-shadow hover:shadow-sm"
          >
            <div className="flex-1 p-6">{renderItem(item, index)}</div>

            <div className="flex flex-wrap justify-end gap-2 border-t border-separator-border bg-background-secondary-default/40 px-6 py-4">
              {onMove ? (
                <>
                  <Button
                    type="button"
                    size="small"
                    variant="secondary"
                    onClick={() => onMove(index, -1)}
                  >
                    Move Up
                  </Button>
                  <Button
                    type="button"
                    size="small"
                    variant="secondary"
                    onClick={() => onMove(index, 1)}
                  >
                    Move Down
                  </Button>
                </>
              ) : null}
              <Button
                type="button"
                size="small"
                variant="danger"
                onClick={() => onRemove(index)}
              >
                Remove Entry
              </Button>
            </div>
          </div>
        ))}

        {/* Visual Add Card */}
        <button
          type="button"
          onClick={onAdd}
          className="group flex min-h-[240px] cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border-default bg-background-primary-default/50 py-8 transition-colors hover:border-border-focus-ring hover:bg-background-primary-default"
        >
          <div className="flex size-12 items-center justify-center rounded-full bg-background-secondary-default text-foreground-icon-secondary transition-colors group-hover:bg-accent-500 group-hover:text-white">
            <RiAddLine className="size-6" aria-hidden />
          </div>
          <span className="text-body-medium text-text-secondary transition-colors group-hover:text-text-primary">
            {addLabel}
          </span>
        </button>
      </div>
    </div>
  );
}

export function StatusBadge({
  status,
  children,
}: {
  status: "success" | "error" | "warning" | "info";
  children: React.ReactNode;
}) {
  const colorMap: Record<"success" | "error" | "warning" | "info", ChipColor> = {
    success: "lime",
    error: "rose",
    warning: "yellow",
    info: "blue",
  };

  return (
    <Chip variant="caption" color={colorMap[status]} className="gap-1.5">
      {status === "success" ? (
        <RiCheckLine className="size-3.5" aria-hidden />
      ) : (
        <RiAlertLine className="size-3.5" aria-hidden />
      )}
      {children}
    </Chip>
  );
}

// Attach sub-components for dot-notation access
AdminSectionWorkspace.ListEditor = ListEditor;
AdminSectionWorkspace.SectionPanel = SectionPanel;
AdminSectionWorkspace.SectionTitle = SectionTitle;
AdminSectionWorkspace.Field = Field;
AdminSectionWorkspace.TextareaField = TextareaField;
AdminSectionWorkspace.SelectField = SelectField;
AdminSectionWorkspace.ActionButton = ActionButton;
AdminSectionWorkspace.TinyButton = TinyButton;
AdminSectionWorkspace.StatusBadge = StatusBadge;
