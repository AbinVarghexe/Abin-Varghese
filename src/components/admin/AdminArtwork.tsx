import type { IconType } from "react-icons";
import { FcBriefcase, FcCalendar, FcDataBackup, FcDocument, FcFeedback, FcVoicePresentation } from "react-icons/fc";
import { PAGE_SECTIONS } from "./sections";

/** Multicolour icons (react-icons Flat Color) for the dashboard cards. */
const ARTWORK: Record<string, IconType> = {
  ...Object.fromEntries(PAGE_SECTIONS.map((section) => [`/admin/page/${section.id}`, section.art])),
  "/admin/contact": FcFeedback,
  "/admin/projects": FcBriefcase,
  "/admin/bookings": FcCalendar,
  "/admin/jarvis": FcVoicePresentation,
  "/admin/import": FcDataBackup,
};

export default function AdminArtwork({ href }: { href: string }) {
  const Icon = ARTWORK[href] ?? FcDocument;
  return (
    <span className="flex size-[52px] items-center justify-center rounded-full bg-background-full">
      <Icon className="size-8" aria-hidden />
    </span>
  );
}
