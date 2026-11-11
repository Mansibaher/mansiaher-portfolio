import type { CSSProperties } from "react";
import Link from "next/link";
import { statusLabel } from "@/data/projects";
import { TOUR_ZONES, zoneDomId, type TourZone } from "@/data/tour";
import { accentColor } from "@/lib/theme";
import { ZoneArt } from "./ZoneArt";

// The whole story as plain, semantic, server-rendered HTML. It reads top to
// bottom with no JavaScript. The 3D flight is an enhancement layered behind it.

const OPENING_WORDS = ["Enter", "Mansi's", "Project", "World"];

export function TourStory() {
  return (
    <main id="tour-main">
      <section id="tour-gate" className="tour-gate" data-stop aria-labelledby="tour-heading">
        <p className="tour-boot" data-intro>
          <span aria-hidden>~/localhost $ </span>./tour --start
        </p>
        <h1 id="tour-heading" className="tour-gate__title">
          {OPENING_WORDS.map((word) => (
            <span key={word} className="tour-gate__word" data-intro>
              {word}{" "}
            </span>
          ))}
        </h1>
        <p className="tour-gate__lede" data-intro>
          Four miniature labs, one continuous flight. Scroll to travel through the systems Mansi Aher has built, from a code-search backend to thesis
          research.
        </p>
        <div className="tour-gate__actions" data-intro>
          <a className="tour-cta tour-cta--primary" href={`#${zoneDomId(TOUR_ZONES[0])}`} data-fly>
            Start the flight <span aria-hidden>↓</span>
          </a>
          <Link className="tour-cta" href="/">
            Return to the 3D portfolio world
          </Link>
        </div>
        <p className="tour-gate__hint" data-intro aria-hidden>
          Scroll to enter
        </p>
      </section>

      {TOUR_ZONES.map((zone, i) => (
        <Zone key={zone.project.id} zone={zone} index={i} />
      ))}

      <section id="tour-finale" className="tour-finale" data-stop aria-labelledby="tour-finale-heading">
        <div className="tour-finale__panel tour-reveal">
          <p className="tour-kicker">End of the line</p>
          <h2 id="tour-finale-heading" className="tour-finale__title">
            That&apos;s the whole world.
          </h2>
          <p className="tour-finale__lede">Pick a case study for the full architecture, decisions and results, or go back and walk around the 3D workspaces.</p>
          <ul className="tour-finale__list">
            {TOUR_ZONES.map((zone, i) => (
              <li key={zone.project.id} style={{ "--zone": accentColor[zone.project.accent] } as CSSProperties}>
                <Link href={`/projects/${zone.project.id}`} className="tour-finale__link">
                  <span className="tour-finale__num" aria-hidden>
                    0{i + 1}
                  </span>
                  <span>
                    <span className="tour-finale__name">{zone.name}</span>
                    <span className="tour-finale__tag">{zone.project.tagline}</span>
                  </span>
                  <span aria-hidden className="tour-finale__arrow">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="tour-finale__actions">
            <Link className="tour-cta tour-cta--primary" href="/">
              Return to the 3D portfolio world
            </Link>
            <Link className="tour-cta" href="/about">
              About Mansi
            </Link>
            <a className="tour-cta" href="#tour-gate" data-fly>
              Fly it again <span aria-hidden>↑</span>
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}

function Zone({ zone, index }: { zone: TourZone; index: number }) {
  const { project, beats } = zone;
  const next = TOUR_ZONES[index + 1];
  const github = project.links.find((l) => l.label === "GitHub");
  const headingId = `${zoneDomId(zone)}-heading`;

  return (
    <section
      id={zoneDomId(zone)}
      className="tour-zone"
      aria-labelledby={headingId}
      style={{ "--zone": accentColor[project.accent] } as CSSProperties}
    >
      <header className="tour-zone__title" data-stop>
        <span className="tour-zone__num" data-depth="0.22" aria-hidden>
          0{index + 1}
        </span>
        <div className="tour-reveal">
          <p className="tour-kicker">
            Zone {index + 1} of {TOUR_ZONES.length} · {zone.place}
          </p>
          <h2 id={headingId} tabIndex={-1} className="tour-zone__name">
            {zone.name}
          </h2>
          <p className="tour-zone__tagline">{project.tagline}</p>
          <p className="tour-zone__meta">
            <span className="tour-tag">{statusLabel[project.status]}</span>
            <span className="tour-tag tour-tag--plain">{project.category}</span>
          </p>
        </div>
      </header>

      {/* Stands in for the 3D scene in calm mode and without JavaScript. */}
      <figure className="tour-fig">
        <ZoneArt scenario={project.id} />
        <ol className="tour-fig__steps" aria-label={`How ${zone.name} works`}>
          {zone.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </figure>

      {beats.map((beat, b) => (
        <article key={beat.kicker} className="tour-beat" data-stop data-side={b % 2 === 0 ? "left" : "right"}>
          <div className="tour-panel tour-reveal">
            <p className="tour-kicker">
              <span className="tour-kicker__step">
                {b + 1}/{beats.length}
              </span>{" "}
              {beat.kicker}
            </p>
            <h3 className="tour-beat__title">{beat.title}</h3>
            <p className="tour-beat__body">{beat.body}</p>
          </div>
        </article>
      ))}

      <div className="tour-debrief" data-stop>
        <div className="tour-panel tour-panel--wide tour-reveal">
          <p className="tour-kicker">Zone debrief</p>
          <h3 className="tour-beat__title">{zone.name}: the record</h3>

          {project.disclaimer && <p className="tour-warning">{project.disclaimer}</p>}

          <dl className="tour-record">
            <div>
              <dt>Status</dt>
              <dd>
                {statusLabel[project.status]}
                {project.statusNote && <span className="tour-record__note"> {project.statusNote}</span>}
              </dd>
            </div>
            {project.role && (
              <div>
                <dt>Role</dt>
                <dd>{project.role}</dd>
              </div>
            )}
            <div>
              <dt>Built with</dt>
              <dd>{project.stack.flatMap((g) => g.items).join(" · ")}</dd>
            </div>
          </dl>

          <h4 className="tour-record__heading">Results</h4>
          {project.results.length > 0 && (
            <ul className="tour-results">
              {project.results.map((r) => (
                <li key={r.label}>
                  {r.value && <strong>{r.value}</strong>}
                  <span>{r.label}</span>
                  {r.source && <small>Source: {r.source}</small>}
                </li>
              ))}
            </ul>
          )}
          {project.resultsNote && <p className="tour-record__note tour-record__note--block">{project.resultsNote}</p>}

          <p className="tour-scene-note">About this scene: {zone.sceneNote}</p>

          <div className="tour-debrief__actions">
            <Link className="tour-cta tour-cta--primary" href={`/projects/${project.id}`}>
              Explore full project case study <span aria-hidden>→</span>
            </Link>
            {github && (
              <a className="tour-cta" href={github.url} target="_blank" rel="noreferrer">
                GitHub <span aria-hidden>↗</span>
              </a>
            )}
            <a className="tour-cta" href={next ? `#${zoneDomId(next)}` : "#tour-finale"} data-fly>
              {next ? `Next zone: ${next.project.shortTitle ?? next.name}` : "Finish the tour"} <span aria-hidden>↓</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
