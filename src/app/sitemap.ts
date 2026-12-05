import type { MetadataRoute } from "next";
import { getGithubWorkspaceProjects } from "@/lib/github-projects";
import { CASE_STUDIES } from "@/lib/case-studies";
import { getServicesContent } from "@/lib/services-content";
import { getAbsoluteUrl } from "@/seo/config";

// Regenerate every 24 hours — keeps project list fresh without hammering GitHub API
export const revalidate = 86400;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    {
      url: getAbsoluteUrl("/"),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: getAbsoluteUrl("/about"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: getAbsoluteUrl("/projects"),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: getAbsoluteUrl("/services"),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: getAbsoluteUrl("/contact"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: getAbsoluteUrl("/agents"),
      changeFrequency: "weekly",
      priority: 0.6,
    },
    ...CASE_STUDIES.map(({ slug }) => ({
      url: getAbsoluteUrl(`/work/${slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];

  try {
    const services = await getServicesContent();

    entries.push(
      ...services.map((service) => ({
        url: getAbsoluteUrl(`/services/${service.id}`),
        changeFrequency: "monthly" as const,
        priority: 0.75,
      }))
    );
  } catch (error) {
    console.error("Unable to add service entries to the sitemap.", error);
  }

  try {
    const projects = await getGithubWorkspaceProjects();

    entries.push(
      ...projects.map((project) => ({
        url: getAbsoluteUrl(`/projects/${encodeURIComponent(project.slug)}`),
        // Use actual commit timestamp so Google knows what changed
        lastModified: new Date(project.updatedAt),
        changeFrequency: "weekly" as const,
        priority: 0.8,
      }))
    );
  } catch (error) {
    console.error("Unable to add project entries to the sitemap.", error);
  }

  return entries;
}
