import type { Project } from "@/data/types";
import { statusLabel } from "@/data/projects";

// Pure presentational pieces (no hooks) shared by the 3D project panel,
// Quick View and the static /projects/[slug] pages.

export function Placeholder({ children }: { children: React.ReactNode }) {
  return <p className="placeholder">{children}</p>;
}

export function Heading({ children }: { children: React.ReactNode }) {
  return <h3 className="eyebrow mb-2.5">{children}</h3>;
}

export function ProjectBadges({ project }: { project: Project }) {
  return (
    <div className="flex flex-wrap gap-2">
      <span className="chip chip--status">{statusLabel[project.status]}</span>
      <span className="chip">{project.category}</span>
    </div>
  );
}

export function ProjectVideo({ project }: { project: Project }) {
  const v = project.video;
  if (!v) return null;
  return (
    <figure className="media">
      <video
        className="media__frame"
        src={v.src}
        poster={v.poster}
        controls
        muted
        playsInline
        preload="none"
        width={1280}
        height={720}
        aria-label={v.title}
      />
      <figcaption className="media__caption">{v.caption}</figcaption>
    </figure>
  );
}

export function ProjectScreenshot({ project }: { project: Project }) {
  const s = project.screenshot;
  if (!s || project.video) return null;
  return (
    <figure className="media">
      {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized static file */}
      <img className="media__frame" src={s.src} alt={s.alt} width={s.width} height={s.height} loading="lazy" decoding="async" />
      <figcaption className="media__caption">{s.caption}</figcaption>
    </figure>
  );
}

/** Code and demo links as buttons, for the top of a project page. */
export function ProjectLinkButtons({ project }: { project: Project }) {
  return (
    <>
      {project.links.map((l, i) => (
        <a key={l.url} className={`btn ${i === 0 ? "btn--primary" : "btn--small"}`} href={l.url} target="_blank" rel="noreferrer">
          {l.label === "GitHub" ? "Code on GitHub" : l.label} <span aria-hidden>↗</span>
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      ))}
    </>
  );
}

export function ProjectOverview({ project }: { project: Project }) {
  return (
    <div className="space-y-6">
      <ProjectVideo project={project} />
      <ProjectScreenshot project={project} />
      <section>
        <p className="text-[15px] leading-relaxed text-slate-200">{project.tagline}</p>
        <p className="mt-3 text-sm leading-relaxed text-slate-400">{project.overview}</p>
        {project.statusNote && <p className="mt-3 text-xs leading-relaxed text-slate-500">{project.statusNote}</p>}
      </section>
      {project.problem && (
        <section>
          <Heading>Problem</Heading>
          <p className="text-sm leading-relaxed text-slate-300">{project.problem}</p>
        </section>
      )}
      {project.role && (
        <section>
          <Heading>Role</Heading>
          <p className="text-sm text-slate-300">{project.role}</p>
        </section>
      )}
      <section>
        <Heading>Stack</Heading>
        {project.stack.length ? (
          <dl className="space-y-2.5">
            {project.stack.map((g) => (
              <div key={g.group} className="grid grid-cols-[92px_1fr] gap-3">
                <dt className="pt-0.5 text-xs text-slate-500">{g.group}</dt>
                <dd className="flex flex-wrap gap-1.5">
                  {g.items.map((t) => (
                    <span key={t} className="chip max-w-full !whitespace-normal">{t}</span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <Placeholder>To be added</Placeholder>
        )}
      </section>
      {project.disclaimer && <p className="notice">{project.disclaimer}</p>}
    </div>
  );
}

export function ProjectArchitecture({ project }: { project: Project }) {
  const { summary, layers } = project.architecture;
  return (
    <div className="space-y-4">
      {summary && <p className="text-sm leading-relaxed text-slate-300">{summary}</p>}
      {layers.length ? (
        <ol className="arch">
          {layers.map((l, i) => (
            <li key={l.name} className="arch__layer">
              <span className="arch__index" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
              <div>
                <p className="text-sm font-medium text-white">{l.name}</p>
                <p className="mt-0.5 text-[13px] leading-relaxed text-slate-400">{l.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <Placeholder>Architecture details to be added</Placeholder>
      )}
    </div>
  );
}

export function ProjectEngineering({ project }: { project: Project }) {
  return (
    <div className="space-y-6">
      <section>
        <Heading>Engineering decisions</Heading>
        {project.decisions.length ? (
          <ul className="space-y-3">
            {project.decisions.map((d) => (
              <li key={d.title}>
                <p className="text-sm font-medium text-white">{d.title}</p>
                <p className="mt-0.5 text-[13px] leading-relaxed text-slate-400">{d.why}</p>
              </li>
            ))}
          </ul>
        ) : (
          <Placeholder>To be added</Placeholder>
        )}
      </section>
      {project.challenges.length > 0 && (
      <section>
        <Heading>Challenges &amp; solutions</Heading>
        {project.challenges.length ? (
          <ul className="space-y-3">
            {project.challenges.map((c) => (
              <li key={c.challenge} className="rounded-lg border border-white/5 p-3">
                <p className="text-sm font-medium text-white">{c.challenge}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-slate-400">{c.solution}</p>
              </li>
            ))}
          </ul>
        ) : (
          <Placeholder>To be added</Placeholder>
        )}
      </section>
      )}
    </div>
  );
}

const stateLabel = { done: "Done", "in-progress": "In progress", planned: "Planned" } as const;

export function ProjectResults({ project }: { project: Project }) {
  return (
    <div className="space-y-6">
      <section>
        <Heading>Results &amp; outcomes</Heading>
        {project.resultsNote && <p className="mb-3 text-xs leading-relaxed text-slate-500">{project.resultsNote}</p>}
        {project.results.length ? (
          <ul className="grid gap-2.5">
            {project.results.map((r) => (
              <li key={r.label} className="rounded-lg border border-white/5 bg-white/[0.015] p-3">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-[13px] text-slate-300">{r.label}</p>
                  {r.value && <p className="shrink-0 font-mono text-sm text-cyan-300">{r.value}</p>}
                </div>
                {r.source && <p className="mt-1 text-[11px] leading-snug text-slate-500">Source: {r.source}</p>}
              </li>
            ))}
          </ul>
        ) : (
          <Placeholder>Verified results to be added</Placeholder>
        )}
      </section>
      {project.roadmap.length > 0 && (
        <section>
          <Heading>Roadmap</Heading>
          <ol className="space-y-1.5">
            {project.roadmap.map((m) => (
              <li key={m.label} className="flex items-start gap-3 text-[13px]">
                <span className={`milestone milestone--${m.state}`} aria-label={stateLabel[m.state]} />
                <span className="text-slate-300">
                  {m.label}
                  {m.detail && <span className="text-slate-500"> · {m.detail}</span>}
                </span>
                <span className="ml-auto shrink-0 font-mono text-[10px] uppercase tracking-wider text-slate-500">{stateLabel[m.state]}</span>
              </li>
            ))}
          </ol>
        </section>
      )}
      <ProjectLinks project={project} />
    </div>
  );
}

export function ProjectLinks({ project }: { project: Project }) {
  return (
    <section>
      <Heading>Links</Heading>
      {project.links.length ? (
        <ul className="flex flex-wrap gap-2">
          {project.links.map((l) => (
            <li key={l.url}>
              <a className="btn btn--small" href={l.url} target="_blank" rel="noreferrer">
                {l.label} <span aria-hidden>↗</span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <Placeholder>Links to be added</Placeholder>
      )}
    </section>
  );
}
