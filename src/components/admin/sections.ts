import {
  RiAwardLine, RiBriefcaseLine, RiBuilding2Line, RiChatQuoteLine, RiDoubleQuotesL, RiGithubLine, RiMailSendLine,
  RiMegaphoneLine, RiPaletteLine, RiSearchEyeLine, RiSparklingLine, RiToolsLine, RiUserSmileLine,
  type RemixiconComponentType,
} from "@remixicon/react";

/** Which saved document a field belongs to. */
export type Source = "hero" | "home" | "copy";

export interface Column {
  key: string;
  label: string;
  kind?: "text" | "textarea" | "image" | "select";
  /** Offers the skillicons.dev picker beside an image. */
  skillIcons?: boolean;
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
  fields: SectionField[];
  /** False when there is no screenshot of the section. */
  preview?: boolean;
  /** Where the content lives when it is not edited here. */
  note?: string;
}

/** The sections of the public home page, in the order a visitor meets them. */
export const PAGE_SECTIONS: readonly PageSection[] = [
  {
    id: "hero", label: "Hero", description: "Your name, the buttons and the menu.", icon: RiSparklingLine,
    fields: [
      { source: "copy", key: "heroTagline", label: "Line under your name" },
      { source: "copy", key: "heroIntro", label: "Introduction", kind: "textarea" },
      { source: "hero", key: "heroName", label: "Your name" },
      { source: "hero", key: "heroCtaPrimaryLabel", label: "Main button label" },
      { source: "copy", key: "heroMobileResumeLabel", label: "Résumé button label" },
      { source: "copy", key: "resumeButtonLabel", label: "Menu résumé button" },
      { source: "copy", key: "navLinks", label: "Menu links", kind: "list", addLabel: "Add link", columns: [{ key: "name", label: "Name" }, { key: "path", label: "Link" }] },
    ],
  },
  {
    id: "banner", label: "Role banner", description: "The crossed ribbons under the hero.", icon: RiMegaphoneLine,
    fields: [{ source: "home", key: "scrollingBannerItems", label: "Roles, separated by commas", kind: "textarea" }],
  },
  {
    id: "statement", label: "Statement", description: "The large “A bit about me” line.", icon: RiDoubleQuotesL,
    fields: [
      { source: "copy", key: "statementText", label: "Sentence", kind: "textarea", hint: "{Words in braces} become a sticker. *Words between asterisks* finish in blue." },
    ],
  },
  {
    id: "companies", label: "Companies", description: "The scrolling logo strip.", icon: RiBuilding2Line,
    fields: [
      { source: "copy", key: "companiesHeading", label: "Heading" },
    { source: "home", key: "scrollingLogos", label: "Logos", kind: "strings", addLabel: "Add logo", item: { key: "url", label: "Logo", kind: "image" }, hint: "Use logos with a transparent background." }],
  },
  {
    id: "skills", label: "Skills", description: "The toolbox heading, groups and tools.", icon: RiToolsLine,
    fields: [
      { source: "copy", key: "skillsHeading", label: "Heading", hint: "Put one word in [brackets] to colour it blue." },
      { source: "copy", key: "homeToolboxIntro", label: "Introduction", kind: "textarea" },
      { source: "copy", key: "homeToolCategories", label: "Groups", kind: "list", addLabel: "Add group", columns: [{ key: "name", label: "Name" }, { key: "description", label: "Description" }] },
      { source: "copy", key: "homeTools", label: "Tools", kind: "list", hint: "A group shows six tools. Common ones fill any spaces you leave.", addLabel: "Add tool", columns: [{ key: "name", label: "Name" }, { key: "category", label: "Group", kind: "select" }, { key: "description", label: "Description" }, { key: "url", label: "Link" }, { key: "icon", label: "Icon", kind: "image", skillIcons: true }] },
    ],
  },
  {
    id: "projects", label: "Selected projects", description: "Which projects appear first on your page.", icon: RiBriefcaseLine,
    fields: [
      { source: "copy", key: "projectsHeading", label: "Heading", hint: "Put words in [brackets] to colour them blue." },
      { source: "copy", key: "projectsIntro", label: "Introduction", kind: "textarea" },
    ],
  },
  {
    id: "github", label: "GitHub activity", description: "The contribution graph and numbers.", icon: RiGithubLine,
    fields: [],
    note: "This fills itself from your public GitHub profile. There is nothing to edit.",
  },
  {
    id: "design", label: "Design", description: "Design and creative work.", icon: RiPaletteLine,
    fields: [
      { source: "copy", key: "designHeading", label: "Heading", hint: "Put words in [brackets] to colour them blue." },
      { source: "copy", key: "designIntro", label: "Introduction", kind: "textarea" },
      { source: "copy", key: "homeCreativeCategories", label: "Creative categories", kind: "list", hint: "Shown only when there are no design projects. Add designs under Projects → All projects → Designing.", addLabel: "Add category", columns: [{ key: "title", label: "Title" }, { key: "description", label: "Description" }, { key: "image", label: "Image", kind: "image" }] },
    ],
    note: "Add Behance links and design projects under All projects → Designing. Choose what comes first below. Case studies are written in the code.",
  },
  {
    id: "about-me", label: "About me", description: "Your story, experience and education.", icon: RiUserSmileLine,
    fields: [
      { source: "copy", key: "aboutHeading", label: "Heading", hint: "Put words in [brackets] to colour them blue." },
      { source: "copy", key: "aboutHighlights", label: "Three highlights", kind: "list", addLabel: "Add highlight", columns: [{ key: "label", label: "Small label" }, { key: "title", label: "Title" }, { key: "copy", label: "Text", kind: "textarea" }] },
      { source: "copy", key: "aboutMeIntro", label: "About you", kind: "textarea", hint: "Leave a blank line between paragraphs." },
      { source: "copy", key: "aboutIntroBody", label: "Longer introduction", kind: "textarea", hint: "Used on the separate About page." },
      { source: "copy", key: "aboutTimelineEntries", label: "Experience and education", kind: "list", addLabel: "Add entry", columns: [{ key: "role", label: "Role or course" }, { key: "organization", label: "Company or college" }, { key: "duration", label: "Dates" }, { key: "category", label: "Type", kind: "select" }, { key: "copy", label: "Description", kind: "textarea" }] },
    ],
  },
  {
    id: "achievements", label: "Achievements", description: "Awards and certificates.", icon: RiAwardLine,
    fields: [
      { source: "copy", key: "homeReviewsHeading", label: "Heading" },
      { source: "copy", key: "homeReviewsIntro", label: "Introduction", kind: "textarea" },
    ],
  },
  {
    id: "testimonials", label: "Testimonials", description: "What people say about you.", icon: RiChatQuoteLine,
    fields: [
      { source: "copy", key: "testimonialsHeading", label: "Heading", hint: "Put words in [brackets] to colour them blue." },
      { source: "copy", key: "testimonialsIntro", label: "Introduction" },
      { source: "copy", key: "testimonials", label: "Quotes", kind: "list", addLabel: "Add quote", hint: "Only add words the person gave and agreed to have published.", columns: [{ key: "quote", label: "Quote", kind: "textarea" }, { key: "name", label: "Name" }, { key: "role", label: "Role" }, { key: "company", label: "Company" }, { key: "link", label: "Proof link (https)" }] },
    ],
  },
  {
    id: "contact", label: "Contact & footer", description: "Email, social links and the footer.", icon: RiMailSendLine,
    fields: [
      { source: "copy", key: "homeContactHeading", label: "Heading", hint: "Put words in [brackets] to colour them blue." },
      { source: "copy", key: "homeContactIntro", label: "Introduction", kind: "textarea" },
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
    id: "search", preview: false, label: "Search & AI", description: "What search engines and the assistant read.", icon: RiSearchEyeLine,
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
