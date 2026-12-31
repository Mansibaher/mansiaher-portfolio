"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getProject, projectIndex, projects } from "@/data/projects";
import { actions, getWorld, setWorld, useWorld } from "@/lib/store";
import { entrance } from "@/lib/entrance";
import { layoutFor } from "@/lib/layout";
import { ProjectPanel } from "./ui/ProjectPanel";
import { DemoOverlay } from "./ui/DemoOverlay";
import { QuickView } from "./ui/QuickView";
import { PlatformLabels } from "./ui/PlatformLabels";
import { TopBar } from "./ui/TopBar";
import { Landing } from "./ui/Landing";
import { BootSequence } from "./ui/BootSequence";

const loadExperience = () => import("./scene/Experience");
const Experience = dynamic(loadExperience, { ssr: false });

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Falls back to the landing + Quick View if the 3D scene throws. */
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

const maxScroll = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

/**
 * The 3D workspace. On /world it is the whole page; with `embedded` it is the
 * first screen of the homepage, and the portfolio scrolls up over it.
 */
export default function Portfolio({ embedded = false }: { embedded?: boolean }) {
  // True once the page below has fully covered the scene: stop rendering it.
  const [covered, setCovered] = useState(false);
  const [mode, setMode] = useState<"checking" | "3d" | "fallback">("checking");
  const [engine, setEngine] = useState<Promise<unknown> | null>(null);
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const flying = useRef<gsap.core.Tween | null>(null);
  const focusedId = useWorld((s) => s.focusedId);
  const ready = useWorld((s) => s.sceneReady);
  const entered = useWorld((s) => s.entered);
  const overlayOpen = useWorld((s) => s.quickViewOpen || s.demoOpen);

  /** Scroll position where the camera has fully arrived in the world. */
  const worldScroll = useCallback(() => {
    const t = track.current;
    return t ? Math.max(0, t.offsetTop + t.offsetHeight - window.innerHeight) : maxScroll();
  }, []);

  const applyProgress = useCallback((p: number) => {
    entrance.progress = p;
    root.current?.style.setProperty("--entry", p.toFixed(4));
    const s = getWorld();
    if (!s.entered && p >= 0.985) setWorld({ entered: true });
    else if (s.entered && p < 0.95 && !s.focusedId) setWorld({ entered: false, hoveredId: null });
  }, []);

  useEffect(() => {
    const ok = hasWebGL();
    setMode(ok ? "3d" : "fallback");
    // Saved by the swatches; restored on <html> by the script in layout.tsx.
    actions.look(document.documentElement.dataset.look);
    if (ok) setEngine(loadExperience());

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

    // Direct links skip the entrance: /?project=water-leak or /#work.
    const requested = new URLSearchParams(window.location.search).get("project");
    const deep = ok && !!getProject(requested);
    if (deep || (ok && !embedded && window.location.hash === "#work")) {
      window.scrollTo(0, worldScroll());
      applyProgress(1);
      if (deep) window.setTimeout(() => actions.focus(requested!), 400);
    }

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
  }, [applyProgress, worldScroll, embedded]);

  useEffect(() => {
    if (!embedded) return;
    const onScroll = () => {
      const t = track.current;
      setCovered(!!t && t.getBoundingClientRect().bottom <= 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [embedded]);

  // The scroll entrance: one ScrollTrigger over a short runway, lightly smoothed.
  useEffect(() => {
    if (mode !== "3d" || !track.current) return;
    gsap.registerPlugin(ScrollTrigger);
    // Always map the full runway 0 → 1, even when a direct link already jumped
    // to the end; otherwise scrolling back up could never leave the world.
    const proxy = { p: entrance.progress };
    const tween = gsap.fromTo(proxy, { p: 0 }, {
      p: 1,
      ease: "none",
      immediateRender: false,
      onUpdate: () => applyProgress(proxy.p),
      scrollTrigger: {
        trigger: track.current,
        start: "top top",
        end: "bottom bottom",
        scrub: getWorld().reducedMotion ? true : 0.6,
        invalidateOnRefresh: true,
      },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [mode, applyProgress]);

  // Anything that needs the world (Quick View's "Explore in 3D", deep links) lands there.
  useEffect(() => {
    if (focusedId && entrance.progress < 1) {
      flying.current?.kill();
      window.scrollTo(0, worldScroll());
      applyProgress(1);
    }
  }, [focusedId, applyProgress, worldScroll]);

  // While a project, demo or Quick View is open, the page itself shouldn't scroll.
  useEffect(() => {
    const lock = !!focusedId || overlayOpen;
    document.documentElement.style.overflow = lock ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [focusedId, overlayOpen]);

  // Any scroll input takes back control from an in-progress jump.
  useEffect(() => {
    const cancel = () => {
      flying.current?.kill();
      flying.current = null;
    };
    window.addEventListener("wheel", cancel, { passive: true });
    window.addEventListener("touchstart", cancel, { passive: true });
    return () => {
      window.removeEventListener("wheel", cancel);
      window.removeEventListener("touchstart", cancel);
    };
  }, []);

  const flyTo = useCallback((y: number, then?: () => void) => {
    flying.current?.kill();
    if (getWorld().reducedMotion) {
      window.scrollTo(0, y);
      then?.();
      return;
    }
    const proxy = { y: window.scrollY };
    flying.current = gsap.to(proxy, {
      y,
      duration: Math.min(1.6, 0.6 + Math.abs(y - proxy.y) / window.innerHeight * 0.5),
      ease: "power2.inOut",
      onUpdate: () => window.scrollTo(0, proxy.y),
      onComplete: then,
    });
  }, []);

  const explore = useCallback(() => {
    if (mode !== "3d") {
      actions.openQuickView("projects");
      return;
    }
    // Land keyboard users on the first workspace label once inside.
    flyTo(worldScroll(), () => {
      applyProgress(1);
      window.setTimeout(() => document.querySelector<HTMLElement>(".platform-label")?.focus({ preventScroll: true }), 60);
    });
  }, [mode, flyTo, applyProgress, worldScroll]);

  const toLanding = useCallback(() => flyTo(0), [flyTo]);

  const Root = embedded ? "div" : "main";

  return (
    <Root ref={root as React.Ref<never>} className="home" data-entered={entered || undefined} data-mode={mode}>
      {!embedded && (
        <a href="#quick-view-entry" className="skip-link" onClick={(e) => (e.preventDefault(), actions.openQuickView())}>
          Skip the 3D world: open Quick View
        </a>
      )}

      <div className="home__stage" style={{ pointerEvents: entered ? "auto" : "none" }} data-ready={ready || undefined}>
        {mode === "3d" && (
          <SceneBoundary onError={() => setMode("fallback")}>
            <Experience paused={covered} />
          </SceneBoundary>
        )}
      </div>

      <Landing onExplore={explore} worldAvailable={mode !== "fallback"} embedded={embedded} />

      {mode === "3d" && <PlatformLabels />}
      {!embedded && <TopBar onHome={toLanding} />}

      {mode === "3d" && (
        <p className="home__hint" style={{ opacity: focusedId || !ready || !entered ? 0 : 1 }} aria-hidden>
          Select a workspace to explore
        </p>
      )}

      {/* Scroll runway: landing screen + the camera's approach. */}
      <div ref={track} className="home__track" data-active={mode !== "fallback" || undefined} data-short={embedded || undefined} aria-hidden>
        {!embedded && <span id="work" className="home__work-anchor" />}
      </div>

      <span id="quick-view-entry" className="sr-only" />
      <BootSequence engine={engine} />
      <ProjectPanel />
      <DemoOverlay />
      <QuickView />
    </Root>
  );
}
