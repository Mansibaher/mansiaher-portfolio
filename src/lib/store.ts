"use client";

import { useSyncExternalStore } from "react";
import type { LayoutMode } from "./layout";
import { type SceneLook, setSceneLook } from "./theme";

// A tiny shared store used by both the 3D scene and the DOM overlays.
// R3F renders into its own reconciler, so a module-level store is the simplest
// way to share state across the two trees without another dependency.

export type QuickSection =
  | "projects"
  | "about"
  | "skills"
  | "experience"
  | "contact";

export interface WorldState {
  hoveredId: string | null;
  focusedId: string | null; // platform the camera is zoomed into
  demoOpen: boolean;
  quickViewOpen: boolean;
  quickSection: QuickSection | null;
  reducedMotion: boolean;
  layout: LayoutMode;
  /** Color picked with the swatches. */
  look: SceneLook;
  sceneReady: boolean;
  /** True once the visitor has scrolled (or jumped) from the landing into the world. */
  entered: boolean;
}

let state: WorldState = {
  hoveredId: null,
  focusedId: null,
  demoOpen: false,
  quickViewOpen: false,
  quickSection: null,
  reducedMotion: false,
  layout: "ring",
  look: "cyan",
  sceneReady: false,
  entered: false,
};

const listeners = new Set<() => void>();

export function setWorld(patch: Partial<WorldState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

export function getWorld() {
  return state;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useWorld<T>(selector: (s: WorldState) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => selector(state),
    () => selector(state),
  );
}

function syncUrl(projectId: string | null) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  if (projectId) url.searchParams.set("project", projectId);
  else url.searchParams.delete("project");
  window.history.replaceState(null, "", url);
}

export const actions = {
  look: (id: string | undefined) => setWorld({ look: setSceneLook(id) }),
  hover: (id: string | null) => {
    if (getWorld().hoveredId !== id) setWorld({ hoveredId: id });
  },
  focus: (id: string) => {
    setWorld({ focusedId: id, quickViewOpen: false, demoOpen: false, hoveredId: null });
    syncUrl(id);
  },
  unfocus: () => {
    setWorld({ focusedId: null, demoOpen: false });
    syncUrl(null);
  },
  openDemo: () => setWorld({ demoOpen: true }),
  closeDemo: () => setWorld({ demoOpen: false }),
  back: () => {
    const s = getWorld();
    if (s.demoOpen) setWorld({ demoOpen: false });
    else if (s.quickViewOpen) setWorld({ quickViewOpen: false });
    else if (s.focusedId) actions.unfocus();
  },
  openQuickView: (section: QuickSection | null = null) =>
    setWorld({ quickViewOpen: true, quickSection: section, demoOpen: false }),
  closeQuickView: () => setWorld({ quickViewOpen: false }),
};
