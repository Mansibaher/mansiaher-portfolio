import Link from "next/link";
import type { FeaturedProject, MoreProject, ShowcaseImage, ShowcaseLink } from "@/data/showcase";

// Server-rendered building blocks for the scrolling homepage. No client
// JavaScript: every detail is visible without interaction, and the optional
// demo videos use native <details> + <video> so nothing loads until asked for.

export function Shot({ image, eager = false, className = "" }: { image: ShowcaseImage; eager?: boolean; className?: string }) {
  return (
    <figure className={`h-shot ${image.fit === "contain" ? "h-shot--contain" : ""} ${className}`}>
      <picture>
        {image.mobile && (
          <>
            <source media="(max-width: 599px)" srcSet={`${image.mobile.base}.webp`} type="image/webp" width={image.mobile.width} height={image.mobile.height} />
            <source media="(max-width: 599px)" srcSet={`${image.mobile.base}.jpg`} type="image/jpeg" width={image.mobile.width} height={image.mobile.height} />
          </>
        )}
        <source srcSet={`${image.base}.webp`} type="image/webp" />
        {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized static files, no optimizer needed */}
        <img
          src={`${image.base}.jpg`}
          alt={image.alt}
          width={image.width}
          height={image.height}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : "auto"}
          decoding="async"
        />
      </picture>
      <figcaption>
        {image.caption}
        {image.mobile && <span className="h-shot__crop"> Cropped to fit small screens.</span>}
      </figcaption>
    </figure>
  );
}

function ExternalMark() {
  return <span aria-hidden className="h-ext">↗</span>;
}

export function LinkRow({ links, title }: { links: ShowcaseLink[]; title: string }) {
  return (
    <ul className="h-links" aria-label={`${title} links`}>
      {links.map((l) => {
        const external = /^https?:/.test(l.href);
        const cls = `h-btn ${l.kind === "case" ? "h-btn--solid" : ""}`;
        return (
          <li key={l.href}>
            {external ? (
              <a className={cls} href={l.href} target="_blank" rel="noreferrer">
                {l.label} <ExternalMark />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : (
              <Link className={cls} href={l.href}>
                {l.label} <span aria-hidden>→</span>
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function Tech({ items }: { items: string[] }) {
  return (
    <ul className="h-tech" aria-label="Technologies">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

export function FeaturedCard({ p, index }: { p: FeaturedProject; index: number }) {
  const n = String(index + 1).padStart(2, "0");
  return (
    <article id={p.id} className="h-project" aria-labelledby={`${p.id}-title`} style={{ "--accent": p.accent } as React.CSSProperties}>
      <div className="h-project__media">
        <Shot image={p.image} eager={index === 0} />
        {p.video && (
          <details className="h-video">
            <summary>
              <span className="h-video__play" aria-hidden>▶</span> Watch the demo recording <span className="h-video__len">{p.video.duration}</span>
            </summary>
            <video controls muted playsInline preload="none" poster={`${p.image.base}.jpg`} width={1280} height={720} aria-label={`${p.title} demo recording`}>
              <source src={p.video.src} type="video/mp4" />
            </video>
            <p className="h-video__cap">{p.video.caption}</p>
          </details>
        )}
      </div>

      <div className="h-project__body">
        <p className="h-project__meta">
          <span className="h-project__num">{n}</span>
          <span>{p.kind}</span>
          {p.status && <span className="h-pill">{p.status}</span>}
        </p>
        <h3 id={`${p.id}-title`} className="h-project__title">{p.title}</h3>
        <p className="h-project__what">{p.what}</p>

        <dl className="h-facts">
          <div>
            <dt>Problem</dt>
            <dd>{p.problem}</dd>
          </div>
          <div>
            <dt>What I built</dt>
            <dd>
              <ul className="h-built">
                {p.built.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>

        <div className="h-evidence">
          <p className="h-evidence__value">{p.evidence.value}</p>
          <p className="h-evidence__label">{p.evidence.label}</p>
          <p className="h-evidence__source">Source: {p.evidence.source}</p>
        </div>
        {p.note && <p className="h-note">{p.note}</p>}

        <Tech items={p.tech} />
        <LinkRow links={p.links} title={p.title} />
      </div>
    </article>
  );
}

export function MoreCard({ p }: { p: MoreProject }) {
  return (
    <article className="h-more" aria-label={p.title}>
      {p.image && <Shot image={p.image} className="h-more__shot" />}
      <div className="h-more__body">
        <p className="h-project__meta">
          <span>{p.kind}</span>
          {p.status && <span className="h-pill">{p.status}</span>}
        </p>
        <h3 className="h-more__title">{p.title}</h3>
        <p className="h-more__what">{p.what}</p>
        <p className="h-more__detail">{p.detail}</p>
        <Tech items={p.tech} />
        <LinkRow links={p.links} title={p.title} />
      </div>
    </article>
  );
}

export function SectionHead({ id, index, label, title, intro }: { id: string; index: string; label: string; title: string; intro?: string }) {
  return (
    <header className="h-head">
      <p className="h-head__label">
        <span className="h-head__index">{index}</span> {label}
      </p>
      <h2 id={id} className="h-head__title">{title}</h2>
      {intro && <p className="h-head__intro">{intro}</p>}
    </header>
  );
}
