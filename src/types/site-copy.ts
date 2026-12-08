import type { HomeContent } from "@/lib/home-content-defaults";
import type { ContactSectionSettings } from "./contact";

export interface SiteCopyReviewItem {
  id: string;
  name: string;
  content: string;
  designation?: string;
  rating: number;
}

export interface SiteCopyCreativeCategory {
  title: string;
  description: string;
  image: string;
  lottieUrl?: string;
}

export interface SiteCopyTool {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  url?: string;
}

export interface SiteCopyHighlight {
  label: string;
  title: string;
  copy: string;
}

export interface SiteCopyTestimonial {
  quote: string;
  name: string;
  role: string;
  company: string;
  link: string;
  rating?: number;
}

export type SiteCopyTimelineCategory = "experience" | "education";

export interface SiteCopyTimelineEntry {
  role: string;
  organization: string;
  duration: string;
  copy: string;
  category?: SiteCopyTimelineCategory;
}

export interface SiteCopyComparisonFeature {
  label: string;
  others: boolean;
  me: boolean;
}

export interface SiteCopyFaqItem {
  question: string;
  answer: string;
}

export interface SiteCopyNavLink {
  name: string;
  path: string;
}

export interface SiteCopyContent {
  heroStatusLine: string;
  homeAboutBody: string;
  skillsHeading: string;
  homeToolboxIntro: string;
  homeToolCategories: Array<{
    id: string;
    name: string;
    description: string;
  }>;
  homeTools: SiteCopyTool[];
  homeRecentWebProjectIds: string[];
  /** Design rows shown first, in order. */
  homeDesignIds: string[];
  homeSlidingRoles: string;
  homeCreativeCategories: SiteCopyCreativeCategory[];
  homeReviewsHeading: string;
  homeReviewsIntro: string;
  homeReviewsItems: SiteCopyReviewItem[];
  aboutStickyNote: string;
  aboutLowerRightNote: string;
  aboutFooterTag: string;
  aboutIntroTitle: string;
  aboutIntroBody: string;
  aboutBookImage: string;
  aboutTimelineTitle: string;
  aboutTimelineEntries: SiteCopyTimelineEntry[];
  heroTagline: string;
  heroIntro: string;
  statementText: string;
  companiesHeading: string;
  projectsHeading: string;
  projectsIntro: string;
  designHeading: string;
  designIntro: string;
  aboutHeading: string;
  testimonialsHeading: string;
  testimonialsIntro: string;
  homeContactHeading: string;
  homeContactIntro: string;
  aboutHighlights: SiteCopyHighlight[];
  /** Home "About Me" paragraphs, separated by blank lines. */
  aboutMeIntro: string;
  testimonials: SiteCopyTestimonial[];
  aboutTypewriterQuote: string;
  servicesHeroTitle: string;
  servicesWhyEyebrow: string;
  servicesWhyHeading: string;
  servicesWhyIntro: string;
  servicesWhyCtaLabel: string;
  servicesWhyCtaUrl: string;
  servicesWhyFeatures: SiteCopyComparisonFeature[];
  servicesFaqEyebrow: string;
  servicesFaqHeading: string;
  servicesFaqIntro: string;
  servicesFaqItems: SiteCopyFaqItem[];
  servicesFaqCtaText: string;
  servicesFaqCtaLabel: string;
  contactEyebrow: string;
  contactHeading: string;
  contactSupportLine: string;
  contactGiantText: string;
  footerSupportCopy: string;
  footerEmail: string;
  footerCopyright: string;
  footerCredit: string;
  footerLocation: string;
  footerLargeText: string;
  aboutResumeUrl: string;
  aboutDesignResumeUrl: string;
  navLinks: SiteCopyNavLink[];
  preloaderText: string;
  contactBackgroundImage: string;
  contactInstagramLabel: string;
  contactLinkedinLabel: string;
  contactEmailLabel: string;
  resumeButtonLabel: string;
  heroMobileCtaLabel: string;
  heroMobileResumeLabel: string;
  seoSiteName: string;
  seoDefaultTitle: string;
  seoDescription: string;
  seoTwitterHandle: string;
  seoKeywords: string[];
  seoOgImageAlt: string;
  seoJobTitle: string;
  seoEmployer: string;
  seoEducation: string;
  seoPhone: string;
  seoKnowsAbout: string[];
  seoKnowsLanguage: string[];
  seoProfileImage: string;
}

export const siteCopyDefaults: SiteCopyContent = {
  heroStatusLine: "Available for freelance projects, collaborations.",
  homeAboutBody:
    "I started out being drawn to visuals, layout systems, and design tools. Over time that pulled me deeper into frontend development and product building, and now I enjoy working on projects where I can shape both the interface and the implementation.",
  skillsHeading: "Tools behind [the craft]",
  homeToolboxIntro:
    "The tools I use reflect how I work. Some help me design, some help me build, and some help me present ideas more clearly from rough concept to finished product.",
  homeToolCategories: [
    { id: "design", name: "Design Tools", description: "UI, branding, and prototyping" },
    { id: "video", name: "Motion and Video", description: "Motion graphics, editing, and 3D" },
    { id: "development", name: "Development Tools", description: "Frontend engineering and creative coding" },
  ],
  homeTools: [
    { id: "figma", name: "Figma", description: "Interface Design & Prototyping", icon: "https://skillicons.dev/icons?i=figma", category: "design", url: "" },
    { id: "photoshop", name: "Photoshop", description: "Image Manipulation & Editing", icon: "https://skillicons.dev/icons?i=ps", category: "design", url: "" },
    { id: "illustrator", name: "Illustrator", description: "Vector Graphics Software", icon: "https://skillicons.dev/icons?i=ai", category: "design", url: "" },
    { id: "aftereffects", name: "After Effects", description: "VFX & Motion Graphics", icon: "https://skillicons.dev/icons?i=ae", category: "video", url: "" },
    { id: "premiere", name: "Premiere Pro", description: "Video Editing Software", icon: "https://skillicons.dev/icons?i=pr", category: "video", url: "" },
    { id: "blender", name: "Blender", description: "3D Creation Suite", icon: "https://skillicons.dev/icons?i=blender", category: "video", url: "" },
    { id: "davinci", name: "DaVinci Resolve", description: "Color Correction & Editing", icon: "https://cdn.simpleicons.org/davinciresolve", category: "video", url: "" },
    { id: "react", name: "React", description: "UI Library", icon: "https://skillicons.dev/icons?i=react", category: "development", url: "" },
    { id: "nextjs", name: "Next.js", description: "React Framework", icon: "https://skillicons.dev/icons?i=nextjs", category: "development", url: "" },
    { id: "tailwind", name: "Tailwind CSS", description: "Utility-first CSS Framework", icon: "https://skillicons.dev/icons?i=tailwind", category: "development", url: "" },
    { id: "js", name: "JavaScript", description: "Programming Language", icon: "https://skillicons.dev/icons?i=js", category: "development", url: "" },
  ],
  homeRecentWebProjectIds: [],
  homeDesignIds: [],
  homeSlidingRoles:
    "Creative Director, UI Designer, Motion Graphics artist, Frontend Engineer, UX Researcher",
  homeCreativeCategories: [
    {
      title: "Motion Graphics",
      description: "Animated title sequences, UI motion, and short product loops built for the web and social.",
      image: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?q=80&w=600",
      lottieUrl: "https://v1.pinimg.com/videos/iht/expMp4/5f/13/31/5f1331c04272eb0210b7f42997bc4c5f_720w.mp4"
    },
    {
      title: "UI/UX Design",
      description: "Product interfaces, wireframes, and design systems built in Figma.",
      image: "https://i.pinimg.com/originals/06/78/0a/06780a83ccb6e905e4a62e58d670fc66.gif",
      lottieUrl: ""
    },
    {
      title: "Video Production",
      description: "Commercial edits, pacing, sound sync, and color grading in Premiere Pro and DaVinci Resolve.",
      image: "https://i.pinimg.com/originals/9c/06/f4/9c06f4f6c63b3e832b52bb0c60e0ffb6.gif",
      lottieUrl: ""
    },
    {
      title: "VFX Animation",
      description: "Compositing, particle passes, and frame-by-frame visual effects in After Effects.",
      image: "https://images.unsplash.com/photo-1600607686527-6fb886090705?q=80&w=600",
      lottieUrl: "https://v1.pinimg.com/videos/iht/expMp4/48/e7/83/48e783773884e91eb65eb4a8bfbeee2c_720w.mp4"
    },
    {
      title: "3D Modeling",
      description: "3D models, materials, and studio lighting rendered in Blender and exported as GLB.",
      image: "https://images.unsplash.com/photo-1616423640778-28d1b53229bd?q=80&w=600",
      lottieUrl: "https://v1.pinimg.com/videos/iht/expMp4/99/25/c4/9925c401f8eaa36ac99d6472df701a84_720w.mp4"
    },
    {
      title: "Visual Branding",
      description: "Logos, color palettes, type systems, and social kits for startups and creators.",
      image: "https://i.pinimg.com/originals/8b/f5/48/8bf54831ebcd64c99b13ffdde40c97fe.gif",
      lottieUrl: ""
    },
    {
      title: "Character Design",
      description: "Illustrated mascots, portrait stickers, and rigged character poses for web and print.",
      image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=600",
      lottieUrl: "https://v1.pinimg.com/videos/iht/expMp4/68/3f/7b/683f7bd1a42b8ac5dd38110fe29ac0e9_720w.mp4"
    }
  ],
  homeReviewsHeading: "Highlights and [Achievements]",
  homeReviewsIntro:
    "Hackathon wins, national event leadership, and recognitions across design and engineering.",
  homeReviewsItems: [
    {
      id: "nasa-space-apps",
      name: "NASA Space Apps",
      content:
        "Best Mission Concept Award in the senior category at NASA Space Apps Challenge 2025, Kanjirappally Local Chapter.",
      designation: "Achievement",
      rating: 0,
    },
    {
      id: "acm-hackathon",
      name: "ACM AJCE",
      content: "Won 1st place out of 150 teams in the UI/UX Hackathon.",
      designation: "Hackathon Result",
      rating: 0,
    },
    {
      id: "kochi-hackathon",
      name: "Kochi Hackathon 2025",
      content: "Shortlisted from 900+ participants in the 36-hour challenge with the AJCE team.",
      designation: "Shortlist",
      rating: 0,
    },
  ],
  aboutStickyNote: "Still learning.\nStill building.",
  aboutLowerRightNote:
    "Most of the work I am proud of started with a simple question: how can this be clearer, better, or more useful? That is still how I approach projects now.",
  aboutFooterTag: "Issue 2026 · Abin Varghese Archive",
  aboutIntroTitle: "Prologue",
  aboutIntroBody:
    "I am Abin Varghese, a full-stack developer, UI/UX designer, motion graphics designer, and 3D animator dedicated to building clear, useful products with refined interfaces. My path began with a fascination for typography, layouts, and brand identity, which naturally evolved from pure design into frontend engineering and comprehensive product development.\n\nCurrently, I'm a B.Tech Computer Science and Engineering student (Minor in VLSI) at Amal Jyothi College of Engineering (2023–Present). Alongside my studies, I serve as CTO & Full-Stack Developer at INCIAL, Chief Creative Officer (CCO) at MakerHub IEDC AJCE, Web Team Lead at GDG on Campus AJCE, and a Designer at TEDxAJCE.",
  aboutBookImage: "/about/abin-varghese.png",
  aboutTimelineTitle: "Chronicles of Work",
  heroTagline: "designer & developer",
  heroIntro: "I design interfaces and build them in React and Next.js, from Kerala, India.",
  statementText: "I {Professional pixel-pusher} design and build my own work, so nothing gets lost between Figma and production. Now I’m {Nerding out on AI} building AI tools too, *from first sketch to the last line of code.*",
  companiesHeading: "Companies and startups I have worked with:",
  projectsHeading: "Selected [deployments]",
  projectsIntro: "Use the arrow keys, click a preview to bring it forward, or select any project below.",
  designHeading: "Design & [Creative]",
  designIntro: "Case studies in branding, logo and interface design.",
  aboutHeading: "How I [got here]",
  testimonialsHeading: "Kind [words]",
  testimonialsIntro: "From the people I design and build with.",
  homeContactHeading: "Let's [work together]",
  homeContactIntro: "Have a project, role, or idea in mind? Send a quick note and I'll get back to you.",
  aboutMeIntro: "I'm a final-year B.Tech computer science student at Amal Jyothi College of Engineering. I'm curious about everything around me: how things are built, how they work and what it takes to create them.\n\nAs a small child, I was fascinated by rockets and space technology. Later, my love of computer games led me to coding, and then to web development. Today, I enjoy video and photo editing, graphic design, UI design, coding and robotics. I have worked on many websites, and at Incial, a startup, I developed full-stack applications.\n\nI have also built a self-driving car and an autonomous rescue drone system, and I'm now learning AI, machine learning and agentic workflows. You've heard the saying \"jack of all trades, master of none\". I'd rather not stop at Jack. I'm aiming for King.",
  aboutHighlights: [
    { label: "Craft", title: "Design to Production", copy: "Interfaces designed in Figma and shipped directly in React & Next.js." },
    { label: "Systems", title: "UI Systems & Motion", copy: "Scalable components, sharp typography, and 60fps micro-interactions." },
    { label: "Future", title: "AI-Native Products", copy: "Practical AI workflows, portfolio assistants, and full-stack builds." },
  ],
  testimonials: [],
  aboutTimelineEntries: [
    {
      role: "B.Tech Computer Science and Engineering (Minor in VLSI)",
      organization: "Amal Jyothi College of Engineering",
      duration: "2023 to Present",
      copy:
        "Pre-final year student with a 7.19 CGPA, building a strong foundation in software engineering while actively working on real product and design projects.",
      category: "education",
    },
    {
      role: "Full Stack Developer and UI/UX Designer",
      organization: "INCIAL",
      duration: "Jan 2024 to Present",
      copy:
        "Working across product design and development for client projects, with a focus on clean interfaces, usable systems, and solid frontend execution.",
      category: "experience",
    },
    {
      role: "Freelance Full Stack Web Developer",
      organization: "Independent",
      duration: "Mar 2023 to Present",
      copy:
        "Building websites and web apps from planning and design to development, deployment, and handoff.",
      category: "experience",
    },
    {
      role: "Data Science and Deep Learning Intern",
      organization: "Luminar Technolab, Kochi",
      duration: "Jun 2025",
      copy:
        "Worked on TensorFlow-based models for image classification and explored end-to-end deep learning workflows.",
      category: "experience",
    },
    {
      role: "Machine Learning Intern",
      organization: "Cognifyz Technologies",
      duration: "Apr 2025 to May 2025",
      copy:
        "Applied machine learning concepts in practical assignments and strengthened hands-on workflow knowledge.",
      category: "experience",
    },
    {
      role: "Chief Creative Officer (CCO)",
      organization: "MakerHub IEDC AJCE",
      duration: "2025 to Present",
      copy:
        "Leading creative direction, visual branding, and design coordination across flagship campus innovation programs including YIP 8.0, Incepta, EXLEVATE 3.0, and Startup Summit 2026.",
      category: "experience",
    },
    {
      role: "Web Team Lead",
      organization: "GDG on Campus AJCE",
      duration: "2025 to Present",
      copy:
        "Leading web development initiatives, technical workshops, and community web platforms for Google Developer Groups on Campus at AJCE.",
      category: "experience",
    },
    {
      role: "Core Lead — Tech & Media Team (SIH 2025)",
      organization: "Smart India Hackathon · AJCE",
      duration: "Dec 2025",
      copy:
        "Served as Core Lead on the Program Organising Team across both Tech and Media for the 5-day national-level Smart India Hackathon 2025 hosted at Amal Jyothi College of Engineering.",
      category: "experience",
    },
    {
      role: "Social Media & Visual Designer",
      organization: "TEDxAJCE",
      duration: "2023 to 2026",
      copy:
        "Three-year designer for TEDxAJCE; produced 58+ social media visuals, motion pieces, and brand assets for TEDxAJCE 2026 (Theme: ORIGIN — Begins Where It Matters).",
      category: "experience",
    },
    {
      role: "DevOps with AI Industry Immersion",
      organization: "NeST Digital Academy, Kochi",
      duration: "Feb 2026",
      copy:
        "Learned AWS, Docker, and AI-assisted DevOps workflows with a focus on deployment pipelines and CI/CD.",
      category: "experience",
    },
  ],
  aboutTypewriterQuote: "\"Good design gets attention. Good product design keeps it.\"",
  servicesHeroTitle: "Services",
  servicesWhyEyebrow: "Why work with me",
  servicesWhyHeading: "Why work [with me]",
  servicesWhyIntro:
    "I work across both design and development, which means less handoff friction, clearer execution, and better alignment between the original idea and the final product.",
  servicesWhyCtaLabel: "Get Started",
  servicesWhyCtaUrl: "/contact",
  servicesWhyFeatures: [
    { label: "Design and development in one workflow", others: false, me: true },
    { label: "Cleaner handoff between idea and build", others: false, me: true },
    { label: "Strong visual polish", others: true, me: true },
    { label: "Product-minded execution", others: true, me: true },
    { label: "Flexible across creative and technical work", others: false, me: true },
  ],
  servicesFaqEyebrow: "FAQs",
  servicesFaqHeading: "Common [Questions]",
  servicesFaqIntro:
    "A few quick answers about the kind of work I take on and how I usually approach a project.",
  servicesFaqItems: [
    {
      question: "What kind of projects do you usually take on?",
      answer:
        "I usually work on portfolio sites, business websites, admin dashboards, frontend-heavy products, and design-led digital experiences.",
    },
    {
      question: "Do you only design, or do you also build?",
      answer:
        "I do both. One of my strengths is being able to move from interface design into frontend and full-stack implementation without losing the original direction of the work.",
    },
    {
      question: "Are you available for freelance work?",
      answer:
        "Yes. I am open to freelance work, collaborations, and selected longer-term opportunities depending on the scope.",
    },
    {
      question: "Do you work with startups and student-led teams?",
      answer:
        "Yes. I am comfortable working with early-stage ideas and helping shape them into something clearer and more ready to build.",
    },
    {
      question: "How do you usually start a project?",
      answer:
        "I usually start by understanding the goal, audience, required features, and the overall visual direction. After that, I move into structure, design, and implementation in a practical order.",
    },
    {
      question: "Can you help improve an existing product or site?",
      answer:
        "Yes. I can step into an existing product or site to improve the UI, clean up the frontend, refine flows, or make the overall experience feel more consistent.",
    },
  ],
  servicesFaqCtaText: "Could not find the answer you were looking for?",
  servicesFaqCtaLabel: "Contact Me",
  contactEyebrow: "Let's Connect",
  contactHeading: "Let's talk.",
  contactSupportLine:
    "The easiest way to start is with a simple message about what you are working on and where you need help.",
  contactGiantText: "Contact Me",
  footerSupportCopy:
    "Full-stack development, UI/UX design, branding, and creative visual work from Idukki, Kerala.",
  footerEmail: "toabinvarghese@gmail.com",
  footerCopyright: "ABIN VARGHESE 2026 ©",
  footerCredit: "",
  footerLocation: "Idukki, Kerala, India",
  footerLargeText: "Abin Varghese",
  aboutResumeUrl: "/resume/Abin_Varghese_Resume.pdf",
  aboutDesignResumeUrl: "/resume/Abin-Varghese-Portfolio.pdf",
  navLinks: [
    { name: "Home", path: "/#act-01" },
    { name: "Skills", path: "/#act-02" },
    { name: "Projects", path: "/#projects" },
    { name: "About", path: "/#about-me" },
    { name: "Contact", path: "/#contact" },
  ],
  preloaderText: "Abin Varghese",
  contactBackgroundImage: "https://static.vecteezy.com/system/resources/thumbnails/013/396/404/small/crumpled-paper-texture-realisric-crease-sheet-free-vector.jpg",
  contactInstagramLabel: "Instagram",
  contactLinkedinLabel: "LinkedIn",
  contactEmailLabel: "Gmail",
  resumeButtonLabel: "Resume",
  heroMobileCtaLabel: "Projects",
  heroMobileResumeLabel: "Resume",
  seoSiteName: "Abin Varghese Portfolio",
  seoDefaultTitle: "Abin Varghese | Front-End Developer & UI/UX Designer",
  seoDescription:
    "Portfolio of Abin Varghese — Computer Science B.Tech student at AJCE, Front-End Developer, UI/UX Designer, Motion Graphics Designer, and 3D Animator building Next.js products and brand systems.",
  seoTwitterHandle: "@abin_varghese",
  seoKeywords: [
    "Abin Varghese",
    "Abin Varghese portfolio",
    "Front-End Developer",
    "UI/UX Designer",
    "Next.js Developer",
    "React Developer",
    "Tailwind CSS Developer",
    "Figma Designer",
    "TypeScript Developer",
    "Web Developer India",
    "Front-End Developer Kerala",
    "Web Developer Kottayam",
    "Freelance Web Developer India",
    "UI/UX Designer Portfolio",
    "Next.js Developer Portfolio",
    "React Developer Portfolio",
    "Hire Front-End Developer India",
    "Web Design Services Kerala",
    "Smart India Hackathon",
    "Amal Jyothi College of Engineering",
  ],
  seoOgImageAlt: "Abin Varghese — Front-End Developer & UI/UX Designer",
  seoJobTitle: "Front-End Developer & UI/UX Designer",
  seoEmployer: "INCIAL",
  seoEducation: "Amal Jyothi College of Engineering",
  seoPhone: "+916282824259",
  seoKnowsAbout: [
    "React",
    "Next.js",
    "Tailwind CSS",
    "UI/UX Design",
    "Figma",
    "JavaScript",
    "TypeScript",
    "Python",
    "Motion Graphics",
    "After Effects",
    "Blender",
    "Framer Motion",
    "GSAP",
    "Supabase",
    "Docker",
  ],
  seoKnowsLanguage: ["en", "ml"],
  seoProfileImage: "/profile.jpg",
};

export interface PublicSiteShellContent {
  siteCopy: SiteCopyContent;
  socialLinks: HomeContent["socialLinks"];
  contactSettings: ContactSectionSettings;
}
