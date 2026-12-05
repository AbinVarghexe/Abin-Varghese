"use client";

import Link from "next/link";
import {
  BrainCircuit,
  CalendarDays,
  Database,
  FileText,
  FolderKanban,
  Home,
  Layers3,
  LayoutDashboard,
  Mail,
  Sparkles,
} from "lucide-react";
import {
  RiArrowRightUpLine,
  RiCalendarCheckLine,
  RiFolder3Line,
  RiGlobalLine,
  RiSparkling2Line,
} from "@remixicon/react";
import AdminSectionWorkspace from "@/components/admin/AdminSectionWorkspace";
import { StatCards, type Stat } from "@/components/application/dashboard/stat-cards";
import { Chip, type ChipColor } from "@/components/base/badges/chip";

const sections: Array<{
  title: string;
  label: string;
  description: string;
  href: string;
  icon: typeof BrainCircuit;
  chipColor: ChipColor;
}> = [
  {
    title: "Intelligence & Memory",
    label: "Jarvis AI",
    description: "Sync your digital clone's knowledge base via GitHub, LinkedIn, and manual uploads.",
    href: "/admin/jarvis",
    icon: BrainCircuit,
    chipColor: "blue",
  },
  {
    title: "Global Presence",
    label: "Home Section",
    description: "Manage hero copy, social handles, and high-frequency content updates.",
    href: "/admin/home",
    icon: Home,
    chipColor: "orange",
  },
  {
    title: "Schedule & Events",
    label: "Bookings",
    description: "Real-time appointment synchronization with your external calendar systems.",
    href: "/admin/bookings",
    icon: CalendarDays,
    chipColor: "purple",
  },
  {
    title: "Visual Narrative",
    label: "About Section",
    description: "Curate the scrapbook, Instagram highlights, and personal brand storytelling.",
    href: "/admin/about",
    icon: Sparkles,
    chipColor: "rose",
  },
  {
    title: "Portfolio Assets",
    label: "Projects",
    description: "Full-scale management of case studies, design drafts, and technical builds.",
    href: "/admin/projects",
    icon: FolderKanban,
    chipColor: "lime",
  },
  {
    title: "Core Offerings",
    label: "Services",
    description: "Define service categories and showcase specialized project demonstrations.",
    href: "/admin/services",
    icon: Layers3,
    chipColor: "cyan",
  },
  {
    title: "Communication",
    label: "Contact",
    description: "Inbox management, form configuration, and global contact accessibility.",
    href: "/admin/contact",
    icon: Mail,
    chipColor: "yellow",
  },
  {
    title: "Atomic Content",
    label: "Site Copy",
    description: "Unified editor for global strings, FAQ items, and micro-copy refinements.",
    href: "/admin/content",
    icon: FileText,
    chipColor: "cyan",
  },
  {
    title: "System Utilities",
    label: "Import / Export",
    description: "Safely migrate site data, backups, and structural configuration updates.",
    href: "/admin/import",
    icon: Database,
    chipColor: "neutral",
  },
];

const OVERVIEW_STATS: Stat[] = [
  {
    icon: RiGlobalLine,
    label: "Admin Modules",
    value: "9 Active",
    delta: "100%",
    deltaColor: "lime",
    tone: "blue",
    caption: "All CMS sections wired",
    hint: "Every portfolio section (Home, About, Projects, Services, Contact, Bookings, Copy, Jarvis, Import) is connected.",
  },
  {
    icon: RiFolder3Line,
    label: "Portfolio Sync",
    value: "Live",
    delta: "Supabase",
    deltaColor: "lime",
    tone: "emerald",
    caption: "Database & storage ready",
    hint: "Changes saved in any section persist directly to Supabase and revalidate public routes.",
  },
  {
    icon: RiCalendarCheckLine,
    label: "Scheduling",
    value: "Cal.com",
    delta: "Synced",
    deltaColor: "lime",
    tone: "purple",
    caption: "Real-time booking feed",
    hint: "Connected to Cal.com availability and bookings endpoints.",
  },
  {
    icon: RiSparkling2Line,
    label: "Jarvis AI",
    value: "Optimal",
    delta: "RAG",
    deltaColor: "lime",
    tone: "orange",
    caption: "Knowledge index active",
    hint: "Jarvis assistant answers visitor questions using synced GitHub, resume, and portfolio data.",
  },
];

export default function AdminOverviewPage() {
  return (
    <AdminSectionWorkspace
      sectionLabel="Overview"
      sectionTitle="System Hub"
      sectionDescription="Manage your personal brand, portfolio projects, knowledge base, and bookings from a unified BoardUI workspace."
      icon={LayoutDashboard}
    >
      <div className="space-y-8">
        {/* BoardUI KPI Stat Cards */}
        <StatCards variant="footer" stats={OVERVIEW_STATS} />

        {/* Workspace Modules Grid */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {sections.map((section) => (
            <Link
              key={section.href}
              href={section.href}
              className="group flex flex-col justify-between rounded-2xl border border-border-default bg-background-primary-default p-6 shadow-xs transition-all hover:border-border-focus-ring hover:shadow-md"
            >
              <div>
                <div className="mb-5 flex items-start justify-between gap-3">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-border-default bg-background-secondary-default text-text-primary transition-colors group-hover:bg-accent-500 group-hover:text-white group-hover:border-accent-500">
                    <section.icon className="size-5" strokeWidth={1.75} />
                  </div>
                  <div className="flex items-center gap-2">
                    <Chip variant="caption" color={section.chipColor}>
                      {section.label}
                    </Chip>
                    <RiArrowRightUpLine
                      className="size-4 text-foreground-icon-secondary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-text-primary"
                      aria-hidden
                    />
                  </div>
                </div>

                <h3 className="text-title-3-semibold text-text-primary">
                  {section.title}
                </h3>
                <p className="mt-2 text-body-regular text-text-secondary">
                  {section.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </AdminSectionWorkspace>
  );
}
