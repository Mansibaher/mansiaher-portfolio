"use client";

import { Children, useCallback, useEffect, useRef, useState } from "react";

/**
 * Selected work as a horizontal rail, one project per slide.
 *
 * Desktop (≥1024 × 600px, motion allowed): the section pins and scrolling down moves
 * the rail sideways (the section sets data-pinned once JavaScript runs).
 * Everywhere else, and before JavaScript: a native
 * horizontal scroller with snap points, swipeable on touch.
 *
 * Links to a project (#dataguard …), keyboard focus and the arrow buttons all
 * bring the right slide into view in either mode.
 */
export function WorkRail({ head, ids, children }: { head: React.ReactNode; ids: string[]; children: React.ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const pinnedRef = useRef(false);
  const [pinned, setPinned] = useState(false);
  const [active, setActive] = useState(0);
  const slides = Children.toArray(children);
  const n = slides.length;

  /** Scroll position (window or track) that shows slide i. */
  const go = useCallback(
    (i: number, smooth = true) => {
      const s = section.current;
      const t = track.current;
      if (!s || !t) return;
      i = Math.max(0, Math.min(n - 1, i));
      const behavior: ScrollBehavior = smooth ? "smooth" : "instant";
      if (pinnedRef.current) {
        const top = s.getBoundingClientRect().top + window.scrollY;
        const total = s.offsetHeight - window.innerHeight;
        window.scrollTo({ top: top + (n > 1 ? (i / (n - 1)) * total : 0), behavior });
      } else {
        t.scrollTo({ left: i * (t.firstElementChild as HTMLElement).offsetWidth, behavior });
        s.scrollIntoView({ block: "start", behavior });
      }
    },
    [n],
  );

  // Choose the mode, and keep it in step with the window size and motion setting.
  useEffect(() => {
    const mq = matchMedia("(min-width: 1024px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)");
    const apply = () => {
      pinnedRef.current = mq.matches;
      setPinned(mq.matches);
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  // Pinned: vertical scroll → sideways movement.
  useEffect(() => {
    const s = section.current;
    const t = track.current;
    if (!s || !t) return;
    if (!pinned) {
      t.style.transform = "";
      const onScroll = () => {
        const w = (t.firstElementChild as HTMLElement | null)?.offsetWidth || 1;
        const i = Math.round(t.scrollLeft / w);
        s.style.setProperty("--p", String(n > 1 ? t.scrollLeft / (w * (n - 1)) : 1));
        setActive(i);
      };
      onScroll();
      t.addEventListener("scroll", onScroll, { passive: true });
      return () => t.removeEventListener("scroll", onScroll);
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = s.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
      const distance = t.scrollWidth - t.clientWidth;
      t.style.transform = `translate3d(${(-p * distance).toFixed(1)}px, 0, 0)`;
      s.style.setProperty("--p", p.toFixed(4));
      setActive(Math.round(p * (n - 1)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [pinned, n]);

  // In-page links to a project (hero index, #id in the address) and keyboard focus.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href^='#']");
      const i = a ? ids.indexOf(a.getAttribute("href")!.slice(1)) : -1;
      if (i < 0) return;
      e.preventDefault();
      history.replaceState(null, "", `#${ids[i]}`);
      go(i);
    };
    document.addEventListener("click", onClick);
    const fromHash = ids.indexOf(location.hash.slice(1));
    if (fromHash >= 0) requestAnimationFrame(() => go(fromHash, false));

    const t = track.current;
    const onFocus = (e: FocusEvent) => {
      const slide = (e.target as Element).closest(".w-rail__slide");
      const i = slide ? Array.prototype.indexOf.call(t!.children, slide) : -1;
      if (i >= 0) {
        if (pinnedRef.current) go(i, false);
        else t!.scrollLeft = i * (slide as HTMLElement).offsetWidth;
      }
    };
    t?.addEventListener("focusin", onFocus);
    return () => {
      document.removeEventListener("click", onClick);
      t?.removeEventListener("focusin", onFocus);
    };
  }, [ids, go, pinned]);

  return (
    <section
      ref={section}
      id="work"
      className="h-section h-section--work w-rail"
      data-pinned={pinned ? "" : undefined}
      style={{ "--n": n } as React.CSSProperties}
      aria-labelledby="work-h"
    >
      <div className="w-rail__stage">
        <div className="h-wrap w-rail__top">
          {head}
          <div className="w-rail__nav">
            <p className="w-rail__count" aria-live="polite">
              <span className="w-rail__now">{String(active + 1).padStart(2, "0")}</span>
              <span aria-hidden> / </span>
              <span className="sr-only"> of </span>
              {String(n).padStart(2, "0")}
            </p>
            <button type="button" className="w-rail__btn" onClick={() => go(active - 1)} disabled={active === 0} aria-label="Previous project">
              ←
            </button>
            <button type="button" className="w-rail__btn" onClick={() => go(active + 1)} disabled={active === n - 1} aria-label="Next project">
              →
            </button>
          </div>
        </div>
        <div ref={track} className="w-rail__track">
          {slides.map((slide, i) => (
            <div key={ids[i] ?? i} className={`w-rail__slide${i === active ? " is-active" : ""}`}>
              <div className="h-wrap">{slide}</div>
            </div>
          ))}
        </div>
        <div className="h-wrap w-rail__foot" aria-hidden>
          <span className="w-rail__bar" />
          {pinned && <span className="w-rail__hint">Scroll to move sideways</span>}
        </div>
      </div>
    </section>
  );
}
