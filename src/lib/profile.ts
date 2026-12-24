/**
 * Facts taken from Abin's own LinkedIn and GitHub profiles (read December 2026).
 * Shown on /about and repeated in JSON-LD, llms.txt and the assistant's knowledge.
 * Add only what can be checked against a public profile.
 */
export interface ProfileRole {
  title: string;
  organization: string;
  period: string;
}

export interface Credential {
  name: string;
  issuer: string;
  issued: string;
}

export interface OpenSourceProject {
  name: string;
  stack: string;
  summary: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const GITHUB_URL = "https://github.com/AbinVarghexe";

export const PROFILE_URLS: readonly string[] = [
  "https://www.linkedin.com/in/toabinvarghese",
  GITHUB_URL,
  "https://www.behance.net/toabinvarghese",
  "https://www.instagram.com/abeeeein/",
];

export const EDUCATION = {
  school: "Amal Jyothi College of Engineering",
  degree: "B.Tech in Computer Science and Engineering, minor in VLSI",
  cgpa: "7.54",
  period: "2023 – present",
} as const;

export const EXPERIENCE: readonly ProfileRole[] = [
  { title: "Professional Organizer", organization: "GDG on Campus AJCE", period: "Nov 2026 – present" },
  { title: "Design Head & Frontend Developer (internship)", organization: "Incial", period: "Apr 2024 – Jun 2026" },
  { title: "DevOps Intern", organization: "NeST Technologies, Kochi", period: "Feb – Mar 2026" },
  { title: "Web Team Lead", organization: "GDG on Campus AJCE", period: "Oct 2025 – Apr 2026" },
  { title: "Chief Creative Officer", organization: "MakerHub IEDC AJCE", period: "Jul 2025 – Apr 2026" },
  { title: "Data Science & Deep Learning Intern", organization: "Luminar Technolab, Kochi", period: "Jun 2025" },
  { title: "Machine Learning Intern", organization: "Cognifyz Technologies (remote)", period: "Apr – May 2025" },
  { title: "Core Team Member", organization: "Blankspace", period: "Aug 2024 – Apr 2026" },
  { title: "Graphic Designer", organization: "TEDxAJCE", period: "2024 – 2026" },
];

export const CREDENTIALS: readonly Credential[] = [
  { name: "NPTEL Cloud Computing", issuer: "IIT Kharagpur", issued: "Apr 2026" },
  { name: "Java Foundations", issuer: "Oracle", issued: "Oct 2024" },
  { name: "Getting Started with Enterprise Data Science", issuer: "IBM", issued: "Mar 2024" },
  { name: "Introduction to Front-End Development", issuer: "Coursera", issued: "Feb 2024" },
  { name: "Foundations of User Experience (UX) Design", issuer: "Coursera", issued: "Feb 2024" },
  { name: "Introduction to Programming Using Python", issuer: "Coursera", issued: "Nov 2023" },
];

export const OPEN_SOURCE: readonly OpenSourceProject[] = [
  { name: "LigthSuvara-Web-App", stack: "TypeScript", summary: "Admin dashboard for educational management with role-based access and event workflows." },
  { name: "SARAS-Swarm-System", stack: "Python", summary: "Edge AI multi-drone swarm for locating disaster victims." },
  { name: "rccar", stack: "Python", summary: "Autonomous RC car software for Raspberry Pi 4 with YOLOv8, lane tracking and PID steering." },
  { name: "StreamDock", stack: "JavaScript", summary: "Adobe CEP panel for Premiere Pro and After Effects that downloads YouTube videos and Instagram Reels." },
  { name: "kuttipencil-adobe", stack: "JavaScript", summary: "Malayalam typography and font-encoding converter extension for Photoshop and Illustrator." },
  { name: "ABINFLIX", stack: "JavaScript", summary: "Movie and TV discovery app using the TMDB API and Redux Toolkit." },
];

export const PROFILE_FAQ: readonly FaqItem[] = [
  {
    question: "Who is Abin Varghese?",
    answer: "Abin Varghese is a front-end developer and UI/UX designer from Kerala, India, studying Computer Science and Engineering at Amal Jyothi College of Engineering.",
  },
  {
    question: "What does Abin Varghese build with?",
    answer: "Web interfaces with React, Next.js, TypeScript, Tailwind CSS and Supabase, designed in Figma, with graphics and motion work in Photoshop, Illustrator, After Effects and Premiere Pro.",
  },
  {
    question: "What experience does Abin Varghese have?",
    answer: "Design and front-end work at Incial, internships in DevOps at NeST Technologies, deep learning at Luminar Technolab and machine learning at Cognifyz Technologies, and student leadership at GDG on Campus AJCE and MakerHub IEDC AJCE.",
  },
  {
    question: "Where can I see Abin Varghese's work?",
    answer: "Development and design projects are on this site's projects page, source code is on GitHub (AbinVarghexe) and design case studies are on Behance (toabinvarghese).",
  },
];

export const repositoryUrl = (name: string): string => `${GITHUB_URL}/${name}`;
