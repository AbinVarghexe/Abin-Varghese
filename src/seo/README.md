# SEO & Performance

This directory contains all SEO configuration for the Abin Varghese portfolio site.

## File Overview

| File | Purpose |
|------|---------|
| `config.ts` | Site-wide constants — URL, name, social profiles |
| `metadata.ts` | Root `<head>` metadata exported to `app/layout.tsx` |
| `page-metadata.ts` | Per-page metadata factory (`createPageMetadata`) |
| `schema.tsx` | JSON-LD structured data components |

## JSON-LD Schemas in use

- **Person** — identity, social sameAs links, skills, address
- **WebSite** — site-level identity, published by the Person
- **FAQPage** — on `/services`, mirrors the visible FAQ
- **ProfilePage** — on `/about`
- **CreativeWork** — on each `/work/[slug]` case study
- **BreadcrumbList** — on about, services, project, service detail and case study pages
- **Service** — on each `/services/[slug]` page
- **SoftwareSourceCode** — on each `/projects/[projectSlug]` page

## Key SEO Features

- ✅ Per-page `<title>` (`createPageMetadata` titles are absolute; the root template covers the rest)
- ✅ Open Graph images with correct `1200×630` dimensions
- ✅ Twitter Card `summary_large_image` on all pages
- ✅ Canonical URLs on every page
- ✅ `hreflang="en-IN"` and `x-default` alternate links
- ✅ Google Search Console verification (built-in token; `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` overrides it)
- ✅ Dynamic sitemap with ISR (revalidates every 24 h)
- ✅ robots.ts blocks AI training scrapers (GPTBot, CCBot, anthropic-ai, Claude-Web); search and answer bots are allowed
- ✅ `/llms.txt` plain-text summary for answer engines
- ✅ Google Analytics 4 (`G-8RBMK4GDMW`), tracked only on `www.abinvarghese.app` and never in `/admin`
- ✅ `/pinterest`, `/one-page` and `/testing` are `noindex`
- ✅ `generateStaticParams` on service detail pages for static generation

## Environment Variables

```env
NEXT_PUBLIC_SITE_URL=https://www.abinvarghese.app
# Optional overrides for the built-in Google IDs
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=<your-token>
NEXT_PUBLIC_CONTACT_EMAIL=toabinvarghese@gmail.com
```

## Checklist before deploy

- [ ] Verify `NEXT_PUBLIC_SITE_URL` matches production domain exactly
- [ ] After deploy, click Verify on the `https://www.abinvarghese.app/` property in Google Search Console
- [ ] Submit `https://www.abinvarghese.app/sitemap.xml` in Google Search Console
- [ ] Check GA4 Realtime shows a visit to the live site
- [ ] Test structured data at https://search.google.com/test/rich-results
