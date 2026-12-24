"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { IconBrandBehance, IconBrandGithub, IconBrandInstagram, IconBrandLinkedin, IconCalendar, IconMail, type Icon } from "@tabler/icons-react";
import { ArrowUpRight } from "lucide-react";
import type { AnswerCard, FactItem, LinkSite, ProfileLink, ProfileSummary, SkillGroup } from "@/lib/agent/answer-cards";

const FACTS_BEFORE_MORE = 4;
const panelClass = "overflow-hidden rounded-3xl border border-black/[0.07] bg-[#f5f7ff]";
const focusClass = "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0020d7]";

const LINK_ICONS: Readonly<Record<LinkSite, Icon>> = {
  linkedin: IconBrandLinkedin,
  github: IconBrandGithub,
  behance: IconBrandBehance,
  instagram: IconBrandInstagram,
  email: IconMail,
  calendar: IconCalendar,
};

function LinkRow({ link: { site, label, handle, url } }: { link: ProfileLink }) {
  const SiteIcon = LINK_ICONS[site];
  const isWeb = site !== "email";
  return (
    <li className="border-t border-black/[0.07] first:border-t-0">
      <a
        href={url}
        {...(isWeb ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        className={`group flex min-h-14 items-center gap-3 px-4 py-2.5 transition-colors hover:bg-[#0020d7]/[0.04] ${focusClass}`}
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#0020d7] ring-1 ring-black/[0.07]">
          <SiteIcon size={18} stroke={1.75} aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium text-neutral-900">{label}</span>
          <span className="block truncate text-xs text-neutral-500">{handle}</span>
        </span>
        <ArrowUpRight size={16} className="shrink-0 text-neutral-400 transition-colors group-hover:text-[#0020d7]" aria-hidden />
      </a>
    </li>
  );
}

function FactRow({ item: { title, detail, period } }: { item: FactItem }) {
  const isOngoing = /present/i.test(period);
  return (
    <li className="relative pb-4 pl-5 last:pb-0">
      <span aria-hidden className={`absolute left-0 top-1.5 h-2.5 w-2.5 rounded-full border-2 border-[#0020d7] ${isOngoing ? "bg-[#0020d7]" : "bg-white"}`} />
      <span className="block text-sm font-medium leading-snug text-neutral-900">{title}</span>
      <span className="mt-0.5 block text-xs leading-relaxed text-neutral-600">{[detail, period].filter(Boolean).join(" · ")}</span>
    </li>
  );
}

function Facts({ title, items }: { title: string; items: readonly FactItem[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const shown = isOpen ? items : items.slice(0, FACTS_BEFORE_MORE);
  return (
    <section aria-label={title} className={`${panelClass} p-4`}>
      <h3 className="mb-3 text-sm font-semibold text-neutral-900">{title}</h3>
      <ol className="relative before:absolute before:bottom-3 before:left-[4.5px] before:top-2 before:w-px before:bg-[#0020d7]/20">
        {shown.map((item) => <FactRow key={`${item.title}-${item.period}`} item={item} />)}
      </ol>
      {items.length > FACTS_BEFORE_MORE ? (
        <button type="button" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)} className={`-mx-2 mt-1 min-h-11 rounded-xl px-2 text-sm font-medium text-[#0020d7] hover:underline ${focusClass}`}>
          {isOpen ? "Show fewer" : `Show all ${items.length}`}
        </button>
      ) : null}
    </section>
  );
}

function Skills({ groups }: { groups: readonly SkillGroup[] }) {
  return (
    <section aria-label="Tools" className={`${panelClass} flex flex-col gap-4 p-4`}>
      {groups.map((group) => (
        <div key={group.id}>
          <h3 className="mb-2 text-sm font-semibold text-neutral-900">{group.title}</h3>
          <ul className="flex flex-wrap gap-1.5">
            {group.items.map(({ name, icon }) => (
              <li key={name} className="flex items-center gap-1.5 rounded-xl border border-black/[0.07] bg-white py-1.5 pl-1.5 pr-2.5 text-xs font-medium text-neutral-800">
                {icon ? <Image src={icon} alt="" width={20} height={20} unoptimized className="h-5 w-5 object-contain" /> : null}
                {name}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

function Profile({ name, role, location, studying }: ProfileSummary) {
  return (
    <section aria-label="Profile" className={`${panelClass} flex items-center gap-4 p-4`}>
      <Image src="/characters/abin-photo-384.webp" alt={name} width={72} height={72} className="h-[72px] w-[72px] shrink-0 rounded-full object-cover ring-1 ring-black/10" />
      <div className="min-w-0">
        <h3 className="text-lg font-semibold leading-tight text-neutral-900">{name}</h3>
        <p className="mt-0.5 text-sm text-neutral-700">{role}</p>
        <p className="mt-1 text-xs leading-relaxed text-neutral-500">{[location, studying].filter(Boolean).join(" · ")}</p>
      </div>
    </section>
  );
}

function renderCard(card: AnswerCard): ReactNode {
  switch (card.type) {
    case "profile":
      return <Profile {...card} />;
    case "facts":
      return <Facts title={card.title} items={card.items} />;
    case "skills":
      return <Skills groups={card.groups} />;
    case "links":
      return <ul aria-label="Links" className={panelClass}>{card.links.map((link) => <LinkRow key={link.site} link={link} />)}</ul>;
  }
}

/** The visual part of an answer. The server picks the cards and fills them from site content. */
export default function AgentAnswerCards({ cards }: { cards: readonly AnswerCard[] }) {
  const reduceMotion = useReducedMotion();
  if (cards.length === 0) return null;
  return (
    <div className="mt-4 flex flex-col gap-3">
      {cards.map((card, i) => (
        <motion.div
          key={card.type}
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1 + i * 0.08, ease: [0.16, 1, 0.3, 1] }}
        >
          {renderCard(card)}
        </motion.div>
      ))}
    </div>
  );
}
