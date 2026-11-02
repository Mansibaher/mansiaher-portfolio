"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CatmullRomCurve3, type Group, Vector3 } from "three";
import { motionScale } from "@/lib/motion";
import { Character, type Look } from "./Character";

/**
 * A character that strolls a closed loop of waypoints, pausing at each one
 * (to "check" something) before moving on.
 */
export function Walker({
  path,
  look,
  speed = 0.45,
  pause = 2.5,
  phase = 0,
}: {
  path: [number, number][];
  look: Look;
  /** World units per second. */
  speed?: number;
  /** Seconds spent at each waypoint. */
  pause?: number;
  phase?: number;
}) {
  const group = useRef<Group>(null);
  const walk = useRef(0);
  const curve = useMemo(
    () => new CatmullRomCurve3(path.map(([x, z]) => new Vector3(x, 0, z)), true, "catmullrom", 0.2),
    [path],
  );
  const length = useMemo(() => curve.getLength(), [curve]);
  const stops = useMemo(() => path.map((_, i) => i / path.length), [path]);

  const start = Math.floor(phase) % stops.length;
  const state = useRef({ u: stops[start], wait: pause * 0.5, next: (start + 1) % stops.length });
  const p = useMemo(() => new Vector3(), []);
  const t = useMemo(() => new Vector3(), []);

  useFrame((_, dt) => {
    const m = motionScale();
    const s = state.current;
    const g = group.current;
    if (!g) return;
    if (m === 0) {
      walk.current = 0;
    } else if (s.wait > 0) {
      s.wait -= dt;
      walk.current += (0 - walk.current) * Math.min(1, dt * 8);
    } else {
      walk.current += (1 - walk.current) * Math.min(1, dt * 5);
      const target = stops[s.next % stops.length] || 1;
      s.u += (dt * speed) / length;
      const reached = s.next % stops.length === 0 ? s.u >= 1 : s.u >= target;
      if (reached) {
        s.u = target % 1;
        s.next = (s.next + 1) % stops.length;
        s.wait = pause;
      }
    }
    curve.getPointAt(s.u % 1, p);
    curve.getTangentAt(s.u % 1, t);
    g.position.copy(p);
    if (walk.current > 0.05) {
      const yaw = Math.atan2(t.x, t.z);
      let d = yaw - g.rotation.y;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      g.rotation.y += d * Math.min(1, dt * 6);
    }
  });

  return (
    <group ref={group}>
      <Character pose="walking" look={look} walkRef={walk} phase={phase} />
    </group>
  );
}
