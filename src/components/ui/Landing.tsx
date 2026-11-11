"use client";

import { profile } from "@/data/profile";
import { actions } from "@/lib/store";

/**
 * The first screen: who Mansi is, and two ways in. It sits above the 3D world
 * and fades out as the visitor scrolls into it.
 */
export function Landing({ onExplore, worldAvailable }: { onExplore: () => void; worldAvailable: boolean }) {
  return (
    <section className="landing" aria-labelledby="landing-title">
      <div className="landing__inner">
        <p className="landing__eyebrow">~/localhost · portfolio</p>
        <h1 id="landing-title" className="landing__name">
          {profile.name}
        </h1>
        <p className="landing__role">Software engineer · AI/ML developer</p>
        <p className="landing__lede">
          I build backend systems and applied AI, from a code-search service with a durable job queue to master&apos;s research on detecting leaks in
          water networks.
        </p>
        <p className="landing__meta">M.S. Computer Science · {profile.location}</p>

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
        {!worldAvailable && (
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
