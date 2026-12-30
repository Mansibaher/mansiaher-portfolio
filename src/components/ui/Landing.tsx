"use client";

import Link from "next/link";
import { profile } from "@/data/profile";
import { actions } from "@/lib/store";

/**
 * The first screen, above the 3D world. It fades out as the visitor scrolls in.
 */
export function Landing({ onExplore, worldAvailable, embedded = false }: { onExplore: () => void; worldAvailable: boolean; embedded?: boolean }) {
  return (
    <section className="landing" aria-labelledby="landing-title">
      <div className="landing__inner">
        <p className="landing__eyebrow">{embedded ? "~/mansi-aher" : "~/mansi-aher · 3D workspace"}</p>
        <h1 id="landing-title" className="landing__name">
          {profile.name}
        </h1>
        <p className="landing__role">{profile.headline}</p>
        <p className="landing__lede">
          I build Python and PostgreSQL services with background workers, authentication, crash recovery and tests.
        </p>
        <p className="landing__meta">M.S. Computer Science · {profile.location}</p>

        {embedded ? (
          <div className="landing__actions">
            <a href="#work" className="btn btn--primary landing__cta">
              See projects <span aria-hidden>↓</span>
            </a>
            {profile.resumeUrl && (
              <a className="btn landing__cta" href={profile.resumeUrl} download>
                Résumé
              </a>
            )}
            <a className="landing__link" href={profile.contact.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            <Link className="landing__link" href="/world" prefetch={false}>
              3D workspace
            </Link>
          </div>
        ) : (
        <div className="landing__actions">
          <a
            href="#work"
            className="btn btn--primary landing__cta"
            onClick={(e) => {
              e.preventDefault();
              onExplore();
            }}
          >
            Explore My Work <span aria-hidden>↓</span>
          </a>
          <button type="button" className="btn landing__cta" onClick={() => actions.openQuickView()}>
            Quick View
          </button>
          <button type="button" className="landing__link" onClick={() => actions.openQuickView("contact")}>
            Résumé and contact
          </button>
        </div>
        )}
        {!worldAvailable && !embedded && (
          <p className="landing__note">The 3D workspace needs WebGL, which isn&apos;t available here. Quick View has everything.</p>
        )}
      </div>
      {worldAvailable && !embedded && (
        <p className="landing__hint" aria-hidden>
          Scroll to enter the workspace
        </p>
      )}
    </section>
  );
}
