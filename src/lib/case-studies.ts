/**
 * Long-form design case studies, rendered at /work/[slug].
 * Facts and artwork come from the published Behance projects; add nothing here
 * (quotes, numbers, timelines) that cannot be checked against the source.
 */

const BEHANCE_MODULES = "https://mir-s3-cdn-cf.behance.net/project_modules";

/** A region of the source picture, in its own pixels. */
export interface ImageCrop {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CaseStudyImage {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Shows only the artwork on a Behance board; the board's written text lives on the page as text. */
  crop?: ImageCrop;
}

export interface CaseStudyChapter {
  label: string;
  title: string;
  paragraphs: readonly string[];
  images: readonly CaseStudyImage[];
}

export interface CaseStudy {
  slug: string;
  behanceId: string;
  name: string;
  headline: string;
  summary: string;
  services: readonly string[];
  tools: readonly string[];
  year: string;
  team: readonly string[];
  behanceUrl: string;
  /** The 16:9 cover slide of the Behance project, used wherever the work is listed. */
  thumb: CaseStudyImage;
  chapters: readonly CaseStudyChapter[];
}

/** A published Behance project that is shown with pictures but has no case study page. */
export interface BehanceFeature {
  behanceId: string;
  /** Title and link let a project be listed even when the CMS has no entry for it. */
  title?: string;
  url?: string;
  label: string;
  summary: string;
  year?: string;
  cover: CaseStudyImage;
}

const wide = (file: string, alt: string, height: number, crop?: ImageCrop): CaseStudyImage => ({
  src: `${BEHANCE_MODULES}/1400_webp/${file}.png`,
  alt,
  width: 1400,
  height,
  crop,
});

const area = (x: number, y: number, width: number, height: number): ImageCrop => ({ x, y, width, height });

const cover = (file: string, alt: string, crop?: ImageCrop): CaseStudyImage => ({
  src: `${BEHANCE_MODULES}/fs_webp/${file}.png`,
  alt,
  width: 1920,
  height: 1080,
  crop,
});

const TEDX_KEY_VISUAL = cover("f9f4ca248916113.69fcbf37394db", "TEDxAJCE ORIGIN key visual: a red X breaking into particles on black");
const TEDX_LOGO_BOARD = "1799a9248916113.69fc4f2338feb";
const TEDX_MOCKUPS = "ecbb1a248916113.69fc602f3a487";
const TEDX_PRINT = "2f028a248916113.69fc602f3a948";
const TUKZO_COLOURS = wide("af1deb223403295.67f7eb4ae93b1", "Tukzo logo on black, orange, pink and purple backgrounds", 788);
const TUKZO_HOME = "8f4223223403295.67f7eb4ae9dbb";
const TUKZO_BROWSER = "0e0407223403295.67f7eb4ae7c35";

export const CASE_STUDIES: readonly CaseStudy[] = [
  {
    slug: "tedxajce-2026",
    behanceId: "248916113",
    name: "TEDxAJCE 2026",
    headline: "Every idea starts somewhere.",
    summary: "The visual identity for ORIGIN, the 2026 edition of TEDxAJCE, an independently organised TEDx event.",
    services: ["Visual identity", "Graphic design", "Illustration"],
    tools: ["Figma", "Photoshop", "Illustrator", "After Effects", "Premiere Pro"],
    year: "2026",
    team: ["Abin Varghese", "Amith Thomas", "Neil Biby", "Anjalo Varghese", "Aevlin Prince", "Pooja S Mohan"],
    behanceUrl: "https://www.behance.net/gallery/248916113/TEDxAJCE-2026",
    thumb: TEDX_KEY_VISUAL,
    chapters: [
      {
        label: "The theme",
        title: "A theme about beginnings, not outcomes",
        paragraphs: [
          "ORIGIN asks where meaningful change actually starts. The event looks at intentional beginnings: purpose, direction and the roots of an idea.",
          "The identity draws on cosmic formations and gravity, for the energy, chaos and structure behind any beginning. A theme video introduced it before the campaign opened.",
        ],
        images: [],
      },
      {
        label: "The mark",
        title: "From a notebook sketch to the X",
        paragraphs: [
          "One side of the X scatters like a Big Bang, for ideas being born and expanding. A brush stroke carries the raw energy, and an orbital form inspired by black holes marks the single point it all comes from.",
          "We tried abstract space imagery, warped gravity and minimal structures, then refined the mark until it stayed recognisable while keeping the idea.",
        ],
        images: [
          wide(TEDX_LOGO_BOARD, "Notebook sketch of the X beside early shape studies", 2876, area(135, 330, 1145, 480)),
          wide(TEDX_LOGO_BOARD, "Brush stroke and orbit studies combining into the red X", 2876, area(135, 1140, 1145, 920)),
          wide(TEDX_LOGO_BOARD, "The final TEDxAJCE mark on black and on white", 2876, area(130, 2415, 1150, 380)),
        ],
      },
      {
        label: "The system",
        title: "Red, black, white, two typefaces",
        paragraphs: [
          "Red for ignition, black for depth, white for clarity. Inter and Poppins keep it bold and readable across every format.",
        ],
        images: [],
      },
      {
        label: "The campaign",
        title: "Rolling it out in public",
        paragraphs: [
          "Social grids built the theme-year reveal, then speakers, team and ticket launch followed in the same language.",
        ],
        images: [
          wide("27001f248916113.69fc539e87fc1", "Social media campaign shown on phone screens", 1838, area(195, 395, 1030, 1350)),
          wide("5e1662248916113.69fc578b7fb8f", "Volunteer, theme and ticket posts", 1534, area(128, 150, 1140, 905)),
        ],
      },
      {
        label: "The room",
        title: "Print and physical pieces",
        paragraphs: ["The same system carries into the brochure, event collateral and merchandise."],
        images: [
          wide(TEDX_MOCKUPS, "Standees, notebooks, a bag, a bottle and T-shirts", 2639, area(130, 200, 1140, 2420)),
          wide(TEDX_PRINT, "Brochure, billboard, passes and lanyards", 1434),
        ],
      },
    ],
  },
  {
    slug: "tukzo",
    behanceId: "223403295",
    name: "Tukzo",
    headline: "A receipt you never have to print.",
    summary: "Logo design for Tukzo, an eco-friendly billing app for restaurants and shops.",
    services: ["Logo design", "Branding", "UI/UX"],
    tools: ["Figma", "Photoshop", "Illustrator"],
    year: "2025",
    team: [],
    behanceUrl: "https://www.behance.net/gallery/223403295/Tukzo",
    thumb: wide("a46a54223403295.67f7eb4ae8824", "Tukzo cover: the app on two phones beside the name", 788),
    chapters: [
      {
        label: "The brief",
        title: "Billing without the paper",
        paragraphs: [
          "Tukzo brings billing for cafés, restaurants and local shops into one digital platform, to cut paper waste and lower costs.",
        ],
        images: [wide("840620223403295.67f7eb4aea4ac", "Tukzo wordmark and symbol on navy", 788)],
      },
      {
        label: "The mark",
        title: "One symbol, two apps",
        paragraphs: ["The business app and the customer app share one construction, so they read as a pair."],
        images: [wide("955ec3223403295.67f7eb4ae755e", "Construction of the Tukzo and Tukzo Customer marks", 788)],
      },
      {
        label: "The colour",
        title: "Bright blocks on a deep navy",
        paragraphs: ["A multicolour symbol on navy, with flat and single-colour versions for other backgrounds."],
        images: [TUKZO_COLOURS],
      },
      {
        label: "In use",
        title: "On the home screen and in the browser",
        paragraphs: ["The mark has to hold up as an app icon, a browser favicon and in one colour."],
        images: [
          wide("bb74b8223403295.67f7eb4ae9896", "Full set of logo variations", 788),
          wide(TUKZO_HOME, "Tukzo app icon on a phone home screen", 788, area(775, 70, 600, 650)),
          wide(TUKZO_BROWSER, "Tukzo shown on phones beside a browser window", 788, area(575, 100, 690, 660)),
        ],
      },
    ],
  },
];

/** The cover Behance shows for a project on the profile grid. */
const projectCover = (file: string, alt: string): CaseStudyImage => ({
  src: `https://mir-s3-cdn-cf.behance.net/projects/max_808_webp/${file}.png`,
  alt,
  width: 808,
  height: 632,
});

export const BEHANCE_FEATURES: readonly BehanceFeature[] = [
  {
    behanceId: "238218229",
    label: "Portfolio",
    summary: "My graphic and motion design portfolio: logos, UI/UX, social media, motion, visual effects and 3D.",
    year: "2026",
    cover: wide("11f73a238218229.6a04f94e76a17", "Cover of the 2026 graphic and motion design portfolio", 788),
  },
  {
    behanceId: "252786849",
    title: "Social Media Poster Collection",
    url: "https://www.behance.net/gallery/252786849/Social-Media-Poster-Collection",
    label: "Social media",
    summary: "A collection of social media poster designs.",
    cover: projectCover("2ef0fb252786849.Y3JvcCw4MDgsNjMyLDAsMA", "Social Media Poster Collection cover"),
  },
  {
    behanceId: "250597865",
    title: "Logofolio",
    url: "https://www.behance.net/gallery/250597865/Logofolio",
    label: "Logo design",
    summary: "A collection of logo designs.",
    cover: projectCover("8e8f14250597865.Y3JvcCwxMzgwLDEwODAsMjcwLDA", "Logofolio cover"),
  },
  {
    behanceId: "250307865",
    title: "SparkX 2025",
    url: "https://www.behance.net/gallery/250307865/SparkX-2025-College-Tech-Fest-Branding",
    label: "Branding",
    summary: "Branding for SparkX 2025, a college tech fest.",
    year: "2025",
    cover: projectCover("2fc7bb250307865.Y3JvcCw4MDgsNjMyLDAsMA", "SparkX 2025 cover"),
  },
  {
    behanceId: "250298245",
    title: "EDSAGA",
    url: "https://www.behance.net/gallery/250298245/EDSAGA-Education-Brand-Identity",
    label: "Brand identity",
    summary: "Brand identity for EDSAGA, an education brand.",
    cover: projectCover("d180d1250298245.Y3JvcCwyMDcxLDE2MjAsNDA1LDA", "EDSAGA cover"),
  },
  {
    behanceId: "250285757",
    title: "Moon Hill",
    url: "https://www.behance.net/gallery/250285757/Moon-Hill-Spice-Brand-Identity-Design",
    label: "Brand identity",
    summary: "Brand identity design for Moon Hill, a spice brand.",
    cover: projectCover("269523250285757.Y3JvcCwxNjE2LDEyNjQsMCww", "Moon Hill cover"),
  },
  {
    behanceId: "250138321",
    title: "Azure 2026",
    url: "https://www.behance.net/gallery/250138321/Azure-2026-College-Fest",
    label: "College fest",
    summary: "Design for Azure 2026, a college fest.",
    year: "2026",
    cover: projectCover("578e76250138321.Y3JvcCw4MDgsNjMyLDAsMA", "Azure 2026 cover"),
  },
];

export function findBehanceFeature(source: string): BehanceFeature | undefined {
  return BEHANCE_FEATURES.find((feature) => source.includes(feature.behanceId));
}

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return CASE_STUDIES.find((study) => study.slug === slug);
}

/** Case study written up for a Behance link or embed code, if there is one. */
export function findCaseStudyByBehanceSource(source: string): CaseStudy | undefined {
  return CASE_STUDIES.find((study) => source.includes(study.behanceId));
}
