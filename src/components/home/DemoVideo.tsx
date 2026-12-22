"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { COVER_MS } from "../media/CoverVideo";
import { DemoCover } from "../media/DemoCover";

// Inline demo recordings for the featured projects.
//
// - Attaches the video source only when the card is near the viewport, so the
//   page never downloads all recordings up front. Width and height are
//   reserved from the start, so nothing shifts when it loads.
// - Shows a themed thumbnail, then autoplays muted and looping after a short
//   wait once about half of the video is visible, pauses when it leaves or the tab is hidden. One demo plays at a time;
//   two demos side by side take turns, one loop each.
// - Reduced motion, data saver or a browser that blocks autoplay: the poster
//   stays up and the visitor plays it with the button.

type Mode = "auto" | "manual";

interface Player {
  id: string;
  ratio: number;
  /** The video's frame, measured live when deciding who plays. */
  el: HTMLElement | null;
  /** The visitor paused it; don't autoplay it again until they press play. */
  userPaused: boolean;
  /** The visitor started it themselves (manual mode). */
  userPlaying: boolean;
  /** Completed loops, so demos sharing a row can take turns. */
  loops: number;
  play: () => void;
  pause: () => void;
}

const players = new Map<string, Player>();
let blocked = false;
let blockedListeners: Array<() => void> = [];

function autoplayAllowed() {
  if (typeof window === "undefined" || blocked) return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (window.matchMedia("(prefers-reduced-data: reduce)").matches) return false;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return !conn?.saveData;
}

/** Decide which single demo should be playing right now. */
function reconcile() {
  if (typeof document !== "undefined" && document.hidden) {
    players.forEach((p) => p.pause());
    return;
  }
  // Measure live: observer ratios only update at thresholds.
  const vh = window.innerHeight;
  const vw = window.innerWidth;
  players.forEach((p) => {
    if (!p.el || p.ratio === 0) return;
    const r = p.el.getBoundingClientRect();
    // Both directions: the projects rail moves demos in from the side.
    const visibleY = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
    const visibleX = Math.max(0, Math.min(r.right, vw) - Math.max(r.left, 0));
    p.ratio = r.height && r.width ? (visibleY / r.height) * (visibleX / r.width) : 0;
  });
  const center = (p: Player) => {
    const r = p.el!.getBoundingClientRect();
    return Math.abs((r.top + r.bottom) / 2 - vh / 2);
  };
  // A demo the visitor started keeps the floor while any of it is in view.
  const pinned = [...players.values()].find((p) => p.userPlaying && p.ratio > 0.2);
  let winner: Player | undefined = pinned;
  if (!winner && autoplayAllowed()) {
    winner = [...players.values()]
      .filter((p) => p.ratio >= 0.5 && !p.userPaused && p.el)
      // Most visible first; when two are about equally visible, the one nearer the middle.
      // Side by side (same distance from the middle), the one that has looped fewer times.
      .sort((a, b) => {
        if (Math.abs(b.ratio - a.ratio) > 0.1) return b.ratio - a.ratio;
        const d = center(a) - center(b);
        return Math.abs(d) < 48 && a.loops !== b.loops ? a.loops - b.loops : d;
      })[0];
  }
  players.forEach((p) => {
    if (p === winner) p.play();
    else {
      if (p.userPlaying && p.ratio <= 0.2) p.userPlaying = false;
      p.pause();
    }
  });
}

let globalListeners = false;
function ensureGlobalListeners() {
  if (globalListeners) return;
  globalListeners = true;
  document.addEventListener("visibilitychange", reconcile);
  // Visibility thresholds only fire at 5% steps; re-check once per frame while scrolling
  // so the most visible demo always wins.
  let queued = false;
  window.addEventListener(
    "scroll",
    () => {
      if (queued || players.size === 0) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        reconcile();
      });
    },
    { passive: true },
  );
  window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", reconcile);
}

export function DemoVideo({
  id,
  title,
  src,
  poster,
  width,
  height,
}: {
  id: string;
  title: string;
  src: string;
  poster: string;
  width: number;
  height: number;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [mode, setMode] = useState<Mode>("auto");
  const [loaded, setLoaded] = useState(false);
  /** The first real frame has been painted; until then the poster image stays on top. */
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const self = useRef<Player | null>(null);

  const attach = useCallback(() => {
    const v = ref.current;
    if (!v || v.getAttribute("src")) return;
    v.preload = "metadata";
    v.src = src;
    setLoaded(true);
  }, [src]);

  useEffect(() => {
    ensureGlobalListeners();
    const v = ref.current!;
    let wait = 0;
    const start = () => {
      wait = 0;
      v.play().catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "NotAllowedError") {
          blocked = true;
          blockedListeners.forEach((fn) => fn());
        }
      });
    };
    const player: Player = {
      id,
      ratio: 0,
      el: frame.current,
      userPaused: false,
      userPlaying: false,
      loops: 0,
      play: () => {
        attach();
        if (!v.paused) return;
        // The thumbnail gets a moment before the first start; after that, no wait.
        if (player.userPlaying || v.currentTime > 0) start();
        else if (!wait) wait = window.setTimeout(start, COVER_MS);
      },
      pause: () => {
        clearTimeout(wait);
        wait = 0;
        if (!v.paused) v.pause();
      },
    };
    self.current = player;
    players.set(id, player);

    const update = () => setMode(autoplayAllowed() ? "auto" : "manual");
    update();
    blockedListeners.push(update);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    mq.addEventListener("change", update);

    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    v.addEventListener("play", onPlay);
    v.addEventListener("pause", onPause);

    // Keep the poster up until a frame is actually on screen, so a slow load
    // never shows an empty panel.
    type FrameVideo = HTMLVideoElement & { requestVideoFrameCallback?: (cb: () => void) => number };
    const fv = v as FrameVideo;
    const onPlaying = () => {
      if (fv.requestVideoFrameCallback) fv.requestVideoFrameCallback(() => setReady(true));
      else setReady(true);
    };
    const onError = () => {
      if (v.getAttribute("src")) setFailed(true);
    };
    v.addEventListener("playing", onPlaying);
    v.addEventListener("error", onError);

    // A looping video never fires "ended": a jump back in time marks a finished loop.
    let last = 0;
    const onTime = () => {
      if (v.currentTime + 0.5 < last) {
        player.loops++;
        reconcile();
      }
      last = v.currentTime;
    };
    v.addEventListener("timeupdate", onTime);

    // Attach the source about half a screen before the video arrives.
    const near = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && autoplayAllowed()) {
          attach();
          near.disconnect();
        }
      },
      { rootMargin: "50% 0px" },
    );
    near.observe(frame.current!);

    // Track how much of the video is visible and let the coordinator decide.
    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries) player.ratio = e.isIntersecting ? e.intersectionRatio : 0;
        reconcile();
      },
      { threshold: Array.from({ length: 21 }, (_, i) => i / 20) },
    );
    seen.observe(frame.current!);

    return () => {
      clearTimeout(wait);
      near.disconnect();
      seen.disconnect();
      mq.removeEventListener("change", update);
      blockedListeners = blockedListeners.filter((fn) => fn !== update);
      v.removeEventListener("play", onPlay);
      v.removeEventListener("pause", onPause);
      v.removeEventListener("playing", onPlaying);
      v.removeEventListener("error", onError);
      v.removeEventListener("timeupdate", onTime);
      players.delete(id);
    };
  }, [id, attach]);

  const toggle = () => {
    const p = self.current;
    if (!p || failed) return;
    if (playing) {
      p.userPaused = true;
      p.userPlaying = false;
      p.pause();
      reconcile();
    } else {
      p.userPaused = false;
      p.userPlaying = true;
      // Called inside the tap, so it is allowed even where autoplay is not.
      attach();
      players.forEach((o) => o !== p && o.pause());
      const v = ref.current!;
      v.play().catch(() => {});
    }
  };

  const expand = () => {
    const v = ref.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (!v) return;
    attach();
    if (v.requestFullscreen) v.requestFullscreen().catch(() => v.webkitEnterFullscreen?.());
    else v.webkitEnterFullscreen?.();
  };

  const state = failed ? "failed" : playing ? "playing" : mode === "manual" ? "manual" : "paused";

  return (
    <figure className="h-demo" data-state={state}>
      <div ref={frame} className="h-demo__frame" style={{ aspectRatio: `${width} / ${height}` }}>
        <video
          ref={ref}
          className="h-demo__video"
          poster={poster}
          width={width}
          height={height}
          muted
          loop
          playsInline
          preload="none"
          aria-label={`${title} demo recording, no sound`}
          data-loaded={loaded ? "1" : "0"}
          onClick={toggle}
        />
        {!ready && !failed && <DemoCover poster={poster} onPlay={toggle} />}
        {failed && (
          // eslint-disable-next-line @next/next/no-img-element -- the video's own poster frame
          <img className="h-demo__poster" src={poster} alt="" aria-hidden width={width} height={height} decoding="async" />
        )}
        {failed ? (
          <p className="h-demo__error" role="status">
            The recording couldn’t load, so this is a still from it.
          </p>
        ) : (
          ready && !playing && (
            <button type="button" className="h-demo__big" onClick={toggle} tabIndex={-1} aria-hidden>
              <span>▶</span>
            </button>
          )
        )}
      </div>
      {!failed && (
        <div className="h-demo__controls">
          <button type="button" className="h-demo__btn" onClick={toggle} aria-label={`${playing ? "Pause" : "Play"} the ${title} demo`}>
            <span aria-hidden>{playing ? "❚❚" : "▶"}</span>
            <span>{playing ? "Pause" : "Play"}</span>
          </button>
          <button type="button" className="h-demo__btn" onClick={expand} aria-label={`Show the ${title} demo full screen`}>
            <span aria-hidden>⤢</span>
            <span className="h-demo__btn-long">Full screen</span>
          </button>
          <span className="h-demo__status" aria-hidden>
            {playing ? "Muted · loops" : mode === "manual" ? "Autoplay off · press play" : "Paused"}
          </span>
        </div>
      )}
    </figure>
  );
}
