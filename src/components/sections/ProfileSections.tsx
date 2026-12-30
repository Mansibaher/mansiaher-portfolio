import { education, experience, profile, skills } from "@/data/profile";

// Profile sections for the workspace's Quick View.

function Heading({ children }: { children: React.ReactNode }) {
  return <h3 className="eyebrow mb-2.5">{children}</h3>;
}

export function SectionTitle({ id, title }: { id?: string; title: string }) {
  return (
    <h2 id={id} className="mb-5 text-xl font-semibold tracking-tight text-white">{title}</h2>
  );
}

export function AboutSection() {
  return (
    <div>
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

export function ResumeSection() {
  return (
    <a className="btn btn--primary" href={profile.resumeUrl} download>
      Download résumé (PDF)
    </a>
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
              <span className="w-20 shrink-0 text-xs text-slate-500 max-[359px]:w-14">{r.label}</span>
              <span className="min-w-0 text-sm text-slate-200 wrap-anywhere">{r.value}</span>
              <span className="ml-auto text-slate-500" aria-hidden>↗</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
