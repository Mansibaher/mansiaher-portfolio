"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Inline demo recordings for the featured projects.
//
// - Attaches the video source only when the card is near the viewport, so the
//   page never downloads all recordings up front. Width and height are
//   reserved from the start, so nothing shifts when it loads.
// - Autoplays muted and looping once about half of the video is visible,
//   pauses when it leaves or the tab is hidden. One demo plays at a time.
// - Reduced motion, data saver or a browser that blocks autoplay: the poster
//   stays up and the visitor plays it with the button.

type Mode = "auto" | "manual";

interface Player {
  id: string;
  ratio: number;
  /** The visitor paused it; don't autoplay it again until they press play. */
  userPaused: boolean;
  /** The visitor started it themselves (manual mode). */
  userPlaying: boolean;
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
  // A demo the visitor started keeps the floor while any of it is in view.
  const pinned = [...players.values()].find((p) => p.userPlaying && p.ratio > 0.2);
  let winner: Player | undefined = pinned;
  if (!winner && autoplayAllowed()) {
    winner = [...players.values()]
      .filter((p) => p.ratio >= 0.5 && !p.userPaused)
      .sort((a, b) => b.ratio - a.ratio)[0];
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
  window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", reconcile);
}

export function DemoVideo({
  id,
  title,
  src,
  poster,
  width,
  height,
  caption,
}: {
  id: string;
  title: string;
  src: string;
  poster: string;
  width: number;
  height: number;
  caption: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [mode, setMode] = useState<Mode>("auto");
  const [loaded, setLoaded] = useState(false);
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
    const player: Player = {
      id,
      ratio: 0,
      userPaused: false,
      userPlaying: false,
      play: () => {
        attach();
        if (!v.paused) return;
        v.play().catch((err: unknown) => {
          if (err instanceof DOMException && err.name === "NotAllowedError") {
            blocked = true;
            blockedListeners.forEach((fn) => fn());
          }
        });
      },
      pause: () => {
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

    // Attach the source a screen or so before the video arrives.
    const near = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && autoplayAllowed()) {
          attach();
          near.disconnect();
        }
      },
      { rootMargin: "100% 0px" },
    );
    near.observe(frame.current!);

    // Track how much of the video is visible and let the coordinator decide.
    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries) player.ratio = e.isIntersecting ? e.intersectionRatio : 0;
        reconcile();
      },
      { threshold: [0, 0.2, 0.35, 0.5, 0.65, 0.8, 1] },
    );
    seen.observe(frame.current!);

    return () => {
      near.disconnect();
      seen.disconnect();
      mq.removeEventListener("change", update);
      blockedListeners = blockedListeners.filter((fn) => fn !== update);
      v.removeEventListener("play", onPlay);
      v.removeEventListener("pause", onPause);
      players.delete(id);
    };
  }, [id, attach]);

  const toggle = () => {
    const p = self.current;
    if (!p) return;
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

  const state = playing ? "playing" : mode === "manual" ? "manual" : "paused";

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
        {!playing && (
          <button type="button" className="h-demo__big" onClick={toggle} tabIndex={-1} aria-hidden>
            <span>▶</span>
          </button>
        )}
      </div>
      <div className="h-demo__controls">
        <button type="button" className="h-demo__btn" onClick={toggle} aria-label={`${playing ? "Pause" : "Play"} the ${title} demo`}>
          <span aria-hidden>{playing ? "❚❚" : "▶"}</span>
          <span className="h-demo__btn-text">{playing ? "Pause" : "Play"}</span>
        </button>
        <button type="button" className="h-demo__btn" onClick={expand} aria-label={`Show the ${title} demo full screen`}>
          <span aria-hidden>⤢</span>
          <span className="h-demo__btn-text">Full screen</span>
        </button>
        <span className="h-demo__status" aria-hidden>
          {playing ? "Playing · muted · loops" : mode === "manual" ? "Paused · press play" : "Paused"}
        </span>
      </div>
      <figcaption>
        {caption}
        {mode === "manual" && !playing && <span className="h-demo__hint"> Press play to watch.</span>}
      </figcaption>
    </figure>
  );
}
