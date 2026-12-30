"use client";

import { useEffect, useRef, useState } from "react";

// Two decorative layers for the homepage: the dot character greeting visitors
// while the page loads, and a soft light that follows the pointer. Both are
// skipped for reduced-motion visitors, and the page reads the same without JavaScript.

// About 1.5 s in total: two lines, then the lift (matches the .is-leaving transition in home.css).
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

/**
 * A cyan light that follows the pointer across the page and brightens over
 * links, buttons and project media. Mouse and trackpad only.
 */
export function CursorGlow() {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = layer.current;
    if (!el) return;
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Ease toward the pointer so the light trails it slightly.
    const pos = { x: innerWidth / 2, y: innerHeight / 3, tx: innerWidth / 2, ty: innerHeight / 3 };
    let raf = 0;
    const tick = () => {
      pos.x += (pos.tx - pos.x) * 0.18;
      pos.y += (pos.ty - pos.y) * 0.18;
      el.style.setProperty("--mx", `${pos.x.toFixed(1)}px`);
      el.style.setProperty("--my", `${pos.y.toFixed(1)}px`);
      raf = Math.abs(pos.tx - pos.x) + Math.abs(pos.ty - pos.y) > 0.5 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pos.tx = e.clientX;
      pos.ty = e.clientY;
      el.dataset.on = "1";
      const t = e.target as Element | null;
      if (t?.closest?.("a, button, video, .h-work__media, .h-thumb")) el.dataset.hot = "1";
      else delete el.dataset.hot;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onLeave = () => delete el.dataset.on;
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return <div ref={layer} className="a-glow" aria-hidden />;
}
