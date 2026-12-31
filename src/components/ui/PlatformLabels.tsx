"use client";

import { projects, statusLabel } from "@/data/projects";
import { accentColor } from "@/lib/theme";
import { labelElements } from "@/lib/labels";
import { actions, useWorld } from "@/lib/store";

/** Minimal, keyboard-accessible project labels positioned by the 3D scene. */
export function PlatformLabels() {
  const focusedId = useWorld((s) => s.focusedId);
  const hoveredId = useWorld((s) => s.hoveredId);
  const ready = useWorld((s) => s.sceneReady);
  const entered = useWorld((s) => s.entered);
  useWorld((s) => s.look); // redraw the dots when the color changes

  return (
    <nav aria-label="Projects in the 3D world" className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
      {projects.map((p) => (
        <button
          key={p.id}
          ref={(el) => {
            if (el) labelElements.set(p.id, el);
            else labelElements.delete(p.id);
          }}
          type="button"
          className="platform-label pointer-events-auto absolute left-0 top-0"
          style={{ opacity: focusedId || !ready || !entered ? 0 : 1, visibility: focusedId || !entered ? "hidden" : "visible" }}
          onClick={() => actions.focus(p.id)}
          onMouseEnter={() => actions.hover(p.id)}
          onMouseLeave={() => actions.hover(null)}
          onFocus={() => actions.hover(p.id)}
          onBlur={() => actions.hover(null)}
          data-active={hoveredId === p.id || undefined}
        >
          <span className="platform-label__dot" style={{ background: accentColor[p.accent] }} />
          <span className="sr-only">Explore </span>
          <span className="platform-label__title">{p.shortTitle ?? p.title}</span>
          <span className="platform-label__status">{statusLabel[p.status]}</span>
        </button>
      ))}
    </nav>
  );
}
