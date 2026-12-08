import type { Metadata } from "next";
import Link from "next/link";
import { CASE_STUDIES } from "@/lib/case-studies";
import { getAllProjects } from "@/lib/github-projects";
import { getServicesContent } from "@/lib/services-content";
import { getSiteCopyContent } from "@/lib/site-copy-content";
import { getHomeContent } from "@/lib/site-content";
import { TESTIMONIALS } from "@/lib/testimonials";
import { siteConfig } from "@/seo/config";
import "./agents.css";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Abin Varghese — text version for agents",
  description: siteConfig.description,
  alternates: {
    canonical: "/",
  },
};

const ASCII_WORDMARK = `    ___    ____  ____ _   __
   /   |  / __ )/  _/ | / /
  / /| | / __  |/ //  |/ / 
 / ___ |/ /_/ // // /|  /  
/_/  |_/_____/___/_/ |_/   `;

const EDUCATION_PATTERN = /\b(b\.?tech|m\.?tech|b\.?e|bachelor|master|degree|diploma|college|university|school)\b/i;

function pad(text: string, width: number): string {
  return text.length >= width ? text.slice(0, width - 1) + " " : text + " ".repeat(width - text.length);
}

export default async function AgentsPage() {
  const [copy, homeData, services, projects] = await Promise.all([
    getSiteCopyContent(),
    getHomeContent(),
    getServicesContent().catch(() => []),
    getAllProjects().catch(() => []),
  ]);

  const email = copy.footerEmail || "hello@abinvarghese.app";
  const topProjects = projects.slice(0, 12);

  const experience = copy.aboutTimelineEntries.filter(
    (entry) => (entry.category ?? (EDUCATION_PATTERN.test(`${entry.role} ${entry.organization}`) ? "education" : "experience")) === "experience"
  );
  const education = copy.aboutTimelineEntries.filter(
    (entry) => (entry.category ?? (EDUCATION_PATTERN.test(`${entry.role} ${entry.organization}`) ? "education" : "experience")) === "education"
  );

  const totalEndpoints = 5 + CASE_STUDIES.length + topProjects.length + services.length;

  return (
    <div className="agents-shell">
      <header className="agents-header">
        <span className="agents-prompt">
          <em>abin@varghese</em>:<i>/agents/</i>
          <i className="agents-dot">•</i>
        </span>
        <nav className="agents-nav" aria-label="Agent navigation">
          <Link className="on" href="/agents">
            home
          </Link>
          <Link href="/">visual</Link>
          <Link href="/about">about</Link>
          <Link href="/projects">projects</Link>
          <Link href="/services">services</Link>
          <Link href="/contact">contact</Link>
        </nav>
      </header>

      <p className="agents-bar">
        [ <Link href="/">visual page</Link> ] [ <a href="/llms.txt">llms.txt</a> ] [{" "}
        <a href="/llms-full.txt">llms-full.txt</a> ] [ <a href={`mailto:${email}`}>email</a> ]
      </p>

      <main className="agents-main">
        <pre className="agents-ascii" aria-label="ABIN">
          <code>{ASCII_WORDMARK}</code>
        </pre>

        <h1>
          Abin Varghese
          <span className="agents-cursor" aria-hidden />
        </h1>
        <p className="agents-lead">{copy.seoJobTitle}. {copy.seoDescription}</p>
        <p>
          I design brand systems, craft responsive interfaces, and engineer full-stack web products with Next.js,
          React, TypeScript, and AI tooling.
        </p>

        <h2>Catalog</h2>
        <pre className="agents-pre">
          <code>
            <i>/agents</i>
            {"\n"}
            |-- <em>work/</em>
            {"\n"}
            {CASE_STUDIES.map((study, idx) => {
              const branch = idx === CASE_STUDIES.length - 1 ? "`--" : "|--";
              return `|   ${branch} ${pad(study.slug, 20)} <u>case-study</u>\n`;
            }).join("")}
            |-- <em>projects/</em>
            {"\n"}
            {topProjects.slice(0, 6).map((project, idx, arr) => {
              const branch = idx === arr.length - 1 ? "`--" : "|--";
              return `|   ${branch} ${pad(project.slug, 20)} <u>${project.category || "web"}</u>\n`;
            }).join("")}
            |-- <em>services/</em>
            {"\n"}
            |   `-- {services.length} offerings
            {"\n"}
            |-- about
            {"\n"}
            |-- llms.txt
            {"\n"}
            `-- llms-full.txt
          </code>
        </pre>

        <h2>Contacts</h2>
        <pre className="agents-pre">
          <code>
            <em>ATZ</em>
            {"\n"}
            <em>ok</em>
            {"\n"}
            <em>ATDT</em> email
            {"\n"}
            <em>CONNECT</em> <u>14400</u>
            {"\n  "}
            <a href={`mailto:${email}`}>{email}</a>
            {"          "}
            <em>ok</em>
            {"\n"}
            <em>ATDT</em> github
            {"\n"}
            <em>CONNECT</em> <u>9600</u>
            {"\n  "}
            <a href={homeData.socialLinks.github} target="_blank" rel="noopener noreferrer">
              {homeData.socialLinks.github}
            </a>
            {"  "}
            <em>ok</em>
            {"\n"}
            <em>ATDT</em> linkedin
            {"\n"}
            <em>CONNECT</em> <u>7200</u>
            {"\n  "}
            <a href={homeData.socialLinks.linkedin} target="_blank" rel="noopener noreferrer">
              {homeData.socialLinks.linkedin}
            </a>
            {"  "}
            <em>ok</em>
            {"\n"}
            <em>ATDT</em> behance
            {"\n"}
            <em>CONNECT</em> <u>9600</u>
            {"\n  "}
            <a href={homeData.socialLinks.behance} target="_blank" rel="noopener noreferrer">
              {homeData.socialLinks.behance}
            </a>
            {"  "}
            <em>ok</em>
            {"\n"}
            {copy.aboutResumeUrl ? (
              <>
                <em>ATDT</em> resume
                {"\n"}
                <em>CONNECT</em> <u>4800</u>
                {"\n  "}
                <a href={copy.aboutResumeUrl} target="_blank" rel="noopener noreferrer">
                  {copy.developerResumeLabel || "Developer Resume"}
                </a>
                {"  "}
                <em>ok</em>
                {"\n"}
              </>
            ) : null}
            <em>ok</em>
          </code>
        </pre>

        <h2>Case Studies</h2>
        <pre className="agents-pre">
          <code>
            <i>{"  PID  SLUG                  NAME"}</i>
            {"\n"}
            {CASE_STUDIES.map((study, index) => (
              <span key={study.slug}>
                {"  "}
                <u>{101 + index}</u>
                {"  "}
                <em>{pad(study.slug, 20)}</em>
                {"  "}
                {study.name}
                {"\n"}
              </span>
            ))}
          </code>
        </pre>
        <ul className="agents-list">
          {CASE_STUDIES.map((study) => (
            <li key={study.slug}>
              <Link href={`/work/${study.slug}`}>{study.name}</Link>{" "}
              <span className="agents-meta">(/work/{study.slug})</span>: {study.summary}
            </li>
          ))}
        </ul>

        {topProjects.length > 0 ? (
          <>
            <h2>Shipped Projects</h2>
            <ul className="agents-list">
              {topProjects.map((project) => (
                <li key={project.id}>
                  <Link href={`/projects/${encodeURIComponent(project.slug)}`}>{project.title}</Link>{" "}
                  <span className="agents-meta">[{project.category || "project"}]</span>: {project.description}
                </li>
              ))}
            </ul>
          </>
        ) : null}

        <h2>Experience</h2>
        <ul className="agents-list">
          {experience.map((entry) => (
            <li key={`${entry.organization}-${entry.role}`}>
              <strong>{entry.role}</strong> — {entry.organization}{" "}
              <span className="agents-meta">({entry.duration})</span>
              <br />
              {entry.copy}
            </li>
          ))}
        </ul>

        <h2>Education</h2>
        <ul className="agents-list">
          {education.map((entry) => (
            <li key={`${entry.organization}-${entry.role}`}>
              <strong>{entry.role}</strong> — {entry.organization}{" "}
              <span className="agents-meta">({entry.duration})</span>
              <br />
              {entry.copy}
            </li>
          ))}
        </ul>

        {services.length > 0 ? (
          <>
            <h2>Services</h2>
            <ul className="agents-list">
              {services.map((service) => (
                <li key={service.id}>
                  <Link href={`/services/${service.id}`}>{service.title}</Link>: {service.description}
                </li>
              ))}
            </ul>
          </>
        ) : null}

        {TESTIMONIALS.length > 0 ? (
          <>
            <h2>Testimonials</h2>
            {TESTIMONIALS.map((item) => (
              <blockquote key={item.id} className="agents-quote">
                &gt; {item.quote}
                <footer>
                  — {item.name}, {item.role}
                </footer>
              </blockquote>
            ))}
          </>
        ) : null}

        <h2>Agents</h2>
        <ul className="agents-list">
          <li>
            <a href="/llms.txt">/llms.txt</a> — index of the site in llmstxt.org format
          </li>
          <li>
            <a href="/llms-full.txt">/llms-full.txt</a> — full plain-text Markdown summary of the portfolio
          </li>
          <li>
            <Link href="/agents">/agents</Link> — this terminal text edition for agents and humans
          </li>
        </ul>
      </main>

      <footer className="agents-footer">
        <span>
          <em>READY</em> *
        </span>
        <span>{totalEndpoints} indexed items</span>
        <span>
          © Abin Varghese · <Link href="/agents">abinvarghese.app/agents</Link>
        </span>
      </footer>
    </div>
  );
}
