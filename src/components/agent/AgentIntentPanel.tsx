"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Chip } from "@heroui/react";
import { ArrowUpRight, Calendar } from "lucide-react";
import { BorderBeam } from "border-beam";
import { useJarvisStore } from "@/store/useJarvisStore";

export type AssistantIntent = "about" | "projects" | "skills" | "contact" | "none";

export interface ProjectPreview {
  id?: string;
  title: string;
  tech?: string;
}

interface AgentIntentPanelProps {
  intent: AssistantIntent;
  projects: ProjectPreview[];
}

const FALLBACK_PROJECTS: ProjectPreview[] = [
  { title: "Fluid 3D Engine", tech: "Three.js / React" },
  { title: "SaaS Dashboard", tech: "Next.js / Prisma" },
];

const SKILLS = ["Next.js", "Three.js", "React", "TypeScript", "Node.js", "GLSL", "Supabase", "GSAP"];

const cardClass =
  "rounded-3xl border border-black/[0.07] bg-[#f5f7ff] p-5 transition-colors hover:border-[#0020d7]/40";

function SectionLabel({ children }: { children: string }) {
  return (
    <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.35em] text-[#0020d7]/70">{children}</p>
  );
}

/** Rich context card shown under the latest reply, chosen by the intent the API returns. */
export default function AgentIntentPanel({ intent, projects }: AgentIntentPanelProps) {
  const closeJarvis = useJarvisStore((state) => state.closeJarvis);
  if (intent === "none") return null;
  const titledProjects = projects.filter((project) => project.title?.trim());
  const shownProjects = titledProjects.length > 0 ? titledProjects.slice(0, 4) : FALLBACK_PROJECTS;

  return (
    <motion.div
      key={intent}
      initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="mt-4"
    >
      {intent === "about" && (
        <BorderBeam size="sm" colorVariant="ocean" theme="light" borderRadius={24}>
          <div className={cardClass}>
            <SectionLabel>Identity</SectionLabel>
            <h3 className="text-3xl font-semibold leading-none tracking-tight text-neutral-900 md:text-4xl">
              Abin <span className="text-neutral-400">Varghese.</span>
            </h3>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-neutral-600">
              Front-end architect focused on creative engineering, 3D web experiences and immersive UI systems.
            </p>
          </div>
        </BorderBeam>
      )}

      {intent === "projects" && (
        <div>
          <SectionLabel>Selected work</SectionLabel>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {shownProjects.map((project) => (
              <Link key={project.id ?? project.title}href="/#projects" onClick={closeJarvis} className={`${cardClass} group block`}>
                <div className="flex items-start justify-between gap-3">
                  <h4 className="text-base font-medium text-neutral-900">{project.title}</h4>
                  <ArrowUpRight size={16} className="shrink-0 text-neutral-400 transition-colors group-hover:text-[#0020d7]" />
                </div>
                <p className="mt-1 font-mono text-[11px] text-neutral-500">{project.tech ?? "Creative engineering"}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {intent === "skills" && (
        <div>
          <SectionLabel>Stack</SectionLabel>
          <div className="flex flex-wrap gap-2">
            {SKILLS.map((skill) => (
              <Chip key={skill} size="md" variant="secondary" className="agent-chip">
                {skill}
              </Chip>
            ))}
          </div>
        </div>
      )}

      {intent === "contact" && (
        <BorderBeam size="sm" colorVariant="ocean" theme="light" borderRadius={24}>
          <div className={`${cardClass} flex flex-col gap-3`}>
            <Link href="/#contact" onClick={closeJarvis} className="group flex items-center justify-between gap-3">
              <div>
                <SectionLabel>Open for work</SectionLabel>
                <p className="text-base text-neutral-900">Reach Abin directly in the contact section.</p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0020d7] text-white shadow-[0_8px_20px_rgba(0,32,215,0.35)]">
                <ArrowUpRight size={18} />
              </span>
            </Link>
            <button
              type="button"
              onClick={async () => {
                closeJarvis();
                try {
                  const { getCalApi } = await import("@calcom/embed-react");
                  const cal = await getCalApi();
                  cal("modal", { calLink: "abinvarghese" });
                } catch {
                  window.open("https://cal.com/abinvarghese", "_blank", "noopener,noreferrer");
                }
              }}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#0020d7]/20 bg-white text-xs font-semibold text-[#0020d7] transition hover:border-[#0020d7]/40 hover:bg-[#0020d7]/[0.04]"
            >
              <Calendar size={14} />
              <span>Book a 15-min call</span>
            </button>
          </div>
        </BorderBeam>
      )}
    </motion.div>
  );
}
