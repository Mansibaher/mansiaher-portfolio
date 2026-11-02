"use client";

import { type RefObject, useEffect, useLayoutEffect, useState } from "react";
import gsap from "gsap";
import { getWorld } from "@/lib/store";

type Vars = gsap.TweenVars;

/**
 * Keeps an element mounted long enough to animate out.
 * Returns the value to render (the last non-null value while exiting).
 */
export function usePresence<T>(
  value: T | null,
  ref: RefObject<HTMLElement | null>,
  from: Vars,
  to: Vars,
): T | null {
  const [rendered, setRendered] = useState<T | null>(value);

  useEffect(() => {
    if (value !== null) {
      setRendered(value);
      return;
    }
    const el = ref.current;
    if (!el || getWorld().reducedMotion) {
      setRendered(null);
      return;
    }
    const tween = gsap.to(el, {
      ...from,
      duration: 0.35,
      ease: "power2.in",
      onComplete: () => setRendered(null),
    });
    return () => {
      tween.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || value === null) return;
    if (getWorld().reducedMotion) {
      gsap.set(el, to);
      return;
    }
    gsap.fromTo(el, from, { ...to, duration: 0.55, ease: "power3.out", delay: 0.15 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rendered === null, value === null]);

  return rendered;
}
