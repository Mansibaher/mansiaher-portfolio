"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Component, type CSSProperties, type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { TOUR_STOPS, TOUR_ZONES, stopZone, zoneDomId } from "@/data/tour";
import { accentColor, palette } from "@/lib/theme";
import { flight, resetFlight } from "./flight";

const TourCanvas = dynamic(() => import("./scene/TourCanvas"), { ssr: false });

type Mode = "booting" | "world" | "calm";
type Tier = "full" | "lite";

const PREF_KEY = "tour-motion";

function readPref(): "calm" | "world" | null {
  try {
    const v = window.localStorage.getItem(PREF_KEY);
    return v === "calm" || v === "world" ? v : null;
  } catch {
    return null;
  }
}

function writePref(value: "calm" | "world") {
  try {
    window.localStorage.setItem(PREF_KEY, value);
  } catch {
    // Private windows may block storage. The choice still applies to this visit.
  }
}

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.error("Tour scene failed:", error);
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Client layer around the static story: chooses the mode, turns scroll position
 * into flight progress, mounts the 3D canvas and runs the HUD. Scrolling is
 * never hijacked, so every normal way of moving down the page keeps working.
 */
export function TourShell({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>("booting");
  const [tier, setTier] = useState<Tier>("full");
  const [canAnimate, setCanAnimate] = useState(true);
  const [stop, setStop] = useState(0);
  const flying = useRef<gsap.core.Tween | null>(null);

  const zone = stopZone(TOUR_STOPS[stop]);

  // Decide the mode, and follow the system setting unless the visitor chose.
  useEffect(() => {
    const webgl = hasWebGL();
    setCanAnimate(webgl);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const decide = () => {
      if (!webgl) return setMode("calm");
      const pref = readPref();
      setMode(pref ?? (motion.matches ? "calm" : "world"));
    };
    const small = window.matchMedia("(max-width: 767px), (pointer: coarse)");
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    const applyTier = () => setTier(small.matches || (memory !== undefined && memory <= 4) ? "lite" : "full");
    applyTier();
    decide();
    motion.addEventListener("change", decide);
    small.addEventListener("change", applyTier);
    return () => {
      motion.removeEventListener("change", decide);
      small.removeEventListener("change", applyTier);
    };
  }, []);

  // Scroll engine: maps the viewport centre onto the data-stop elements.
  useEffect(() => {
    const el = root.current;
    if (!el || mode === "booting") return;
    resetFlight();

    let centers: number[] = [];
    let depths: { el: HTMLElement; center: number; depth: number }[] = [];
    let frame = 0;

    const measure = () => {
      const y = window.scrollY;
      centers = [...el.querySelectorAll<HTMLElement>("[data-stop]")].map((n) => {
        const r = n.getBoundingClientRect();
        return r.top + y + r.height / 2;
      });
      depths = [...el.querySelectorAll<HTMLElement>("[data-depth]")].map((n) => {
        const r = (n.parentElement ?? n).getBoundingClientRect();
        return { el: n, center: r.top + y + r.height / 2, depth: Number(n.dataset.depth) };
      });
      update();
    };

    const update = () => {
      frame = 0;
      if (!centers.length) return;
      const doc = document.documentElement;
      const y = window.scrollY;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      // Reach the first and last stops exactly at the ends of the page.
      const c = y <= 0 ? centers[0] : y >= max - 1 ? centers[centers.length - 1] : y + window.innerHeight / 2;

      let i = 0;
      while (i < centers.length - 2 && centers[i + 1] <= c) i++;
      const f = Math.min(1, Math.max(0, (c - centers[i]) / (centers[i + 1] - centers[i])));
      flight.target = i + f;

      el.style.setProperty("--tour-progress", String(Math.min(1, y / max)));
      setStop(Math.round(i + f));

      if (mode === "world") {
        const mid = y + window.innerHeight / 2;
        for (const d of depths) {
          d.el.style.transform = `translate3d(0, ${((d.center - mid) * d.depth).toFixed(1)}px, 0)`;
        }
      }
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
      el.querySelectorAll<HTMLElement>("[data-depth]").forEach((n) => (n.style.transform = ""));
    };
  }, [mode]);

  // Reveal text as it arrives. Off-screen text stays in the accessibility tree.
  useEffect(() => {
    const el = root.current;
    if (!el || mode !== "world") return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.08 },
    );
    el.querySelectorAll(".tour-reveal").forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [mode]);

  // Opening sequence.
  useEffect(() => {
    const el = root.current;
    if (!el || mode !== "world" || window.scrollY > 40) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll("[data-intro]"),
        { autoAlpha: 0, y: 26 },
        { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.11, delay: 0.25, clearProps: "all" },
      );
    }, el);
    return () => ctx.revert();
  }, [mode]);

  // In-page jumps fly the camera there. Plain anchors still work without JS.
  const flyTo = useCallback(
    (hash: string) => {
      const target = document.querySelector<HTMLElement>(hash);
      if (!target) return;
      flying.current?.kill();
      const finish = () => {
        history.replaceState(null, "", hash);
        const focusable = target.querySelector<HTMLElement>("h1, h2") ?? target;
        focusable.setAttribute("tabindex", "-1");
        focusable.focus({ preventScroll: true });
      };
      // Land with the section's first stop centred, so the camera has fully arrived.
      const stopEl = target.hasAttribute("data-stop") ? target : (target.querySelector<HTMLElement>("[data-stop]") ?? target);
      const rect = stopEl.getBoundingClientRect();
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const top = Math.min(max, Math.max(0, rect.top + window.scrollY + rect.height / 2 - window.innerHeight / 2));
      if (mode !== "world") {
        window.scrollTo(0, top);
        finish();
        return;
      }
      const proxy = { y: window.scrollY };
      const distance = Math.abs(top - proxy.y) / window.innerHeight;
      flying.current = gsap.to(proxy, {
        y: top,
        duration: Math.min(3.4, 0.9 + distance * 0.22),
        ease: "power2.inOut",
        onUpdate: () => window.scrollTo(0, proxy.y),
        onComplete: finish,
      });
    },
    [mode],
  );

  // Any user scroll input takes back control from an in-progress jump.
  useEffect(() => {
    const cancel = () => {
      flying.current?.kill();
      flying.current = null;
    };
    const onKey = (e: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(e.key)) cancel();
    };
    window.addEventListener("wheel", cancel, { passive: true });
    window.addEventListener("touchstart", cancel, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", cancel);
      window.removeEventListener("touchstart", cancel);
      window.removeEventListener("keydown", onKey);
      cancel();
    };
  }, []);

  const onClick = (e: React.MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[data-fly]");
    const hash = link?.getAttribute("href");
    if (!hash?.startsWith("#")) return;
    e.preventDefault();
    flyTo(hash);
  };

  const onWarp = useCallback((warp: number) => {
    root.current?.style.setProperty("--warp", warp.toFixed(3));
  }, []);

  const fallBack = useCallback(() => {
    setCanAnimate(false);
    setMode("calm");
  }, []);

  const toggleMotion = () => {
    const next = mode === "world" ? "calm" : "world";
    writePref(next);
    setMode(next);
  };

  const zoneAccent = zone >= 0 ? accentColor[TOUR_ZONES[zone].project.accent] : palette.cyan;
  const current = zone >= 0 ? TOUR_ZONES[zone] : null;
  const location = current ? `Zone ${zone + 1}: ${current.place}` : stop === 0 ? "The gate" : "End of the line";

  return (
    <div ref={root} className="tour-root" data-mode={mode} data-tier={tier} onClick={onClick} style={{ "--hud": zoneAccent } as CSSProperties}>
      <noscript>
        <style>{`[data-intro]{opacity:1!important;animation:none!important}.tour-fig{display:grid!important}.tour-hud__motion,.tour-hud__rail{display:none!important}`}</style>
      </noscript>

      <a className="tour-skip" href={`#${zoneDomId(TOUR_ZONES[0])}`} data-fly>
        Skip the intro and go to the first project
      </a>

      {/* The world behind the story */}
      <div className="tour-stage" aria-hidden>
        {mode === "world" && (
          <SceneBoundary onError={fallBack}>
            <TourCanvas tier={tier} onWarp={onWarp} onLost={fallBack} />
          </SceneBoundary>
        )}
        <div className="tour-stage__vignette" />
        <div className="tour-stage__warp" />
      </div>

      <header className="tour-hud__top">
        <Link href="/" className="tour-hud__home" aria-label="localhost, return to the 3D portfolio world">
          <span className="text-cyan-300">~/</span>localhost
        </Link>
        <div className="tour-hud__actions">
          {canAnimate && (
            <button type="button" className="tour-hud__motion" aria-pressed={mode === "calm"} onClick={toggleMotion} disabled={mode === "booting"}>
              <span className="tour-hud__motion-dot" aria-hidden />
              Calm mode
            </button>
          )}
          <Link href="/" className="tour-hud__exit">
            <span aria-hidden>←</span> <span className="tour-hud__exit-long">Return to the </span>3D world
          </Link>
        </div>
      </header>

      <nav className="tour-hud__rail" aria-label="Jump between project zones">
        <p className="tour-hud__here">
          <span className="tour-hud__here-label">You are here</span>
          <span className="tour-hud__here-place">{location}</span>
        </p>
        <div className="tour-hud__track">
          <span className="tour-hud__fill" aria-hidden />
          <span className="tour-hud__bot" aria-hidden>
            <svg viewBox="0 0 24 24" width="24" height="24">
              <rect x="5" y="7" width="14" height="12" rx="5" fill="#d7e3ea" />
              <rect x="7.5" y="10" width="9" height="4" rx="2" fill="#05080c" />
              <circle cx="10" cy="12" r="1" fill="var(--hud)" />
              <circle cx="14" cy="12" r="1" fill="var(--hud)" />
              <path d="M12 7V3.5" stroke="#94a3b8" strokeWidth="1.2" />
              <circle cx="12" cy="3" r="1.4" fill="#fbbf24" />
            </svg>
          </span>
          <ol className="tour-hud__zones">
            {TOUR_ZONES.map((z, i) => (
              <li key={z.project.id}>
                <a
                  href={`#${zoneDomId(z)}`}
                  data-fly
                  className="tour-hud__zone"
                  aria-current={zone === i ? "location" : undefined}
                  style={{ "--zone": accentColor[z.project.accent] } as CSSProperties}
                >
                  <span className="tour-hud__zone-num">0{i + 1}</span>
                  <span className="tour-hud__zone-name">{z.project.shortTitle ?? z.name}</span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </nav>

      <p className="sr-only" aria-live="polite">
        {current ? `Now in ${current.name}` : ""}
      </p>

      {children}
    </div>
  );
}
