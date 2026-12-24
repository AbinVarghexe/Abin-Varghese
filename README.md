<div align="center">

<!-- ═══════════════════════════════════════════════════════════════
     BRAND HEADER — inline SVG matching the site's visual identity
     ═══════════════════════════════════════════════════════════════ -->
<svg viewBox="0 0 800 200" xmlns="http://www.w3.org/2000/svg" width="100%" style="max-width: 800px;">
  <defs>
    <!-- Site's signature blue gradient -->
    <linearGradient id="brand-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#7da3f6"/>
      <stop offset="100%" stop-color="#0020d7"/>
    </linearGradient>
    <!-- Subtle background glow -->
    <radialGradient id="glow" cx="80%" cy="20%" r="60%">
      <stop offset="0%" stop-color="rgba(125,163,246,0.08)"/>
      <stop offset="100%" stop-color="rgba(125,163,246,0)"/>
    </radialGradient>
  </defs>
  
  <!-- Background canvas -->
  <rect width="800" height="200" rx="33" fill="#fafcfe" stroke="#e4e4e7" stroke-width="1.5"/>
  <rect width="800" height="200" rx="33" fill="url(#glow)"/>
  
  <!-- Floating dot accents (matching the hero section) -->
  <circle cx="60" cy="40" r="2.5" fill="rgba(125,163,246,0.35)"/>
  <circle cx="740" cy="160" r="2.5" fill="rgba(125,163,246,0.35)"/>
  <circle cx="680" cy="55" r="2" fill="rgba(0,32,215,0.2)"/>
  <circle cx="120" cy="170" r="2" fill="rgba(0,32,215,0.15)"/>
  
  <!-- Grid pattern (subtle, like the hero) -->
  <g stroke="rgba(0,32,215,0.06)" stroke-width="0.5">
    <line x1="0" y1="84" x2="800" y2="84"/>
    <line x1="0" y1="168" x2="800" y2="168"/>
    <line x1="168" y1="0" x2="168" y2="200"/>
    <line x1="336" y1="0" x2="336" y2="200"/>
    <line x1="504" y1="0" x2="504" y2="200"/>
    <line x1="672" y1="0" x2="672" y2="200"/>
  </g>
  
  <!-- Main display text (Vina-style feel) -->
  <text x="400" y="88" text-anchor="middle" font-family="'Poppins', -apple-system, sans-serif" font-size="52" font-weight="700" letter-spacing="-0.04em" fill="url(#brand-grad)">
    ABIN VARGHESE
  </text>
  
  <!-- Subtitle -->
  <text x="400" y="130" text-anchor="middle" font-family="'Poppins', -apple-system, sans-serif" font-size="16" font-weight="500" fill="#4a4a68" letter-spacing="0.02em">
    Full-Stack Developer  ·  UI/UX Designer  ·  Creative Technologist
  </text>
  
  <!-- Decorative line -->
  <line x1="300" y1="155" x2="500" y2="155" stroke="#e4e4e7" stroke-width="1"/>
  <circle cx="400" cy="155" r="3" fill="#0020d7" opacity="0.6"/>
</svg>

<!-- ── Subtle tagline ── -->
<p align="center" style="margin-top: 16px; font-family: 'Poppins', sans-serif; font-size: 14px; color: #4a4a68;">
  I work best where design and development meet.
</p>

<!-- ── Status badges ── -->
<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-0b0b0c?style=flat-square&logo=next.js&logoColor=white&labelColor=0b0b0c" alt="Next.js 16"/>
  <img src="https://img.shields.io/badge/React-19-0020d7?style=flat-square&logo=react&logoColor=white&labelColor=0020d7" alt="React 19"/>
  <img src="https://img.shields.io/badge/TypeScript-5.0-3178c6?style=flat-square&logo=typescript&logoColor=white&labelColor=3178c6" alt="TypeScript 5"/>
  <img src="https://img.shields.io/badge/Tailwind-4-0ea5e9?style=flat-square&logo=tailwindcss&logoColor=white&labelColor=0ea5e9" alt="Tailwind CSS 4"/>
  <img src="https://img.shields.io/badge/Supabase-PostgreSQL-3ecf8e?style=flat-square&logo=supabase&logoColor=white&labelColor=3ecf8e" alt="Supabase"/>
</p>

</div>

---

<!-- ═══════════════════════════════════════════════════════════════
     SECTION DIVIDER — matching the site's card aesthetic
     ═══════════════════════════════════════════════════════════════ -->

## Overview

> A full-stack developer and UI/UX designer from Idukki, Kerala, building modern websites, product interfaces, and creative digital experiences. This portfolio is built with Next.js 16, React 19, TypeScript, and Tailwind CSS — and it ships with a complete design system derived from a custom Figma file.

This is a production-grade portfolio website featuring dynamic content management, an AI-powered assistant, real-time project showcases, and a fully custom visual identity.

---

<!-- ═══════════════════════════════════════════════════════════════
     FEATURES — card-grid style layout
     ═══════════════════════════════════════════════════════════════ -->

## Features

| Feature | Description |
|---------|-------------|
| **Dynamic CMS** | Content managed via Supabase with real-time preview from an admin panel |
| **AI Assistant — JARVIS** | Integrated AI chat assistant powered by NVIDIA NIM and Google Gemini |
| **3D Hero Section** | Interactive Three.js scene with a flying robot character |
| **Portfolio Showcase** | Dynamic project gallery with GitHub & Behance integration |
| **Motion Design** | Framer Motion animations throughout, with GSAP for complex scroll effects |
| **SEO Optimized** | Structured data, Open Graph, and per-page metadata |
| **Contact System** | Form submissions, Cal.com booking, and email via Resend |
| **Design System** | Complete token-based system from Figma with type-safe utilities |

---

## Tech Stack

<!-- Visual tech stack using styled badges matching the brand -->
<div align="center">

**Frontend**

<img src="https://img.shields.io/badge/Next.js-16-0b0b0c?style=flat-square&logo=next.js&logoColor=white" alt="Next.js"/> <img src="https://img.shields.io/badge/React-19-0020d7?style=flat-square&logo=react&logoColor=white" alt="React"/> <img src="https://img.shields.io/badge/TypeScript-5-3178c6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript"/> <img src="https://img.shields.io/badge/Tailwind_CSS-4-0ea5e9?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind"/> <img src="https://img.shields.io/badge/Framer_Motion-11-ff4da6?style=flat-square&logo=framer&logoColor=white" alt="Framer Motion"/> <img src="https://img.shields.io/badge/GSAP-3-88ce02?style=flat-square&logo=greensock&logoColor=white" alt="GSAP"/>

**Backend & Data**

<img src="https://img.shields.io/badge/Supabase-PostgreSQL-3ecf8e?style=flat-square&logo=supabase&logoColor=white" alt="Supabase"/> <img src="https://img.shields.io/badge/NVIDIA_NIM-76B900?style=flat-square&logo=nvidia&logoColor=white" alt="NVIDIA NIM"/> <img src="https://img.shields.io/badge/Google_Gemini-4285F4?style=flat-square&logo=google&logoColor=white" alt="Google Gemini"/> <img src="https://img.shields.io/badge/Resend-Email-black?style=flat-square&logo=mailgun&logoColor=white" alt="Resend"/>

**3D & Visual**

<img src="https://img.shields.io/badge/Three.js-WebGL-000000?style=flat-square&logo=three.js&logoColor=white" alt="Three.js"/> <img src="https://img.shields.io/badge/React_Three_Fiber-9.5-000000?style=flat-square&logo=three.js&logoColor=white" alt="R3F"/>

</div>

---

## Design System

This project uses a **Figma-derived design system** with precise tokens for colors, typography, spacing, and components.

```
Design Tokens:     src/lib/design-system.ts
Utilities:         src/lib/design-utils.ts
Global Styles:     src/styles/globals.css
Figma File:        https://www.figma.com/design/UwNN3KEicJ7NYsNT1sCcCw/Abin-Portfolio
```

**Fonts**
- **Display:** Vina (custom local font)
- **Sans:** Poppins (Google Fonts)
- **Serif:** Lora (Google Fonts)
- **Script:** Dancing Script (decorative)

**Key Colors**

| Token | Hex | Usage |
|-------|-----|-------|
| `color-blue` | `#0020d7` | Primary accent, CTAs, links |
| `color-primary` | `#0b0b0c` | Body text, headings |
| `color-indigo` | `#0e0e2c` | Deep headings |
| `color-white-main` | `#fafcfe` | Off-white backgrounds |
| `color-text-body` | `#4a4a68` | Body text, paragraphs |
| `color-bg-main` | `#ececec` | Page background |

**Gradients**
- Blue: `linear-gradient(180deg, #7da3f6 0%, #0020d7 100%)`
- Gray: `linear-gradient(180deg, #484848 0%, #333333 100%)`
- Text: `linear-gradient(180deg, #3c3c3c 0%, #323232 100%)`

---

## Project Structure

```
portfolio-website/
├── src/
│   ├── app/                  # Next.js App Router
│   │   ├── (main)/           # Main layout group (home, about, projects, services, contact)
│   │   ├── admin/            # Admin dashboard with CMS preview
│   │   ├── api/              # API routes (contact, cal, projects, etc.)
│   │   └── layout.tsx        # Root layout with fonts & SEO
│   ├── components/
│   │   ├── home/             # Hero, About, Projects, Reviews sections
│   │   ├── about/            # Scrapbook hero, timeline, typewriter
│   │   ├── projects/         # Gallery, cards, tech stack marquee
│   │   ├── services/         # Bento grid, FAQ, services hero
│   │   ├── contact/          # Contact form card
│   │   ├── ui/               # Reusable UI (3D layer, keyboard, mouse trail, JARVIS)
│   │   ├── common/           # Dock, navbar, resume dropdown
│   │   └── layout/           # Footer, preloader
│   ├── lib/                  # Utilities, design system, content defaults
│   ├── store/                # Zustand stores (Jarvis assistant state)
│   ├── types/                # TypeScript types
│   └── seo/                  # SEO metadata & structured data
├── docs/                     # Design system docs, content master
├── scratch/                  # Local scripts and experiments
│   ├── experiments/          # UI spikes and temp assets
│   └── scripts/              # One-off data/admin scripts
├── supabase/                 # SQL migrations & vector store
├── public/                   # Static assets, 3D models, Lottie animations
└── next.config.ts            # Optimized Next.js config
```

---

## Getting Started

### Prerequisites

- **Node.js** 20+ (recommended: use `nvm` or `fnm`)
- **pnpm** (package manager)
- **Supabase** account (for database)

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd portfolio-website

# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your Supabase, Resend, and other credentials

# Run the development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

**Build for production:**

```bash
pnpm build
```

---

## Environment Variables

Create `.env.local` and add the following:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Resend (Contact form emails)
RESEND_API_KEY=your-resend-key
CONTACT_EMAIL=your@email.com

# AI assistant: any one of these is enough. With more, the next one answers when one is busy.
GEMINI_API_KEY=your-gemini-api-key
NVIDIA_NIM_API_KEY=your-nvidia-api-key
CLOUDFLARE_ACCOUNT_ID=your-cloudflare-account-id
CLOUDFLARE_API_TOKEN=your-workers-ai-token

# Cal.com (Availability)
CAL_API_KEY=your-cal-api-key

# Admin Panel
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your-secure-password
```

---

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start the development server |
| `pnpm build` | Build for production |
| `pnpm start` | Start the production server |
| `pnpm lint` | Run ESLint |

---

## Design Philosophy

> *"Good design gets attention. Good product design keeps it."*

This portfolio is built around three core principles that mirror the site itself:

1. **Clarity first** — Every element has a purpose. No decoration without function.
2. **Performance as design** — Animations are smooth, images are optimized, and interactions feel instant.
3. **Content as structure** — The CMS-driven content shapes the layout, not the other way around.

---

## License

MIT — feel free to use this as a reference for your own portfolio.

---

<div align="center">

<!-- ═══════════════════════════════════════════════════════════════
     FOOTER — minimalist signature matching the brand
     ═══════════════════════════════════════════════════════════════ -->

<svg viewBox="0 0 400 40" xmlns="http://www.w3.org/2000/svg" width="300px">
  <text x="200" y="28" text-anchor="middle" font-family="'Poppins', -apple-system, sans-serif" font-size="12" font-weight="500" fill="#4a4a68" letter-spacing="0.08em">
    BUILT WITH CARE IN IDUKKI, KERALA
  </text>
  <!-- Subtle decorative line -->
  <line x1="140" y1="34" x2="260" y2="34" stroke="#c2c2c2" stroke-width="0.75"/>
</svg>

<p style="font-family: 'Poppins', sans-serif; font-size: 11px; color: #9b9b9b; margin-top: 4px;">
  Next.js · React · TypeScript · Tailwind · Supabase
</p>

</div>
