import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import AskAgentButton from "@/components/agent/AskAgentButton";
import { Artwork } from "@/components/work/Artwork";
import CaseRail, { type CaseSection } from "@/components/work/CaseRail";
import type { CaseStudy, CaseStudyChapter, CaseStudyImage } from "@/lib/case-studies";
import { cn } from "@/lib/utils";
import { BODY, CASE_TITLE, LABEL, SECTION_TITLE } from "@/lib/typography";

/** One wide column, as on a Behance project; from `xl` it also leaves room for the section rail. */
const COLUMN = "mx-auto w-full max-w-[1132px] md:px-4 xl:max-w-[min(1132px,calc(100vw-22rem))]";
/** Text starts on the same left edge as the boards. */
const TEXT = `${COLUMN} flex flex-col items-start gap-4 px-5 md:gap-5 md:px-4`;
const MEASURE = "max-w-[46rem]";
/** A picture narrower than this (source pixels) shares its row rather than being blown up. */
const NARROW_PX = 900;
const CHIP = "w-fit rounded-lg bg-black/[0.05] px-2.5 py-1 text-sm font-medium text-black!";
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--story-act-blue)]";

const ratio = ({ crop, width, height }: CaseStudyImage): number => (crop ? crop.width / crop.height : width / height);

const anchor = (label: string): string => label.toLowerCase().replace(/[^a-z0-9]+/g, "-");

const isNarrow = ({ crop, width }: CaseStudyImage): boolean => (crop ? crop.width : width) < NARROW_PX;

/** Every board takes a full row, except that two narrow ones in a row sit side by side. */
function toRows(images: readonly CaseStudyImage[]): CaseStudyImage[][] {
  return images.reduce<CaseStudyImage[][]>((done, image) => {
    const last = done[done.length - 1];
    const joins = last?.length === 1 && isNarrow(last[0]) && isNarrow(image);
    return joins ? [...done.slice(0, -1), [...last, image]] : [...done, [image]];
  }, []);
}

/** Boards butt against each other; paired ones share one height because width follows aspect ratio. */
function Boards({ images }: { images: readonly CaseStudyImage[] }) {
  return (
    <div className={`${COLUMN} flex flex-col`}>
      {toRows(images).map((row) => (
        <div key={row[0].alt} className="flex flex-col md:flex-row md:items-start">
          {row.map((image) => (
            <div key={image.alt} className="min-w-0 md:basis-0" style={{ flexGrow: ratio(image) * 100 }}>
              <Artwork image={image} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function Fact({ label, values }: { label: string; values: readonly string[] }) {
  return (
    <div className="flex flex-col gap-1 sm:last:items-end sm:last:text-right">
      <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-black/50 sm:text-base sm:font-medium sm:normal-case sm:tracking-normal sm:text-black">{label}</dt>
      {values.map((value) => (
        <dd key={value} className="text-sm text-black/80 sm:text-base sm:text-black/60">{value}</dd>
      ))}
    </div>
  );
}

/** Name tag, headline, the cover and the facts under it. */
function Opening({ study }: { study: CaseStudy }) {
  return (
    <header className="flex flex-col gap-6 md:gap-8">
      <div className={TEXT}>
        <p className={CHIP}>{study.name}</p>
        <h1 className={SECTION_TITLE}>{study.headline}</h1>
      </div>
      <div className={COLUMN}>
        <Artwork image={study.thumb} priority />
      </div>
      <div className={TEXT}>
        <dl className="grid w-full grid-cols-2 gap-x-6 gap-y-4 sm:flex sm:flex-row sm:justify-between">
          <Fact label="Service" values={study.services} />
          <Fact label="Tools used" values={study.tools} />
          <Fact label="Year" values={[study.year]} />
        </dl>
        <a href={study.behanceUrl} target="_blank" rel="noopener noreferrer" className={cn(LABEL, "inline-flex min-h-11 items-center gap-1.5 font-medium text-black hover:text-[var(--story-act-blue)]", FOCUS)}>
          View on Behance <ArrowUpRight aria-hidden className="h-4 w-4" />
        </a>
      </div>
    </header>
  );
}

function Overview({ study }: { study: CaseStudy }) {
  return (
    <section id="overview" aria-labelledby="overview-title" className={cn(TEXT, "scroll-mt-20 pt-10 md:scroll-mt-28 md:pt-24")}>
      <h2 id="overview-title" className={CHIP}>Overview</h2>
      <p className={cn(CASE_TITLE, MEASURE)}>{study.summary}</p>
      <AskAgentButton label="Ask my AI about this project" question={`What was the ${study.name} project?`} />
    </section>
  );
}

function Chapter({ chapter }: { chapter: CaseStudyChapter }) {
  return (
    <section id={anchor(chapter.label)} className="flex scroll-mt-20 flex-col gap-6 pt-10 md:scroll-mt-28 md:gap-10 md:pt-24">
      <div className={TEXT}>
        <p className={CHIP}>{chapter.label}</p>
        <h2 className={cn(CASE_TITLE, MEASURE)}>{chapter.title}</h2>
        {chapter.paragraphs.map((paragraph) => (
          <p key={paragraph} className={cn(BODY, MEASURE)}>{paragraph}</p>
        ))}
      </div>
      {chapter.images.length > 0 ? <Boards images={chapter.images} /> : null}
    </section>
  );
}

function Team({ names }: { names: readonly string[] }) {
  return (
    <section id="team" aria-labelledby="team-title" className={cn(TEXT, "scroll-mt-20 pt-10 md:scroll-mt-28 md:pt-24")}>
      <h2 id="team-title" className={CASE_TITLE}>The team</h2>
      <ul className={cn("grid w-full gap-x-8 gap-y-2 sm:grid-cols-2", MEASURE)}>
        {names.map((name) => (
          <li key={name} className={BODY}>{name}</li>
        ))}
      </ul>
    </section>
  );
}

interface Neighbour {
  eyebrow: string;
  name: string;
  href: string;
}

function NeighbourLink({ item, className }: { item: Neighbour; className?: string }) {
  return (
    <Link href={item.href} className={cn("group flex min-h-11 flex-col gap-1", className, FOCUS)}>
      <span className="text-sm text-black/60">{item.eyebrow}</span>
      <span className="text-base font-medium text-black group-hover:text-[var(--story-act-blue)]">{item.name}</span>
    </Link>
  );
}

/** The studies either side of this one; with only one other, the left slot leads back to all design work. */
function Neighbours({ others }: { others: readonly CaseStudy[] }) {
  const next = others[0];
  const previous = others.length > 1 ? others[others.length - 1] : undefined;
  const back: Neighbour = previous ? { eyebrow: "Previous case", name: previous.name, href: `/work/${previous.slug}` } : { eyebrow: "All work", name: "Design & Creative", href: "/#design" };
  return (
    <nav aria-label="More case studies" className={cn(COLUMN, "px-5 pt-12 md:px-4 md:pt-24")}>
      <div className="flex justify-between gap-6 border-t border-black/10 pt-8">
        <NeighbourLink item={back} />
        {next ? <NeighbourLink item={{ eyebrow: "Next case", name: next.name, href: `/work/${next.slug}` }} className="items-end text-right" /> : null}
      </div>
    </nav>
  );
}

function sectionsOf({ chapters, team }: CaseStudy): CaseSection[] {
  return [
    { id: "overview", label: "Overview" },
    ...chapters.map(({ label }) => ({ id: anchor(label), label })),
    ...(team.length > 0 ? [{ id: "team", label: "The team" }] : []),
  ];
}

/** Case study on white, read like a Behance project: stacked boards with the writing set as real text between them. */
export default function CaseStudyView({ study, others }: { study: CaseStudy; others: readonly CaseStudy[] }) {
  return (
    <article className="relative z-10 bg-white pb-28 md:pb-24">
      <CaseRail sections={sectionsOf(study)} />
      <div className="flex flex-col pt-24 md:pt-36 xl:pt-32">
        <Opening study={study} />
        <Overview study={study} />
        {study.chapters.map((chapter) => (
          <Chapter key={chapter.label} chapter={chapter} />
        ))}
        {study.team.length > 0 ? <Team names={study.team} /> : null}
        <Neighbours others={others} />
      </div>
    </article>
  );
}
