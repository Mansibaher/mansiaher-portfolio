import { getWorld } from "./store";

/** 0 when the visitor prefers reduced motion, 1 otherwise. Read inside useFrame. */
export function motionScale() {
  return getWorld().reducedMotion ? 0 : 1;
}

/** Deterministic pseudo-random generator so scenes look identical on every load. */
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Pass as `raycast` to keep decorative objects from intercepting pointer events. */
export const noRaycast = () => null;
