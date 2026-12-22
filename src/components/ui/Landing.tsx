"use client";

import { profile } from "@/data/profile";
import { actions } from "@/lib/store";

/**
 * The first screen: who Mansi is, and two ways in. It sits above the 3D world
 * and fades out as the visitor scrolls into it.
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
          {embedded
            ? "I build Python and PostgreSQL services with background workers, authentication, crash recovery and tests."
            : "I build intelligent software, from scalable backend systems and AI-powered applications to machine learning solutions for real-world problems."}
        </p>
        <p className="landing__meta">M.S. Computer Science · {profile.location}</p>

        {embedded ? (
          <div className="landing__actions">
            <a href="#work" className="btn btn--primary landing__cta">
              See projects <span aria-hidden>↓</span>
            </a>
            {worldAvailable && (
              <button type="button" className="btn landing__cta" onClick={onExplore}>
                Explore in 3D
              </button>
            )}
            {profile.resumeUrl && (
              <a className="btn landing__cta" href={profile.resumeUrl} download>
                Résumé PDF
              </a>
            )}
            <a className="landing__link" href={profile.contact.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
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
            Resume &amp; contact
          </button>
        </div>
        )}
        {!worldAvailable && !embedded && (
          <p className="landing__note">The 3D workspace needs WebGL, which isn&apos;t available here. Quick View has everything.</p>
        )}
      </div>
      {worldAvailable && (
        <p className="landing__hint" aria-hidden>
          Scroll to enter the workspace
        </p>
      )}
    </section>
  );
}
