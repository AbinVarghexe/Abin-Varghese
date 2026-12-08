import {
  RiAwardLine, RiBriefcaseLine, RiBuilding2Line, RiChatQuoteLine, RiDoubleQuotesL, RiGithubLine, RiMailSendLine,
  RiMegaphoneLine, RiPaletteLine, RiSearchEyeLine, RiSparklingLine, RiToolsLine, RiUserSmileLine,
  type RemixiconComponentType,
} from "@remixicon/react";
import type { IconType } from "react-icons";
import {
  FcAbout, FcAdvertising, FcBriefcase, FcCommandLine, FcContacts, FcDepartment, FcDiploma1, FcFeedback,
  FcHome, FcPicture, FcSearch, FcServices, FcSms,
} from "react-icons/fc";

/** Which saved document a field belongs to. */
export type Source = "hero" | "home" | "copy";

export interface Column {
  key: string;
  label: string;
  kind?: "text" | "textarea" | "image" | "select";
}

interface BaseField {
  source: Source;
  /** A dot path, such as "socialLinks.github". */
  key: string;
  label: string;
  hint?: string;
}

export type SectionField =
  | (BaseField & { kind?: "text" | "textarea" })
  /** A list of plain strings, such as logo links. */
  | (BaseField & { kind: "strings"; item: Column; addLabel: string })
  /** A list of records. */
  | (BaseField & { kind: "list"; columns: Column[]; addLabel: string });

export interface PageSection {
  id: string;
  label: string;
  description: string;
  icon: RemixiconComponentType;
  art: IconType;
  fields: SectionField[];
  /** Where the content lives when it is not edited here. */
  note?: string;
}

/** The sections of the public home page, in the order a visitor meets them. */
export const PAGE_SECTIONS: readonly PageSection[] = [
  {
    id: "hero", label: "Hero", description: "Your name, the buttons and the menu.", icon: RiSparklingLine, art: FcHome,
    fields: [
      { source: "hero", key: "heroName", label: "Your name" },
      { source: "hero", key: "heroCtaPrimaryLabel", label: "Main button label" },
      { source: "copy", key: "heroMobileResumeLabel", label: "Résumé button label" },
      { source: "copy", key: "resumeButtonLabel", label: "Menu résumé button" },
      { source: "copy", key: "navLinks", label: "Menu links", kind: "list", addLabel: "Add link", columns: [{ key: "name", label: "Name" }, { key: "path", label: "Link" }] },
    ],
  },
  {
    id: "banner", label: "Role banner", description: "The crossed ribbons under the hero.", icon: RiMegaphoneLine, art: FcAdvertising,
    fields: [{ source: "home", key: "scrollingBannerItems", label: "Roles, separated by commas", kind: "textarea" }],
  },
  {
    id: "statement", label: "Statement", description: "The large “A bit about me” line.", icon: RiDoubleQuotesL, art: FcAbout,
    fields: [],
    note: "This sentence and its stickers are written in the code (components/home/AboutStatement.tsx). Editing it needs a code change.",
  },
  {
    id: "companies", label: "Companies", description: "The scrolling logo strip.", icon: RiBuilding2Line, art: FcDepartment,
    fields: [{ source: "home", key: "scrollingLogos", label: "Logos", kind: "strings", addLabel: "Add logo", item: { key: "url", label: "Logo", kind: "image" }, hint: "Use logos with a transparent background." }],
  },
  {
    id: "skills", label: "Skills", description: "The toolbox heading, groups and tools.", icon: RiToolsLine, art: FcServices,
    fields: [
      { source: "copy", key: "homeToolboxHeading", label: "Heading", hint: "Put one word in [brackets] to colour it blue." },
      { source: "copy", key: "homeToolboxIntro", label: "Introduction", kind: "textarea" },
      { source: "copy", key: "homeToolCategories", label: "Groups", kind: "list", addLabel: "Add group", columns: [{ key: "name", label: "Name" }, { key: "description", label: "Description" }] },
      { source: "copy", key: "homeTools", label: "Tools", kind: "list", addLabel: "Add tool", columns: [{ key: "name", label: "Name" }, { key: "category", label: "Group", kind: "select" }, { key: "description", label: "Description" }, { key: "url", label: "Link" }, { key: "icon", label: "Icon", kind: "image" }] },
    ],
  },
  {
    id: "projects", label: "Selected projects", description: "Which projects appear first on your page.", icon: RiBriefcaseLine, art: FcBriefcase,
    fields: [],
  },
  {
    id: "github", label: "GitHub activity", description: "The contribution graph and numbers.", icon: RiGithubLine, art: FcCommandLine,
    fields: [],
    note: "This fills itself from your public GitHub profile. There is nothing to edit.",
  },
  {
    id: "design", label: "Design", description: "Design and creative work.", icon: RiPaletteLine, art: FcPicture,
    fields: [
      { source: "copy", key: "homeCreativeCategories", label: "Creative categories", kind: "list", addLabel: "Add category", columns: [{ key: "title", label: "Title" }, { key: "description", label: "Description" }, { key: "image", label: "Image", kind: "image" }] },
    ],
    note: "Case studies are written in the code. Behance embeds are under Projects → All projects → Designing.",
  },
  {
    id: "about-me", label: "About me", description: "Your story, experience and education.", icon: RiUserSmileLine, art: FcContacts,
    fields: [
      { source: "copy", key: "homeAboutBody", label: "First paragraph", kind: "textarea" },
      { source: "copy", key: "aboutIntroBody", label: "Longer introduction", kind: "textarea", hint: "Its last paragraph is shown as the second paragraph on your page." },
      { source: "copy", key: "aboutTimelineEntries", label: "Experience and education", kind: "list", addLabel: "Add entry", columns: [{ key: "role", label: "Role or course" }, { key: "organization", label: "Company or college" }, { key: "duration", label: "Dates" }, { key: "category", label: "Type", kind: "select" }, { key: "copy", label: "Description", kind: "textarea" }] },
    ],
  },
  {
    id: "achievements", label: "Achievements", description: "Awards and certificates.", icon: RiAwardLine, art: FcDiploma1,
    fields: [
      { source: "copy", key: "homeReviewsHeading", label: "Heading" },
      { source: "copy", key: "homeReviewsIntro", label: "Introduction", kind: "textarea" },
    ],
  },
  {
    id: "testimonials", label: "Testimonials", description: "What people say about you.", icon: RiChatQuoteLine, art: FcSms,
    fields: [],
    note: "Testimonials are kept in the code (lib/testimonials.ts) so only real quotes are published. Adding one needs a code change.",
  },
  {
    id: "contact", label: "Contact & footer", description: "Email, social links and the footer.", icon: RiMailSendLine, art: FcFeedback,
    fields: [
      { source: "copy", key: "footerEmail", label: "Email shown on your page" },
      { source: "home", key: "socialLinks.linkedin", label: "LinkedIn link" },
      { source: "home", key: "socialLinks.instagram", label: "Instagram link" },
      { source: "home", key: "socialLinks.github", label: "GitHub link" },
      { source: "home", key: "socialLinks.behance", label: "Behance link" },
      { source: "copy", key: "footerSupportCopy", label: "Footer sentence", kind: "textarea" },
      { source: "copy", key: "footerLargeText", label: "Large footer name" },
      { source: "copy", key: "footerCopyright", label: "Copyright line" },
      { source: "copy", key: "footerCredit", label: "Credit line" },
    ],
    note: "Messages and the form switch are under Contact → Messages.",
  },
  {
    id: "search", label: "Search & AI", description: "What search engines and the assistant read.", icon: RiSearchEyeLine, art: FcSearch,
    fields: [
      { source: "copy", key: "seoDefaultTitle", label: "Page title" },
      { source: "copy", key: "seoDescription", label: "Description", kind: "textarea" },
      { source: "copy", key: "seoJobTitle", label: "Job title" },
      { source: "copy", key: "seoEmployer", label: "Employer" },
      { source: "copy", key: "seoEducation", label: "Education" },
      { source: "copy", key: "footerLocation", label: "Location" },
      { source: "copy", key: "servicesFaqItems", label: "Questions and answers", kind: "list", addLabel: "Add question", columns: [{ key: "question", label: "Question" }, { key: "answer", label: "Answer", kind: "textarea" }] },
    ],
  },
];
