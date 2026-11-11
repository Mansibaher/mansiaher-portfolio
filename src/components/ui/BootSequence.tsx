"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getWorld, useWorld } from "@/lib/store";
import { BOOT_SEEN_KEY } from "@/lib/entrance";

// A short terminal-style boot that reports real loading milestones with their
// measured times. It never waits on anything artificial: it closes as soon as
// the scene has drawn, after a hard cap, or the moment the visitor skips.

type StepId = "engine" | "fonts" | "scene";
const STEPS: { id: StepId; label: string }[] = [
  { id: "engine", label: "load 3D engine" },
  { id: "fonts", label: "load typefaces" },
  { id: "scene", label: "compile scene + first frame" },
];
/** Never cover the page for longer than this after navigation. */
const CAP_MS = 2500;

/** True when the pre-paint script in the root layout chose to show the boot. */
function bootRequested() {
  return document.documentElement.dataset.boot === "1";
}

export function BootSequence({ engine }: { engine: Promise<unknown> | null }) {
  const [active, setActive] = useState(false);
  const [done, setDone] = useState<Partial<Record<StepId, number>>>({});
  const [leaving, setLeaving] = useState(false);
  const start = useRef(0);
  const skipRef = useRef<HTMLButtonElement>(null);
  const sceneReady = useWorld((s) => s.sceneReady);

  const close = useCallback(() => {
    setLeaving(true);
    const reduced = getWorld().reducedMotion;
    window.setTimeout(() => {
      delete document.documentElement.dataset.boot;
      setActive(false);
    }, reduced ? 0 : 320);
  }, []);

  useEffect(() => {
    if (!bootRequested()) return;
    setActive(true);
    // Measured from navigation start: the overlay is up from first paint.
    start.current = 0;
    try {
      window.localStorage.setItem(BOOT_SEEN_KEY, "1");
    } catch {
      // Storage can be blocked; the boot will simply show again next time.
    }
    const cap = window.setTimeout(close, Math.max(300, CAP_MS - performance.now()));
    return () => window.clearTimeout(cap);
  }, [close]);

  const mark = useCallback((id: StepId) => {
    setDone((d) => (d[id] ? d : { ...d, [id]: Math.round(performance.now() - start.current) }));
  }, []);

  useEffect(() => {
    if (!active) return;
    let live = true;
    document.fonts?.ready.then(() => live && mark("fonts"));
    if (engine) engine.then(() => live && mark("engine"));
    else close(); // No 3D (no WebGL): nothing to wait for.
    return () => {
      live = false;
    };
  }, [active, engine, mark, close]);

  useEffect(() => {
    if (active && sceneReady) mark("scene");
  }, [active, sceneReady, mark]);

  const count = STEPS.filter((s) => done[s.id] !== undefined).length;
  useEffect(() => {
    if (active && count === STEPS.length) close();
  }, [active, count, close]);

  useEffect(() => {
    if (!active) return;
    skipRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopImmediatePropagation();
        close();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [active, close]);

  // Rendered on the server too, hidden by CSS unless <html data-boot="1">,
  // so first-time visitors never see the landing flash in first.
  return (
    <div className="boot" data-leaving={leaving || undefined} aria-hidden={!active}>
      <div className="boot__panel" role="status" aria-label="Loading the 3D portfolio">
        <p className="boot__prompt">
          <span className="boot__user">mansi@localhost</span>:~$ ./start-portfolio
        </p>
        <ol className="boot__steps">
          {STEPS.map((s) => {
            const t = done[s.id];
            return (
              <li key={s.id} className="boot__step" data-done={t !== undefined || undefined}>
                <span className="boot__label">{s.label}</span>
                <span className="boot__dots" aria-hidden />
                <span className="boot__state">{t !== undefined ? `ok · ${t} ms` : "…"}</span>
              </li>
            );
          })}
        </ol>
        <div className="boot__bar" aria-hidden>
          <span style={{ transform: `scaleX(${count / STEPS.length})` }} />
        </div>
        <p className="sr-only" aria-live="polite">
          {count} of {STEPS.length} loading steps complete
        </p>
        <div className="boot__footer">
          <span>Shown once · Esc to skip</span>
          <button ref={skipRef} type="button" className="boot__skip" onClick={close}>
            Skip
          </button>
        </div>
      </div>
    </div>
  );
}
