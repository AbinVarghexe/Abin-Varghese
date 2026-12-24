# design.md — abinvarghese.app

The design contract for Abin Varghese's portfolio. **Read this before changing any public page.** Agents: this file is binding (see `agent.md` §5).

**Direction (branch `redesign/mono-characters`):** *Mono + one blue + characters.* Near-black type on a warm off-white canvas, a single royal-blue accent, monospace micro-captions, and Abin's chibi character stickers as the one playful element. Editorial, quiet, fast.

**Source of truth for values is the code.** This file states the rules and points to the code:

| What | Where |
|---|---|
| CSS tokens (color, gradient, shadow, radius, ease) | `src/styles/globals.css` — `:root`, `@theme inline`, `.home-page-shell` |
| Same tokens for TypeScript | `src/lib/home-page-design-system.ts`, `src/lib/design-system.ts` |
| Fonts | `src/app/layout.tsx` (`next/font`) |
| Character assets | `public/characters/*.webp` |
| Live copy | Supabase `site_content` via `/admin`; defaults in `src/lib/*-content-defaults.ts` |

If this file and the code disagree, fix one of them in the same change — never leave them drifting. Older docs in `docs/` and `design-system/` are historical; this file wins.

---

## 1. Story

Every page tells one story: **a designer and developer** who designs in Figma, builds in React/Next.js, ships for real clients, and now builds AI tools — the assistant on this site is one of them.

- **Headings test:** read only H1/H2s in order; they must read as that story. If a heading fits anyone's portfolio ("My Services"), rewrite it.
- **One identity:** *UI/UX Designer & Frontend Developer*. Never more than two roles; never "Creative Director".

## 2. Principles

1. **Mono first.** Black, white, warm canvas. Color is earned, not sprinkled.
2. **One blue.** `#0020d7` is the only accent. It marks *interaction* (links, focus, the agent ring, the active state).
3. **One bold element per section.** A character, a 3D object, or a gallery — never two.
4. **Content before decoration.** Text paints first; nothing waits on animation or the preloader.
5. **Proof over atmosphere.** Each section ends in something checkable: a name, link, award or resume.

## 3. Color

Use tokens / existing Tailwind tokens. **Never add a new hex in a component**; add a token in `globals.css` first.

| Role | Token | Value |
|---|---|---|
| Ink (headings, primary text) | `--home-color-text-primary` | `#0b0b0c` (Tailwind `text-black` acceptable) |
| Body text | `--home-color-text-body` | `#4a4a68` or `text-black/80` |
| Muted (labels, metadata only) | `--home-color-text-muted` | `#6b7280` or `text-black/55` |
| Accent — royal blue | `--home-color-brand` / `--color-blue` | `#0020d7` |
| Accent soft (gradient top) | `--home-color-brand-soft` | `#7da3f6` |
| Agent tint (avatar bg) | — | `#eef1ff` |
| Story act tones | `--story-act-*` (ink, paper, sky, blue, canvas, night, highlight) | aliases of the values above; see §7b |
| Canvas | `--home-color-canvas` | `#f7f4ef` |
| Surface | `--home-color-surface` | `#ffffff` |
| Card border | `--home-color-border-card` | `#e4e4e7` / `border-black/10` |
| AI assistant panel (only dark area) | `--color-indigo` | `#0e0e2c` |

**Gradients — only these three:** `--home-gradient-primary` (`#7da3f6 → #0020d7`, primary CTA), `--home-gradient-highlight` (`#5b74ff → #001bb0`, section CTA), `--home-gradient-secondary` (`#484848 → #333333`, dark pill).

Rules: blue never used for large fills behind text; semantic green/red stay tiny (status dots, errors). Avoid stray blues (`#3b82f6`, `#60a5fa`, `#2563eb`) — map them to `#0020d7` when touched.

## 4. Typography

**Weight and style (owner rule):** semi-bold (600) is the heaviest weight anywhere; `font-bold` and heavier resolve to 600 in `globals.css`. No italics anywhere, including `em` in database text.

| Family | Variable | Use |
|---|---|---|
| **Poppins** 300–600 | `--font-poppins` / `--font-sans` | Everything by default |
| **Monospace** (system, `font-mono`) | — | Micro-captions, eyebrow labels, URL chips, agent UI |
| **Accent** 500 | `--font-serif` (currently Poppins), blue, upright | Only the accent word inside a section title |

`Dancing_Script` is still loaded in `layout.tsx` but should be **removed** (§12). Don't add fonts.

**Scale — seven steps, nothing else inside a section.** Import them from `src/lib/typography.ts` (`SECTION_TITLE`, `TITLE_ACCENT`, `ITEM_TITLE`, `BODY`, `LABEL`, `CAPTION`) instead of writing sizes in components. Every home section H2 and the case-study headline use `SECTION_TITLE`; case-study chapter titles use `CASE_TITLE`. The global `h1`-`h4` rules set weight 600 and colour, and win over utilities.

| Step | Classes | Use |
|---|---|---|
| Display (hero H1, once per site) | `text-[clamp(2.25rem,6.2vw,5.75rem)] font-semibold leading-[0.92] tracking-[-0.05em]` | Hero only. Below `md`: `text-[clamp(2.5rem,13vw,4.75rem)]`, centred stack: greeting, head, full name on one line, then the full name, then the role on one line inside the selection frame |
| Statement (about-me, once per site) | `text-[clamp(2rem,4.8vw,4.5rem)] font-semibold leading-[1.04] tracking-[-0.045em]`; stickers `text-[clamp(0.75rem,1.25vw,1.125rem)]` | `AboutStatement` only |
| ↳ Statement reveal | Section is `h-[260svh]` with a `sticky` one-screen panel; words sweep pale blue `rgba(0,32,215,0.2)` → royal blue → black (closing phrase settles on blue), ~5 words in the wave. Reveal ends at 78% of the pin so the finished statement holds on screen before the next section scrolls in. No ancestor may use `overflow: hidden`/`overflow-x: hidden` (it creates a scroll container and kills `sticky`); `body`, `main` and `.home-page-shell` use `overflow-x: clip`. | `AboutStatement` only |
| Section title (H2) | `.home-page-title` (36→48px, 600, `-0.03em`) or `text-4xl md:text-5xl font-semibold tracking-tight` | One per section |
| Item title | `text-xl md:text-2xl font-semibold` | Cards, project names |
| Body | `.home-page-body` or `text-base md:text-lg` | Paragraphs |
| Label | `text-sm md:text-[15px]` | Descriptions, metadata |
| Caption (mono) | `font-mono text-[11px] uppercase tracking-[0.14em]`–`[0.16em]` | Eyebrows, chapter markers, tags |

Rules: no other arbitrary sizes (`text-[10px]`, `text-[17px]`); emphasis = weight or the blue, not a new size. Headings `text-balance`, paragraphs `text-pretty`, body ≤ ~70ch (`max-w-[46rem]`). Never justify.

## 5. Layout & spacing

- Container: `.home-page-container` (max 1200px; padding 16 / 24 / 80px) or `max-w-[1200px] mx-auto px-4 md:px-8 lg:px-20`.
- Section rhythm: `.home-page-section` (96px) / `-compact` (64px), or `py-16 md:py-24`.
- Spacing scale (px): 4, 8, 12, 16, 24, 32, 48, 64, 96. Use `gap`, not sibling margins.
- No rows of 3+ equal-weight cards. Prefer numbered lists, asymmetric bento, or editorial columns.
- Hero: full `min-h-[100svh]`, centered, transparent over the page background. Phones: full screen height with the content centred, islands above the headline, the two CTA pills side by side so they clear the assistant and dock.

## 6. Shape, borders, depth

| Element | Radius | Border | Shadow |
|---|---|---|---|
| Pills / CTAs | `rounded-full` | `border-black/10` or `2.5px #929292` (`.home-btn`) | `0 12px 32px rgba(0,0,0,0.12)`; blue glow only on primary hover |
| Cards | `--home-radius-card` (28px) / `rounded-2xl` | `1px #e4e4e7` | `--home-shadow-card`, at most one shadowed card per view |
| Character avatar | `rounded-full` | `ring-2 ring-[#0020d7]` | none |

Depth comes from layering (characters overlapping section edges, glass over the canvas), not stacked shadows.

**Home background:** a fixed, static photo, `public/Home/meadow-1920.webp` (blue sky over green hills), at 60% opacity with a soft white top/bottom fade, set in `ClientLayoutWrapper` for `/` only. No effects on it (no WebGL, no mask, no grayscale). The admin `homeBackgroundImage` field no longer drives the home page.

## 7. Characters (signature element)

Components in `src/components/characters/`:

| Component | Use |
|---|---|
| `AnimatedCharacter` | Sticker with idle float/sway, hover hop, optional pointer tilt. Section accents (Brands, Toolbox). |
| `FooterScene` (phones) | The grass continues 80px below the hills, behind the dock; no sky may show under the grass. |
| `AboutStatement` (phones) | Statement `text-[clamp(1.75rem,8.4vw,2.5rem)]`, justified into a block with a centred last line, sticker pills 14px; desktop sizes unchanged. |
| Resume controls | One plain link to `RESUME_URL` (`lib/resume-link.ts`, resume.abinvarghese.app) in the navbar, hero, footer and About. No dropdown, no designer portfolio. |
| `Dock` (phones) | Frosted bar, 20px corners, compact and centred (hugs its content), 4px inner padding, equal 44px-tall items, 18px icons, 10px labels; active item is a blue gradient highlight (16px corners, concentric with the bar: 20px minus the 4px padding; `#3d62f0 → #0020d7`) that springs between items. A tap moves it straight to the target while the page scrolls. Instant with reduced motion. |
| `AgentLauncher` | Fixed bottom-right character sticker (no pill or label, 96px phone / 128px desktop) that opens the AI assistant. Bobs at rest, leans in with an "Ask my AI" bubble on hover, greets once after load. Sits above the mobile dock. Phones: hidden over the home hero (which has its own agent entry points) and fades in after 40% of a screen of scrolling. |
| `TrustedByStrip` | Black band (`#0a0a0a`), no grid lines: "Trusted by teams & clients" label + white logos. Auto-scrolls in a loop (JS, ~40px/s); visitors can scroll, swipe or drag it, which pauses auto-scroll until 1.5s after they stop. Static list with reduced motion. |
| `CreativeToolbox` (chapter 02) | Two columns: left = mono "02 · Toolbox" caption, title, intro and an always-visible numbered category index (`role="tablist"`, arrow keys, blue marker on the active row, tool counts; becomes swipeable pills on phones); right = one glass panel (`rounded-[28px]`, `border-zinc-200`, `bg-white/80`) with the active category's tools as a 2-col tile grid that eases in. The full-body character stands on the panel's top edge (`lg+`). No dropdown. Data still comes from admin (`homeToolCategories`, `homeTools`). |
| `FloatingIsland`, `IslandField` | Small decorative flower-cloud islands (`public/characters/island-640.webp`, butterflies cut out as `butterfly-yellow/orange.webp`). Each island floats + sways (5–8s), drifts at its own speed on scroll (`parallax` prop, px per px scrolled), and two butterflies flap (`.butterfly-flap`, 0.34s) and wander (`.butterfly-wander-a/b`, 9–11s; CSS keyframes in `globals.css`). Static with reduced motion; `pointer-events-none`, `aria-hidden`. Hero has 3 behind the text (`HeroIslands`, `z-10`); `IslandField` scatters 6 down the far left/right edges of the home page (`z-30`, most hidden on phones) so they never cover text. Keep them small (≈70–150px) and at the edges. |

Rules:
- Assets only from `public/characters/`, WebP, sized variants (96/192/256/320/560/640/900). Pick the smallest variant ≥ 2× rendered size; always pass real `sizes`.
- **Max one character per viewport**, plus the launcher.
- Decorative characters get `alt=""`; interactive ones need an `aria-label` on the button.
- All character motion stops under `prefers-reduced-motion` (`useReducedMotion`).
- Characters never cover text or tap targets; never animate behind paragraphs.

## 7b. Story acts, sounds & the sketchbook (branch `redesign/story-acts`)

The home page is told as **acts**, a story structure borrowed from editorial portfolios and translated into mono + one blue. Components live in `src/components/story/`; act list in `acts.ts`.

| Act | Section | Tone token |
|---|---|---|
| 01 Hello | Hero, about statement, act deck | `--story-act-ink` |
| 02 The toolbox | `CreativeToolbox` | `--story-act-paper` |
| 03 Design to code | `AboutSection` | `--story-act-sky` |
| 04 The making | `ActOpener` + `ProjectFolderStack` + creative gallery | `--story-act-blue` |
| 05 What I do | `ServicesSection` | `--story-act-canvas` |
| 06 Receipts | `ActOpener` + `ReviewsSection` | `--story-act-night` |

**About Me** (`home/AboutMe`, `#about-me`) comes after the work; home order is toolbox, coding projects, GitHub stats, design, About Me, awards, testimonials, contact. About Me: round black-and-white photo of the owner (`/characters/abin-photo-384.webp`, not the cartoon) + mono caption beside the H2 with one accent word, then the bio paragraphs full width underneath, a dated experience list (ongoing first, then newest) on a left date rail, and one primary CTA (email) with a résumé text link. Server-rendered, no motion; copy comes from admin site content. It does not repeat the toolbox, projects or reviews. Roles at the same organization are one timeline row: the organization name with the overall dates, then each role on a connected line (as LinkedIn groups them); matching is by organization name.

**Awards** (`home/ReviewsSection` + `home/awards/`, after About Me): H2 + intro, then a centred stack of paper-clipped cards on canvas (one paragraph per line of admin text, then award name, category · year and announcement link), with arrows and a counter. It deals itself every 7s, pausing on hover or focus. **Exceptions to §10/§14:** this section keeps the auto-advance and the faint constellation backdrop; both stop under reduced motion.

**Footer** (`layout/Footer` + `layout/FooterScene`, every public page): brand, one line and social icons on the left; four link columns of real routes on the right; centred copyright; then a sky scene with the first word of `footerLargeText` in white Poppins semi-bold, crossed by the grass hills in `/footer/hills.webp` (original artwork). The scene is sized in container units. The top fades from white, and the home contact section fades to white above it.

**Testimonials** (`home/TestimonialsSection`, quotes edited in the admin under About → Testimonials, the last section before contact): a white full-width band with section title + one line, then a fanned carousel (`home/testimonials/`): the active card in front, its neighbours tilted ~2° and faded behind it (hidden on phones), with dots, swipe and arrow keys, no auto-advance. Each card has a company label, stars, the quote, a hairline, then initials, name, role and an optional source link. **Exceptions (owner's reference):** quotes use the system serif (`--testimonial-quote-font`) and stars use `--testimonial-star`. While the list is empty the cards are clearly labelled "Open slot" invitations with a mail link and unfilled stars. Never invent or paraphrase a quote.

**Design section** (`home/DesignShowcaseSection` + `home/DesignRow`, after the development work, below GitHub stats): centred one-line H2 with intro and an icon row (`home/DesignLinks`: linked circles for real profiles, then muted unlinked marks for Pinterest until its address is known and for the tools; never invent a profile URL), four rows, then a "Show all N projects" pill centred under the last row that expands the rest in place (same as under the coding work; no link out to `/projects`), the rows (max 1120px, kept compact at the owner's request) under hairlines, after the teminiyi.com home rows, two equal columns from `lg`: the 16:9 cover, then, vertically centred, a mono "label · year" line, title, summary and an uppercase mono link stretched over the row. No label column on the left: the owner removed it twice. Only the header is centred; stacked below `lg`. This is the chosen layout: do not turn it into cards or a boxed grid. Pictures are the 16:9 cover slide of the Behance project: the case study `thumb` or `BEHANCE_FEATURES` cover (projects known only from the profile grid use Behance's own grid cover, cropped to the frame); never stock imagery or iframes.

**Card motion** (design rows, projects showcase, awards stack): content rises in once when seen, neighbours staggered. Design row hairlines never move; hover zooms the cover. The projects cover flow fans out from one pile, lifts on hover and its list rows follow in turn; the award stack deals itself in and opens a little on hover. Use `effects/useDealIn` for stack entrances; transform and opacity only, and reduced motion removes the movement.

**Artwork, not text slides** (`work/Artwork`): fetch pictures only. Written matter on a Behance board is set as real page text; boards that are mostly writing are left out, and mixed boards are cropped to their artwork (`crop`, source pixels). Exception: a project's Behance cover slide is shown whole, lettering included, wherever work is listed.

**Case studies** (`/work/[slug]`, `work/CaseStudyView` + `work/CaseRail`, data in `lib/case-studies.ts`; page chrome after kalkaev.com/works/blastup, body read like the Behance project (owner's latest choice)): the page is white (the owner asked for white instead of the reference's night sky), with `black/10` borders and blue focus and hover. A left rail holds a "Back" pill and the section list (current section black); the "Back" pill stays on screen while scrolling at every width (white with a hairline, as it floats over content below `xl`), and the section list appears from `xl`. One wide column (1100px, narrower from `xl` where needed to clear the rail): text and pictures share both edges, text left-aligned with a 46rem measure, the facts row spread edge to edge with Year ending on the right edge. Boards are stacked flush, with no gaps, borders or rounded corners, full-bleed on phones; two pictures narrower than 900 source px share a row. Order: name chip, H1 headline, 16:9 cover slide, Service / Tools used / Year, "View on Behance"; Overview with the agent button; chapters (label chip, `CASE_TITLE`, text, then the boards, never cropped further); the team; previous / next case links. Poppins throughout. Project artwork keeps its own colours. Only publish facts that can be checked against the source project; credit the team. A Behance embed on the home design section that has a case study links to it and shows its cover.

The skill sections are followed by `home/GithubStats`: a server-rendered year of GitHub contributions (five blue steps), streaks, public repo and star counts and top languages. Repo figures cover public, non-fork repos only. A rejected or missing token falls back to public data; the section hides itself if GitHub is unavailable.

| Component | Rule |
|---|---|
| `SketchbookIntro` | Home only, once per session (`sessionStorage`), ≤ 2.9s, click/tap/any key skips, never under reduced motion. Replaces the logo `Preloader` on `/`; hero HTML renders underneath. |
| `HeroDesignLayer` | `SelectionFrame` (blue Figma-style frame + live W × H badge) around one headline line; `RoleCursors` (desktop ≥ lg, decorative, `aria-hidden`); `IntroChips` sticker line above the H1. |
| `ActDeck` | Dealt deck of act cards (one colour each) that jump to the act anchor; horizontal snap scroll on phones. |
| `ActIndicator` | Floating ink pill naming the current act (bottom-left desktop, top-left phone with the sound toggle). Observes `[data-act]`. |
| `ActOpener` | Full-width chapter panel: act chip, title with one accent word, giant outline numeral. **Exception to §3:** blue / night fills are allowed here behind white text (≥ 7:1 contrast). Max two per page. |
| `home/RadialToolbox` | The hub cycles AI tools (first), development, design and motion, six tools each, on scroll or click. Each view has a realistic die-cut sticker on white at the centre: `/icons/{mcp,ai,design,motion}-sticker.jpg`, served through `next/image` at display size. The button behind them stays white. |
| `ProjectFolderStack` | Selected projects as CSS-`sticky` folders with tabs; counter shows the open folder. No ancestor may use `overflow: hidden` (use `overflow-x: clip`). |

**Sound.** `src/lib/ui-sound.ts` synthesizes `tick` / `pop` / `page` / `chime` with WebAudio (no files). **Off by default**; `SoundToggle` (navbar + phone act pill) opts in and is remembered in `localStorage`. `UiSoundBridge` plays `pop` on clicks and `tick` on hover of `[data-sound-hover]`; `ActIndicator` plays `page` on act change. Never autoplay, never loop.

## 7c. Admin (`/admin`)

Follows the layout of BoardUI's account settings template, built with the free components. White page, cool blue-grey surfaces (no warm tints), white fields with a hairline edge, the blue accent, Poppins, BoardUI semantic tokens (`styles/admin.css`).

- Shell: a floating rounded sidebar (`bg-background-full`) with a Site / Inbox / Studio switch, quick search (Ctrl K), the five tabs and the account card; a white main area with a breadcrumb, View site and Save. The sidebar can be hidden, and is a drawer on small screens.
- Page: one centred 44rem column holding the tab name, the sub-tabs (a segmented control with icons, active item on a white pill, hidden when there is only one page) and the content.
- Content: `SettingsGroup` (title and sentence above a soft card) holding `SettingsRow`s (label left, 18rem control right; stacked on phones). Every screen uses these two; do not add card grids or other panel styles.
- Tool icons under Skills can be picked from skillicons.dev (`admin/SkillIconPicker`). Section screenshots live in `public/section-previews`.

**LinkedIn import** (About tab): upload the profile PDF or paste text, review the suggestions with a switch per item, then add them. Nothing is saved before that button, and wording already on the site is never replaced.

**404** (`app/not-found.tsx`): the hero's sky, islands and head avatar, `SECTION_TITLE` with one accent word, one line of text, and the two hero-style pills (home, projects). It moves: islands and butterflies drift, the head looks around and the words rise in; all of it stops under reduced motion.

## 7d. Profile facts

`lib/profile.ts` holds education, experience, certifications, open-source projects and FAQ, taken from public profiles. It feeds `about/ProfileRecord` (end of `/about`), JSON-LD, `llms.txt`, `llms-full.txt` and the assistant. Edit facts there only.

## 8. Components to reuse

| Need | Use |
|---|---|
| Buttons / CTA | `.home-btn` + `.home-btn-primary` / `-secondary` (globals.css); shadcn `ui/button` in admin |
| Form controls, dialogs, tabs, tooltips | shadcn/Radix in `src/components/ui/` |
| Resume link | `lib/resume-link` (`RESUME_URL`), a plain link, no menu |
| Project stacks | `effects/CardSwap` (desktop), `ui/MobileProjectStack` (mobile) |
| Creative gallery | `ui/ArchGallery` (desktop), `ui/CreativeMobileStack` (mobile) |
| Mobile nav | `common/MobileDock`, `common/MobileNav` |
| 3D | `ui/Hero3DLayer` — gated by `useIsDesktop()` from `src/lib/performance.ts` |
| About book | `about/book/Book3D` — WebGL book (skinned, bending sheets; click / drag / ← → / chapter chips). Desktop only, never under reduced motion; the CSS flip book is the fallback and phones keep the scroll view. Page art is painted to canvas from `book-pages.ts` using design-system colours. |
| Class merging | `cn()` from `src/lib/utils.ts` |

One primary CTA per view. Labels say what happens ("View my work"), never "Click here" / "Get started". New UI libraries: check bundle cost first; decoration-only components are not allowed.

## 9. AI assistant (Jarvis)

- Entry points: `AgentLauncher` (all pages), the hero prompt, the mobile dock button, the contact page, `AskAgentButton` on case studies, and `Ctrl/⌘ + Alt + /` anywhere. Keep them all.
- Phones: the page behind the sheet does not scroll (`agent/useScrollLock`).
- Layout: popup below 1280px; from 1280px the panel docks full height on the right and the page (and navbar, via `.agent-offset`) makes room.
- Conversation: starters adapt to the page (case study pages lead with that project); after each reply a "keep going" row offers up to four unasked questions (`agent/suggestions.ts`). Only suggest questions the site content can answer.
- Always labeled as AI ("AI Assistant", "Can make mistakes"); speaks about Abin in third person; never commits to dates, salary, interviews.
- Answers only from site knowledge (`src/lib/agent/knowledge-base.ts`). No audio unless the visitor used voice. Speech starts on the first sentence. With `ELEVENLABS_API_KEY` and `ELEVENLABS_VOICE_ID` set, replies play in Abin's cloned voice (server-signed text only); otherwise a stock male voice. Errors (mic, reply, playback) show as one notice above the composer (`agent/AgentNotice`) with the action that fixes it.
- Answer cards (`agent/AgentAnswerCards`, chosen in `lib/agent/answer-cards.ts`): profile, facts on a rail (experience, education, awards, certificates; a filled dot is ongoing, first four then "Show all"), tools with icons, and profile links as rows. One topic card per reply plus a links card. Filled only from site content, never from the model.
- Tool cards (`agent/AgentActionCards`: project, book a call, message form) sit under a reply. One project gets a full-width cover, several get a list with thumbnails. Project cards stay with their reply; the form and booking button show only on the latest one. The agent never sends or books; the visitor presses the button. Links in replies (`agent/AgentRichText`) are underlined blue; raw Markdown never shows. Thumbs (`agent/AgentFeedback`) sit under the latest reply, and the composer note says what is saved.
- Uses the indigo dark theme — the only dark surface on the public site.

## 10. Motion

| Token | Value |
|---|---|
| Ease | `cubic-bezier(0.22, 1, 0.36, 1)` (`--home-ease-emphasized`) |
| Durations | 0.2s hover · 0.4–0.5s reveal · 0.65s max (character idle loops excepted) |
| Reveal | opacity 0→1 + y 24→0, once, `viewport={{ once: true, margin: "-80px" }}` |
| Hover | pills `scale 1.03–1.04`; characters `y -3`; cards no lift |

Rules: animate only `transform` / `opacity`. Framer Motion `whileInView` for reveals; GSAP only where pinning already exists. Nothing infinite behind text. Respect `prefers-reduced-motion` everywhere. Native scrolling (`scroll-behavior: auto`) — no scroll-jacking.

## 11. Performance budget

| Metric | Target |
|---|---|
| FCP (mobile) | < 1.5 s |
| LCP | < 2.5 s |
| CLS | < 0.1 |
| Home page weight | < 2 MB |
| JS gzipped | < 300 KB |
| Font families | ≤ 3 + system mono |

Rules: 3D only on desktop, never with reduced motion, one WebGL canvas max; GLBs compressed (meshopt + WebP ≤1024px). `next/image` with explicit size + real `sizes`. Video `preload="none"`, no autoplay audio. Fetch shared site data once (`src/lib/site-shell-client.ts`). Preloader must never block hero HTML. Lazy-start Lottie/loops with IntersectionObserver.

## 12. Responsive & accessibility

- Design at **375px and 1440px**; test 375 / 768 / 1024 / 1440. `document.documentElement.scrollWidth === innerWidth` (no horizontal scroll).
- `md` (768) = dock → navbar; desktop-only interactions always have a mobile equivalent.
- Tap targets ≥ 44×44px. Fixed elements (dock, launcher) never cover the last content line.
- One H1 per page. Decorative text/images `aria-hidden` / `alt=""`. Icon buttons have `aria-label`.
- Focus: `focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0020d7]`.
- Contrast ≥ 4.5:1 for body text; muted grey only for labels.

## 13. Copy voice

First person ("I design…"), short sentences, real names (Blaupunkt EV, Incial). No "pixel-perfect", "cutting-edge", "seamless", "premium", no emoji in headings. Accent word in titles written `[like this]` in admin copy.

## 14. Section checklist (run before shipping UI)

- [ ] One story beat; passes the headings test.
- [ ] Only tokens from §3 and sizes from §4 — no new hex, no new size.
- [ ] One bold element, one primary CTA.
- [ ] Ends in proof (name, link, award, number).
- [ ] Readable with motion off; motion only on transform/opacity; reduced-motion respected.
- [ ] 375px clean, no horizontal scroll, tap targets ≥ 44px.
- [ ] Images via `next/image` with `sizes`; no new fonts, no autoplay media.
- [ ] `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm build` pass.

## 15. Known gaps (Dec 2026)

- `Dancing_Script` still loaded in `src/app/layout.tsx` and `--font-script` tokens in `globals.css` — remove.
- `.home-btn`, `.home-card`, `.home-page-title` classes are defined but not yet used by components; sections hard-code Tailwind equivalents. Converge on the classes.
- Stray blues (`#3b82f6`, `#60a5fa`, `#2563eb`) and arbitrary sizes (`text-[10px]`) remain in `src/components/home/`.
- Shared `SectionHeading` / `PillLink` components don't exist yet; create them before the next section rebuild.
- Project detail and case study pages are not yet on this scale.

**Project index rows** (`home/ShippedProjectsShowcase`): below `lg` each row is only the title (14px, wraps) and a one-line description (13px, ends in an ellipsis); slug, date and tags show from `lg`, where the description clamps to two lines.
