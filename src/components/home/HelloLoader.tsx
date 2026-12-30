"use client";

import { useEffect, useState } from "react";

// Two short lines, then the lift (LEAVE_MS matches the .is-leaving transition in home.css).
const SAYS = ["hi there!", "come on in!"];
const SAY_MS = 500;
const LEAVE_MS = 350;

/**
 * A full-screen greeting from the dot, which then lifts away. Shown once per
 * browser session, only when the pre-paint script in layout.tsx set
 * html[data-hello] (or with ?hello); a click or key press skips it.
 */
export function HelloLoader() {
  const [step, setStep] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (!document.documentElement.dataset.hello) return;
    try {
      sessionStorage.setItem("hello-seen", "1");
    } catch {}
    const skip = () => setLeaving(true);
    window.addEventListener("pointerdown", skip);
    window.addEventListener("keydown", skip);
    return () => {
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
    };
  }, []);

  // Each line starts its own timer once it is on screen, so a stall while the
  // 3D scene loads can't skip one.
  useEffect(() => {
    const html = document.documentElement;
    if (!html.dataset.hello) return;
    const timer = window.setTimeout(
      () => {
        if (leaving) delete html.dataset.hello;
        else if (step < SAYS.length - 1) setStep(step + 1);
        else setLeaving(true);
      },
      leaving ? LEAVE_MS : SAY_MS,
    );
    return () => clearTimeout(timer);
  }, [step, leaving]);

  return (
    <div className={`a-hello${leaving ? " is-leaving" : ""}`} role="status" aria-label="Loading">
      <div className="a-buddy" aria-hidden>
        <p key={step} className="a-buddy__say">
          {SAYS[step]}
        </p>
        <span className="g-dot__body">
          <span className="g-dot__eyes">
            <i />
            <i />
          </span>
        </span>
      </div>
      <span className="a-hello__bar" aria-hidden />
    </div>
  );
}
