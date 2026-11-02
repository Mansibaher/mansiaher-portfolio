"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode, useEffect, useState } from "react";
import { getProject, projectIndex, projects } from "@/data/projects";
import { actions, getWorld, setWorld, useWorld } from "@/lib/store";
import { layoutFor } from "@/lib/layout";
import { ProjectPanel } from "./ui/ProjectPanel";
import { DemoOverlay } from "./ui/DemoOverlay";
import { QuickView } from "./ui/QuickView";
import { PlatformLabels } from "./ui/PlatformLabels";
import { TopBar } from "./ui/TopBar";

const Experience = dynamic(() => import("./scene/Experience"), { ssr: false });

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Falls back to the static message + Quick View if the 3D scene throws. */
class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.error("3D scene failed:", error);
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function Portfolio() {
  const [mode, setMode] = useState<"checking" | "3d" | "fallback">("checking");
  const focusedId = useWorld((s) => s.focusedId);
  const ready = useWorld((s) => s.sceneReady);

  useEffect(() => {
    const ok = hasWebGL();
    setMode(ok ? "3d" : "fallback");
    if (!ok) actions.openQuickView();

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const applyMotion = () => setWorld({ reducedMotion: mq.matches });
    applyMotion();
    mq.addEventListener("change", applyMotion);

    const applyLayout = () => {
      const layout = layoutFor(window.innerWidth, window.innerHeight);
      if (getWorld().layout !== layout) setWorld({ layout });
    };
    applyLayout();
    window.addEventListener("resize", applyLayout);

    // Deep link: /?project=water-leak
    const requested = new URLSearchParams(window.location.search).get("project");
    if (ok && getProject(requested)) window.setTimeout(() => actions.focus(requested!), 500);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        actions.back();
        return;
      }
      const s = getWorld();
      const target = e.target as HTMLElement;
      const typing = target.closest("input, textarea, select, [role=tablist], [role=radiogroup], svg");
      if (!s.focusedId || s.demoOpen || s.quickViewOpen || typing) return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        const i = projectIndex(s.focusedId);
        const n = projects[(i + (e.key === "ArrowRight" ? 1 : projects.length - 1)) % projects.length];
        actions.focus(n.id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      mq.removeEventListener("change", applyMotion);
      window.removeEventListener("resize", applyLayout);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-[var(--bg)]">
      <h1 className="sr-only">Mansi Aher · localhost, an interactive developer portfolio</h1>
      <a href="#quick-view-entry" className="skip-link" onClick={(e) => (e.preventDefault(), actions.openQuickView())}>
        Skip the 3D world: open Quick View
      </a>

      <div className="absolute inset-0">
        {mode === "3d" && (
          <SceneBoundary onError={() => (setMode("fallback"), actions.openQuickView())}>
            <Experience />
          </SceneBoundary>
        )}
        {mode === "fallback" && <Fallback />}
      </div>

      {mode === "3d" && <PlatformLabels />}
      <TopBar />

      {/* Loading veil */}
      <div
        className="pointer-events-none absolute inset-0 z-[15] flex items-center justify-center bg-[var(--bg)] transition-opacity duration-700"
        style={{ opacity: mode === "3d" && !ready ? 1 : 0 }}
        aria-hidden={ready}
      >
        <div className="text-center">
          <div className="loader mx-auto" />
          <p className="mt-4 font-mono text-[11px] tracking-[0.2em] text-slate-500">BOOTING LOCALHOST</p>
        </div>
      </div>

      {mode === "3d" && (
        <p
          className="pointer-events-none absolute bottom-4 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap md:block font-mono text-[11px] tracking-wider text-slate-500 transition-opacity duration-500 md:bottom-6"
          style={{ opacity: focusedId || !ready ? 0 : 1 }}
          aria-hidden
        >
          Select a workspace to explore
        </p>
      )}

      <span id="quick-view-entry" className="sr-only" />
      <ProjectPanel />
      <DemoOverlay />
      <QuickView />
    </main>
  );
}

function Fallback() {
  return (
    <div className="absolute inset-0 flex items-center justify-center p-6">
      <div className="max-w-md text-center">
        <p className="font-mono text-xs tracking-widest text-cyan-300">~/localhost</p>
        <p className="mt-3 text-sm leading-relaxed text-slate-400">
          The 3D workspace needs WebGL, which isn&apos;t available here. Everything is still in Quick View, and each project has its own page.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button type="button" className="btn btn--primary" onClick={() => actions.openQuickView()}>
            Open Quick View
          </button>
          {projects.map((p) => (
            <a key={p.id} className="btn btn--small" href={`/projects/${p.id}`}>
              {p.shortTitle ?? p.title}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
