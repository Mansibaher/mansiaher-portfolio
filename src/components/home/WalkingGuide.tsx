"use client";

import { useEffect, useRef, useState } from "react";

export type Stop = { id: string; say: string };

/**
 * A small glowing dot with a face that travels down the page with the visitor.
 * It perches beside the current section title and says a few words, hops down
 * the margin between titles, and watches the mouse. Clicking it moves on to
 * the next section, or back to the top from the last one.
 */
export function WalkingGuide({ stops }: { stops: Stop[] }) {
  const root = useRef<HTMLButtonElement>(null);
  const at = useRef(0);
  const [say, setSay] = useState("");

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pos = { x: -60, y: innerHeight * 0.5 };
    let raf = 0;
    let quiet = 0;
    let perchedAt = -1;
    let last = 0;

    const frame = (now: number) => {
      raf = 0;
      // Same speed at any frame rate.
      const k = still ? 1 : 1 - Math.pow(0.88, Math.min(100, last ? now - last : 16.7) / 16.7);
      last = now;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const titles = stops.map((s) => {
        const n = document.getElementById(s.id);
        return n ? (n.matches("h1,h2") ? n : n.querySelector("h2")) : null;
      });
      // Without a side margin to stand in, it sits at the right edge, above the title.
      const phone = vw < 768 || (titles[1]?.getBoundingClientRect().left ?? 80) < 72;
      let i = 0;
      titles.forEach((t, k) => {
        if (t && t.getBoundingClientRect().top < vh * 0.7) i = k;
      });

      at.current = i;
      const r = titles[i]?.getBoundingClientRect();
      const mid = r ? (phone ? r.top - 20 : r.top + r.height / 2) : 0;
      // The opening title fades as the camera moves in, so leave it early.
      const perched = !!r && mid > 80 && mid < vh - 50 && !(i === 0 && window.scrollY > 60);
      const tx = phone ? vw - 34 : Math.max(38, (r?.left ?? 80) - 54);
      const ty = perched ? mid : vh * 0.55;

      pos.x += (tx - pos.x) * k;
      pos.y += (ty - pos.y) * k;
      const moving = Math.abs(tx - pos.x) + Math.abs(ty - pos.y);
      // Hops as the page scrolls between titles.
      const hop = still || perched ? 0 : -Math.abs(Math.sin(window.scrollY / 55)) * 18;
      el.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${(pos.y + hop).toFixed(1)}px, 0)`;
      el.style.setProperty("--squash", still || perched ? "0" : String(Math.abs(Math.cos(window.scrollY / 55)).toFixed(2)));
      el.dataset.side = pos.x > vw / 2 ? "right" : "left";

      if (perched && moving < 12 && perchedAt !== i) {
        perchedAt = i;
        setSay(stops[i].say);
        clearTimeout(quiet);
        quiet = window.setTimeout(() => setSay(""), 2400);
      } else if (!perched && perchedAt !== -1) {
        perchedAt = -1;
        setSay("");
      }
      if (moving > 0.5) kick();
      else last = 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const look = (e: PointerEvent) => {
      const dx = e.clientX - pos.x;
      const dy = e.clientY - pos.y;
      const d = Math.hypot(dx, dy) || 1;
      el.style.setProperty("--lx", `${((dx / d) * 2.5).toFixed(1)}px`);
      el.style.setProperty("--ly", `${((dy / d) * 2.5).toFixed(1)}px`);
    };

    kick();
    // The page settles (fonts, the 3D scene) after first paint.
    const late = window.setTimeout(kick, 800);
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    window.addEventListener("pointermove", look, { passive: true });
    return () => {
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      window.removeEventListener("pointermove", look);
      cancelAnimationFrame(raf);
      clearTimeout(quiet);
      clearTimeout(late);
    };
  }, [stops]);

  const next = () => {
    const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    const to = at.current + 1 < stops.length ? document.getElementById(stops[at.current + 1].id) : null;
    if (to) to.scrollIntoView({ block: "start", behavior });
    else window.scrollTo({ top: 0, behavior });
  };

  return (
    <button ref={root} type="button" className="g-dot" onClick={next} aria-label="Go to the next section">
      <span className="g-dot__body" aria-hidden>
        <span className="g-dot__eyes">
          <i />
          <i />
        </span>
      </span>
      <span className="g-dot__say" data-show={say ? "" : undefined} aria-hidden>
        {say}
      </span>
    </button>
  );
}
