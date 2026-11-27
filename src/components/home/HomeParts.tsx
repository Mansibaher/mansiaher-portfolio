import Link from "next/link";
import { DemoVideo } from "./DemoVideo";
import type { FeaturedProject, MoreProject, ShowcaseImage, ShowcaseLink } from "@/data/showcase";

// Server-rendered building blocks for the homepage. The only client code is
// the demo player; everything else is static and readable without interaction.

export function Shot({ image, className = "" }: { image: ShowcaseImage; className?: string }) {
  return (
    <picture className={`h-thumb ${image.fit === "contain" ? "h-thumb--contain" : ""} ${className}`}>
      <source srcSet={`${image.base}.webp`} type="image/webp" />
      {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized static files, no optimizer needed */}
      <img src={`${image.base}.jpg`} alt={image.alt} width={image.width} height={image.height} loading="lazy" decoding="async" />
    </picture>
  );
}

export function LinkRow({ links, title }: { links: ShowcaseLink[]; title: string }) {
  return (
    <ul className="h-links" aria-label={`${title} links`}>
      {links.map((l) => {
        const external = /^https?:/.test(l.href);
        return (
          <li key={l.href}>
            {external ? (
              <a className="h-textlink" href={l.href} target="_blank" rel="noreferrer">
                {l.label}
                <span aria-hidden className="h-textlink__arrow">↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : (
              <Link className="h-textlink" href={l.href}>
                {l.label}
                <span aria-hidden className="h-textlink__arrow">→</span>
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function Tags({ items }: { items: string[] }) {
  return (
    <ul className="h-tags" aria-label="Technologies">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

/** layout: "wide" puts the demo beside the text, "stack" puts the text under it. */
export function FeaturedCard({ p, index, layout }: { p: FeaturedProject; index: number; layout: "wide" | "wide-flip" | "stack" }) {
  const n = String(index + 1).padStart(2, "0");
  return (
    <article id={p.id} className={`h-work h-work--${layout}`} aria-labelledby={`${p.id}-title`}>
      <div className="h-work__media">
        {p.video ? (
          <DemoVideo id={p.id} title={p.title} src={p.video.src} poster={p.video.poster} width={p.video.width} height={p.video.height} />
        ) : p.image ? (
          <figure className="h-demo h-demo--still">
            <div className="h-demo__frame" style={{ aspectRatio: `${p.image.width} / ${p.image.height}` }}>
              <picture>
                <source srcSet={`${p.image.base}.webp`} type="image/webp" />
                {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized static file */}
                <img className="h-demo__img" src={`${p.image.base}.jpg`} alt={p.image.alt} width={p.image.width} height={p.image.height} loading="lazy" decoding="async" />
              </picture>
            </div>
            <figcaption className="h-demo__cap">Screenshot · demo account with synthetic data</figcaption>
          </figure>
        ) : null}
      </div>
      <div className="h-work__text">
        <p className="h-label">
          <span className="h-label__num">{n}</span>
          <span>{p.kind}</span>
          {p.status && <span className="h-status">{p.status}</span>}
        </p>
        <h3 id={`${p.id}-title`} className="h-work__title">
          {p.title}
        </h3>
        <p className="h-work__what">{p.what}</p>
        {p.result && (
          <p className="h-result">
            <strong>{p.result.value}</strong> <span>{p.result.context}</span>
          </p>
        )}
        {p.note && <p className="h-note">{p.note}</p>}
        <div className="h-work__foot">
          <Tags items={p.tags} />
          <LinkRow links={p.links} title={p.title} />
        </div>
      </div>
    </article>
  );
}

export function MoreRow({ p }: { p: MoreProject }) {
  return (
    <article className={`h-more ${p.image ? "" : "h-more--text"}`} aria-label={p.title}>
      {p.image && <Shot image={p.image} />}
      <div className="h-more__body">
        <h3 className="h-more__title">
          {p.title}
          {p.status && <span className="h-status h-more__status">{p.status}</span>}
        </h3>
        <p className="h-more__what">{p.what}</p>
        {p.note && <p className="h-note">{p.note}</p>}
        <div className="h-more__foot">
          <Tags items={p.tags} />
          <LinkRow links={p.links} title={p.title} />
        </div>
      </div>
    </article>
  );
}

export function SectionHead({ id, index, label, title, aside }: { id: string; index: string; label: string; title: string; aside?: React.ReactNode }) {
  return (
    <header className="h-head">
      <div>
        <p className="h-head__label">
          <span className="h-head__index">{index}</span>
          <span className="h-head__rule" aria-hidden />
          {label}
        </p>
        <h2 id={id} className="h-head__title">{title}</h2>
      </div>
      {aside && <div className="h-head__aside">{aside}</div>}
    </header>
  );
}
