import type { MetadataRoute } from "next";
import { siteUrl } from "@/seo/config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // Public pages are open to search engines and AI crawlers alike
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/admin/",
          "/api/",
          "/auth/",
          "/testing/",
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
