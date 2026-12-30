import type { Block, Project } from "@/data/types";
import { CoverVideo } from "@/components/media/CoverVideo";
import { statusLabel } from "@/data/projects";

// A project's write-up, shared by /projects/[slug] and the 3D workspace panel.

export function ProjectBadges({ project }: { project: Project }) {
  return (
    <div className="flex flex-wrap gap-2">
      <span className="chip chip--status">{statusLabel[project.status]}</span>
      <span className="chip">{project.category}</span>
    </div>
  );
}

/** The project's recording, or its screenshot when there is none. */
export function ProjectMedia({ project }: { project: Project }) {
  const { video, screenshot } = project;
  if (video) {
    return (
      <figure className="media">
        <CoverVideo src={video.src} poster={video.poster} title={video.title} />
        <figcaption className="media__caption">{video.caption}</figcaption>
      </figure>
    );
  }
  if (!screenshot) return null;
  return (
    <figure className="media">
      {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized static file */}
      <img className="media__frame" src={screenshot.src} alt={screenshot.alt} width={screenshot.width} height={screenshot.height} loading="lazy" decoding="async" />
      <figcaption className="media__caption">{screenshot.caption}</figcaption>
    </figure>
  );
}

export function ProjectLinks({ project }: { project: Project }) {
  return project.links.map((l) => (
    <a key={l.url} className="btn btn--primary" href={l.url} target="_blank" rel="noreferrer">
      {l.label === "GitHub" ? "Code on GitHub" : l.label} <span aria-hidden>↗</span>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  ));
}

function BlockView({ block }: { block: Block }) {
  switch (block.kind) {
    case "text":
      return <p className="study__text">{block.text}</p>;
    case "list":
      return (
        <dl className="study__list">
          {block.items.map((i) => (
            <div key={i.term}>
              <dt>{i.term}</dt>
              <dd>{i.detail}</dd>
            </div>
          ))}
        </dl>
      );
    case "steps":
      return (
        <ol className="study__steps">
          {block.items.map((i) => (
            <li key={i.term}>
              <strong>{i.term}</strong>
              <span>{i.detail}</span>
            </li>
          ))}
        </ol>
      );
    case "table":
      return (
        <figure className="study__table">
          <table>
            <thead>
              <tr>
                {block.head.map((h) => (
                  <th key={h} scope="col">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map(([first, ...rest]) => (
                <tr key={first}>
                  <th scope="row">{first}</th>
                  {rest.map((cell, i) => (
                    <td key={i}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <figcaption>{block.caption}</figcaption>
        </figure>
      );
  }
}

/** `heading` is the level that fits the surrounding page. */
export function CaseStudy({ project, heading: H }: { project: Project; heading: "h2" | "h3" }) {
  return (
    <div className="study">
      {project.sections.map((s) => (
        <section key={s.title}>
          <H className="study__h">{s.title}</H>
          {s.blocks.map((b, i) => (
            <BlockView key={i} block={b} />
          ))}
        </section>
      ))}
      <section>
        <H className="study__h">Current limits</H>
        <ul className="study__limits">
          {project.limits.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </section>
      <section>
        <H className="study__h">Built with</H>
        <p className="study__text">{project.stack.join(", ")}</p>
      </section>
    </div>
  );
}
