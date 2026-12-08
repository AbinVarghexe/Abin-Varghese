import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { CREDENTIALS, EDUCATION, EXPERIENCE, OPEN_SOURCE, PROFILE_FAQ, repositoryUrl } from "@/lib/profile";
import { BODY, CAPTION, ITEM_TITLE, LABEL, SECTION_TITLE, TITLE_ACCENT } from "@/lib/typography";
import { cn } from "@/lib/utils";

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="flex flex-col gap-4">
      <h3 className={ITEM_TITLE}>{title}</h3>
      {children}
    </section>
  );
}

function Row({ title, detail, meta }: { title: ReactNode; detail: string; meta: string }) {
  return (
    <li className="flex flex-col gap-1 border-b border-black/10 py-4 md:flex-row md:items-baseline md:gap-8">
      <span className={cn(CAPTION, "text-black/55 md:w-44 md:shrink-0")}>{meta}</span>
      <span className="flex flex-col gap-1">
        <span className="text-base font-semibold text-black">{title}</span>
        <span className={cn(LABEL, "text-pretty text-black/70")}>{detail}</span>
      </span>
    </li>
  );
}

/** The checkable record behind the scrapbook: plain server-rendered text for readers and answer engines. */
export default function ProfileRecord() {
  return (
    <section aria-labelledby="record-title" className="relative z-20 bg-white px-5 py-16 md:px-8 md:py-24">
      <div className="mx-auto flex max-w-[880px] flex-col gap-12">
        <div className="flex flex-col gap-3">
          <h2 id="record-title" className={SECTION_TITLE}>
            The <span className={TITLE_ACCENT}>record</span>
          </h2>
          <p className={BODY}>
            {EDUCATION.degree}, {EDUCATION.school} ({EDUCATION.period}).
          </p>
        </div>

        <Block title="Experience">
          <ol className="border-t border-black/10">
            {EXPERIENCE.map((role) => (
              <Row key={`${role.title}-${role.organization}`} meta={role.period} title={role.title} detail={role.organization} />
            ))}
          </ol>
        </Block>

        <Block title="Certifications">
          <ul className="border-t border-black/10">
            {CREDENTIALS.map((item) => (
              <Row key={item.name} meta={item.issued} title={item.name} detail={item.issuer} />
            ))}
          </ul>
        </Block>

        <Block title="Open source">
          <ul className="border-t border-black/10">
            {OPEN_SOURCE.map((project) => (
              <Row
                key={project.name}
                meta={project.stack}
                detail={project.summary}
                title={
                  <a href={repositoryUrl(project.name)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 hover:text-[var(--story-act-blue)]">
                    {project.name} <ArrowUpRight aria-hidden className="h-4 w-4" />
                  </a>
                }
              />
            ))}
          </ul>
        </Block>

        <Block title="Common questions">
          <dl className="border-t border-black/10">
            {PROFILE_FAQ.map((item) => (
              <div key={item.question} className="flex flex-col gap-2 border-b border-black/10 py-5">
                <dt className="text-base font-semibold text-black">{item.question}</dt>
                <dd className={cn(LABEL, "max-w-[46rem] text-pretty leading-relaxed text-black/80")}>{item.answer}</dd>
              </div>
            ))}
          </dl>
        </Block>
      </div>
    </section>
  );
}
