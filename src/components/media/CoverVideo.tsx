"use client";

import { useEffect, useRef, useState } from "react";
import { DemoCover } from "./DemoCover";

/** How long the thumbnail stays up before the recording starts on its own. */
export const COVER_MS = 1500;

/** A recording with controls, behind the themed thumbnail. Starts muted after a short wait in view. */
export function CoverVideo({ src, poster, title }: { src: string; poster: string; title: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const v = ref.current!;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const auto = !conn?.saveData && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timer = 0;
    // Only resume what scrolling away paused, never what the visitor paused.
    let resume = auto;
    const io = new IntersectionObserver(
      ([e]) => {
        clearTimeout(timer);
        if (e.intersectionRatio >= 0.6) {
          if (resume) timer = window.setTimeout(() => void v.play().catch(() => {}), v.currentTime ? 0 : COVER_MS);
        } else if (e.intersectionRatio < 0.2 && !v.paused) {
          v.pause();
          resume = auto;
        }
      },
      { threshold: [0, 0.2, 0.6] },
    );
    io.observe(v);
    const onPlay = () => {
      resume = false;
      setStarted(true);
    };
    v.addEventListener("play", onPlay);
    return () => {
      clearTimeout(timer);
      io.disconnect();
      v.removeEventListener("play", onPlay);
    };
  }, [src]);

  return (
    <div className="d-wrap">
      <video ref={ref} className="media__frame" src={src} poster={poster} controls muted playsInline preload="none" width={1280} height={720} aria-label={title} />
      {!started && <DemoCover poster={poster} onPlay={() => void ref.current!.play().catch(() => {})} />}
    </div>
  );
}
