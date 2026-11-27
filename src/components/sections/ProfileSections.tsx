import Link from "next/link";
import { education, experience, profile, skills, workbench } from "@/data/profile";
import { getProject } from "@/data/projects";
import { Heading, Placeholder } from "./ProjectSections";

// Pure profile sections shared by Quick View and the static /about page.

export function SectionTitle({ id, eyebrow, title }: { id?: string; eyebrow: string; title: string }) {
  return (
    <header className="mb-5">
      <p className="eyebrow">{eyebrow}</p>
      <h2 id={id} className="mt-1 text-xl font-semibold tracking-tight text-white">{title}</h2>
    </header>
  );
}

export function AboutSection() {
  return (
    <div>
      {profile.aboutDraft && <span className="chip chip--warn mb-3">Draft copy · please review</span>}
      <div className="space-y-3 text-[15px] leading-relaxed text-slate-300">
        {profile.about.map((p) => (
          <p key={p.slice(0, 24)}>{p}</p>
        ))}
      </div>
      <p className="mt-4 text-sm text-slate-500">{profile.location}</p>
    </div>
  );
}

export function SkillsSection() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {skills.map((s) => (
        <section key={s.group} className="rounded-xl border border-white/5 bg-white/[0.015] p-4">
          <h3 className="text-sm font-medium text-white">{s.group}</h3>
          {s.blurb && <p className="mt-0.5 text-xs text-slate-500">{s.blurb}</p>}
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {s.items.map((i) => (
              <li key={i} className="chip">{i}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function ExperienceSection() {
  return (
    <div className="space-y-8">
      <section>
        <Heading>Experience</Heading>
        <ol className="timeline">
          {experience.map((e) => (
            <li key={e.role + e.org} className="timeline__item">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <p className="font-medium text-white">
                  {e.role} <span className="text-slate-400">· {e.org}</span>
                </p>
                <p className="font-mono text-xs text-slate-500">{e.period}</p>
              </div>
              {e.location && <p className="text-xs text-slate-500">{e.location}</p>}
              <ul className="mt-2 list-disc space-y-1 pl-4 text-sm leading-relaxed text-slate-400 marker:text-slate-600">
                {e.points.map((p) => (
                  <li key={p.slice(0, 30)}>{p}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>
      <section>
        <Heading>Education</Heading>
        <ol className="timeline">
          {education.map((e) => (
            <li key={e.degree} className="timeline__item">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <p className="font-medium text-white">
                  {e.degree} <span className="text-slate-400">· {e.school}</span>
                </p>
                <p className="font-mono text-xs text-slate-500">{e.period}</p>
              </div>
              {e.details?.map((d) => (
                <p key={d} className="mt-1 text-sm text-slate-400">{d}</p>
              ))}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

export function ResearchSection({ onOpenProject }: { onOpenProject?: (id: string) => void }) {
  const thesis = getProject("water-leak")!;
  const methodology = thesis.architecture.layers;
  return (
    <div className="space-y-6">
      <div>
        <p className="font-medium text-white">AI-Enabled Leak Detection in Simulated Urban Water Distribution Networks and Prospects for Residential-Level Usage</p>
        <p className="mt-1 text-sm text-slate-400">M.S. thesis · California State University, Los Angeles · Advisor: Dr. Navid Amini</p>
        <p className="mt-3 text-sm leading-relaxed text-slate-300">{thesis.problem}</p>
      </div>
      <section>
        <Heading>Methodology</Heading>
        <ol className="space-y-2">
          {methodology.map((m, i) => (
            <li key={m.name} className="flex gap-3 text-sm">
              <span className="font-mono text-xs text-cyan-300">{i + 1}.</span>
              <span>
                <span className="text-white">{m.name}</span> <span className="text-slate-400">· {m.detail}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>
      <section>
        <Heading>Technologies</Heading>
        <ul className="flex flex-wrap gap-1.5">
          {thesis.stack.flatMap((g) => g.items).map((t) => (
            <li key={t} className="chip">{t}</li>
          ))}
        </ul>
      </section>
      {thesis.results.length > 0 && (
      <section>
        <Heading>Documented results</Heading>
        <ul className="space-y-2">
          {thesis.results.map((r) => (
            <li key={r.label} className="text-sm">
              <span className="text-slate-300">{r.label}: </span>
              <span className="font-mono text-cyan-300">{r.value}</span>
              {r.source && <span className="block text-xs text-slate-500">Source: {r.source}</span>}
            </li>
          ))}
        </ul>
      </section>
      )}
      <div className="flex flex-wrap gap-2">
        {onOpenProject ? (
          <button type="button" className="btn btn--small" onClick={() => onOpenProject(thesis.id)}>
            Explore the lab in 3D
          </button>
        ) : (
          <Link className="btn btn--small" href={`/world?project=${thesis.id}`}>Explore the lab in 3D</Link>
        )}
        <Link className="btn btn--small" href={`/projects/${thesis.id}`}>Full project page</Link>
        <Placeholder>Thesis PDF not yet available</Placeholder>
      </div>
    </div>
  );
}

export function WorkbenchSection() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {workbench.map((w) => (
        <article key={w.title} className="flex flex-col rounded-xl border border-white/5 bg-white/[0.015] p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-medium text-white">{w.title}</h3>
            {w.note && <span className={`chip ${w.note.startsWith("Placeholder") ? "chip--warn" : ""}`}>{w.note.startsWith("Placeholder") ? "Placeholder" : w.note}</span>}
          </div>
          {w.image && (
            <figure className="media mt-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-sized JPEG */}
              <img className="media__frame" src={w.image.src} alt={w.image.alt} width={w.image.width} height={w.image.height} loading="lazy" decoding="async" />
              <figcaption className="media__caption">{w.image.caption}</figcaption>
            </figure>
          )}
          <p className="mt-1.5 text-[13px] leading-relaxed text-slate-400">{w.summary}</p>
          {w.note?.startsWith("Placeholder") && <p className="mt-1 text-xs text-slate-500">{w.note}</p>}
          {w.stack.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-1">
              {w.stack.map((s) => (
                <li key={s} className="chip !text-[11px]">{s}</li>
              ))}
            </ul>
          )}
          <div className="mt-auto pt-3">
            {w.links.map((l) => (
              <a key={l.url} className="link text-sm" href={l.url} target="_blank" rel="noreferrer">
                {l.label} ↗
              </a>
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}

export function ResumeSection() {
  return profile.resumeUrl ? (
    <div className="flex flex-wrap gap-2">
      <a className="btn btn--primary" href={profile.resumeUrl} download>
        Download resume (PDF)
      </a>
      <a className="btn" href={profile.resumeUrl} target="_blank" rel="noreferrer">
        View in browser
      </a>
    </div>
  ) : (
    <div className="space-y-2">
      <button type="button" className="btn" disabled aria-disabled="true">
        Download resume (PDF)
      </button>
      <Placeholder>Resume file not added yet</Placeholder>
    </div>
  );
}

export function ContactSection() {
  const { contact } = profile;
  const rows = [
    { label: "Email", value: contact.email, href: `mailto:${contact.email}` },
    { label: "GitHub", value: contact.github.replace("https://", ""), href: contact.github },
    { label: "LinkedIn", value: "linkedin.com/in/mansi-aher", href: contact.linkedin },
  ];
  return (
    <div>
      <p className="mb-4 text-sm text-slate-400">The best way to reach me is email.</p>
      <ul className="space-y-2">
        {rows.map((r) => (
          <li key={r.label}>
            <a className="contact-row" href={r.href} target={r.href.startsWith("mailto") ? undefined : "_blank"} rel="noreferrer">
              <span className="w-20 text-xs text-slate-500">{r.label}</span>
              <span className="text-sm text-slate-200">{r.value}</span>
              <span className="ml-auto text-slate-600" aria-hidden>↗</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
