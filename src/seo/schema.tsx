import { CREDENTIALS } from "@/lib/profile";
import { getAbsoluteUrl, siteUrl } from "@/seo/config";

type JsonLdProps = {
  data: Record<string, unknown> | Array<Record<string, unknown>>;
};

const PERSON_ID = `${siteUrl}/#person`;

function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      // Content comes from the CMS and GitHub: escape "<" so it cannot close the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

type PersonSchemaProps = {
  name: string;
  jobTitle: string;
  description: string;
  employer: string;
  education: string;
  phone: string;
  email: string;
  knowsAbout: string[];
  knowsLanguage: string[];
  profileImage: string;
  socialProfiles: string[];
};

export function PersonSchema({
  name,
  jobTitle,
  description,
  employer,
  education,
  phone,
  email,
  knowsAbout,
  knowsLanguage,
  profileImage,
  socialProfiles,
}: PersonSchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": PERSON_ID,
    name,
    url: siteUrl,
    sameAs: socialProfiles,
    jobTitle,
    description,
    ...(employer ? { worksFor: { "@type": "Organization", name: employer } } : {}),
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: education,
      address: {
        "@type": "PostalAddress",
        addressRegion: "Kerala",
        addressCountry: "IN",
      },
    },
    address: {
      "@type": "PostalAddress",
      addressRegion: "Kerala",
      addressCountry: "IN",
    },
    knowsAbout,
    knowsLanguage,
    hasCredential: CREDENTIALS.map((item) => ({
      "@type": "EducationalOccupationalCredential",
      name: item.name,
      recognizedBy: { "@type": "Organization", name: item.issuer },
    })),
    email: `mailto:${email}`,
    telephone: phone,
    image: {
      "@type": "ImageObject",
      url: getAbsoluteUrl(profileImage),
      contentUrl: getAbsoluteUrl(profileImage),
      description: `Portrait of ${name}`,
    },
    mainEntityOfPage: siteUrl,
  };

  return <JsonLd data={schema} />;
}

type WebSiteSchemaProps = {
  name: string;
  alternateName: string[];
  description: string;
};

export function WebSiteSchema({ name, alternateName, description }: WebSiteSchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name,
    alternateName,
    url: siteUrl,
    description,
    inLanguage: "en-IN",
    publisher: { "@id": PERSON_ID },
  };

  return <JsonLd data={schema} />;
}

type BreadcrumbSchemaProps = {
  items: Array<{
    name: string;
    path: string;
  }>;
};

export function BreadcrumbSchema({ items }: BreadcrumbSchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: getAbsoluteUrl(item.path),
    })),
  };

  return <JsonLd data={schema} />;
}

type ServiceSchemaProps = {
  name: string;
  description: string;
  path: string;
  serviceType: string[];
  providerName: string;
};

export function ServiceSchema({ name, description, path, serviceType, providerName }: ServiceSchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    description,
    provider: {
      "@type": "Person",
      name: providerName,
      url: siteUrl,
    },
    areaServed: {
      "@type": "Country",
      name: "Worldwide",
    },
    url: getAbsoluteUrl(path),
    serviceType,
  };

  return <JsonLd data={schema} />;
}

type SoftwareProjectSchemaProps = {
  name: string;
  description: string;
  path: string;
  image?: string;
  keywords?: string[];
  codeRepository: string;
  liveUrl?: string | null;
  dateModified?: string;
  creatorName: string;
};

export function SoftwareProjectSchema({
  name,
  description,
  path,
  image,
  keywords,
  codeRepository,
  liveUrl,
  dateModified,
  creatorName,
}: SoftwareProjectSchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name,
    description,
    url: getAbsoluteUrl(path),
    codeRepository,
    image: image
      ? {
          "@type": "ImageObject",
          url: image.startsWith("/") ? getAbsoluteUrl(image) : image,
          description: `${name} project preview`,
        }
      : undefined,
    dateModified,
    programmingLanguage: {
      "@type": "ComputerLanguage",
      name: keywords?.[0] ?? "JavaScript",
    },
    keywords: keywords?.join(", "),
    creator: {
      "@type": "Person",
      name: creatorName,
      url: siteUrl,
    },
    license: "https://opensource.org/licenses/MIT",
    ...(liveUrl
      ? {
          targetProduct: {
            "@type": "WebApplication",
            name,
            url: liveUrl,
            applicationCategory: "DeveloperApplication",
          },
        }
      : {}),
  };

  return <JsonLd data={schema} />;
}

interface FaqSchemaProps {
  items: ReadonlyArray<{ question: string; answer: string }>;
}

/** Mirrors the visible FAQ so answer engines can quote it. */
export function FaqSchema({ items }: FaqSchemaProps): React.ReactElement | null {
  if (items.length === 0) return null;
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };

  return <JsonLd data={schema} />;
}

export function ProfilePageSchema({ path }: { path: string }): React.ReactElement {
  const schema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: getAbsoluteUrl(path),
    mainEntity: { "@id": PERSON_ID },
  };

  return <JsonLd data={schema} />;
}

interface CaseStudySchemaProps {
  name: string;
  headline: string;
  description: string;
  path: string;
  keywords: readonly string[];
}

export function CaseStudySchema({ name, headline, description, path, keywords }: CaseStudySchemaProps): React.ReactElement {
  const schema = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name,
    headline,
    description,
    url: getAbsoluteUrl(path),
    keywords: keywords.join(", "),
    creator: { "@id": PERSON_ID },
  };

  return <JsonLd data={schema} />;
}
