"use client";

import { createContext, forwardRef, type ReactNode, useContext, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  AdditiveBlending,
  BoxGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  EdgesGeometry,
  type Group,
  type Mesh,
  Quaternion,
  SRGBColorSpace,
  type Sprite,
  Vector3,
} from "three";
import { TOUR_ZONES, ZONE_START } from "@/data/tour";
import { glow } from "@/lib/theme";
import { flight } from "../flight";
import { CENTERS } from "./path";

// Small toolkit shared by the four zone worlds.

export type Tier = "full" | "lite";
export const TierContext = createContext<Tier>("full");
export const useTier = () => useContext(TierContext);

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** Smoothstep from a to b. */
export const ss = (x: number, a: number, b: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Story position within a zone: -1 at its title, 0 at the first beat, and
 * beats.length at its debrief. Skips the callback when the zone is far away.
 */
export function useZoneFrame(zone: number, cb: (s: number, t: number, dt: number) => void) {
  const last = TOUR_ZONES[zone].beats.length;
  useFrame((state, dt) => {
    const s = flight.j - ZONE_START[zone] - 1;
    if (s < -2.6 || s > last + 1.6) return;
    cb(s, state.clock.elapsedTime, dt);
  });
}

/** Positions a zone in the world and hides it entirely while it's far away. */
export function ZoneRoot({ zone, children }: { zone: number; children: ReactNode }) {
  const ref = useRef<Group>(null);
  const last = TOUR_ZONES[zone].beats.length;
  useFrame(() => {
    const s = flight.j - ZONE_START[zone] - 1;
    if (ref.current) ref.current.visible = s > -2.6 && s < last + 1.6;
  });
  return (
    <group ref={ref} position={CENTERS[zone + 1]}>
      {children}
    </group>
  );
}

/** Dark translucent body with glowing edges, the tour's holographic look. */
export function HoloBox({
  size,
  color,
  position,
  rotation,
  fill = 0.28,
  strength = 1.6,
}: {
  size: [number, number, number];
  color: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  fill?: number;
  strength?: number;
}) {
  const edges = useMemo(() => new EdgesGeometry(new BoxGeometry(...size)), [size]);
  useEffect(() => () => edges.dispose(), [edges]);
  const line = useMemo(() => glow(color, strength), [color, strength]);
  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={size} />
        <meshBasicMaterial color="#071018" transparent opacity={fill} depthWrite={false} />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={line} toneMapped={false} />
      </lineSegments>
    </group>
  );
}

/** Glowing hexagon ring on the floor marking a zone's landing pad. */
export function Pad({ color, radius = 12 }: { color: string; radius?: number }) {
  const ring = useMemo(() => new Color(color).multiplyScalar(0.8), [color]);
  return (
    <group position-y={-0.45}>
      <mesh rotation-x={-Math.PI / 2}>
        <ringGeometry args={[radius - 0.06, radius, 6]} />
        <meshBasicMaterial color={ring} toneMapped={false} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2}>
        <circleGeometry args={[radius, 6]} />
        <meshBasicMaterial color={color} transparent opacity={0.035} depthWrite={false} blending={AdditiveBlending} />
      </mesh>
    </group>
  );
}

/** Text drawn to a canvas. Decorative: the same facts are always in the page text. */
export const Label = forwardRef<
  Sprite,
  { text: string; position?: [number, number, number]; color?: string; size?: number; opacity?: number }
>(function Label({ text, position, color = "#e8f6ff", size = 0.42, opacity = 1 }, ref) {
  const { texture, aspect } = useMemo(() => {
    const c = document.createElement("canvas");
    const ctx = c.getContext("2d")!;
    const font = "600 44px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
    ctx.font = font;
    const w = Math.ceil(ctx.measureText(text).width) + 48;
    c.width = w;
    c.height = 76;
    ctx.font = font;
    ctx.fillStyle = "rgba(5,7,10,0.72)";
    ctx.beginPath();
    ctx.roundRect(0, 0, w, 76, 14);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.textBaseline = "middle";
    ctx.fillText(text, 24, 40);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    return { texture: t, aspect: w / 76 };
  }, [text, color]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <sprite ref={ref} position={position} scale={[size * aspect, size, 1]}>
      <spriteMaterial map={texture} transparent opacity={opacity} depthWrite={false} depthTest={false} fog={false} toneMapped={false} />
    </sprite>
  );
});

/** Thin glowing line between two points. Scaling y grows it out from `from`. */
export const Beam = forwardRef<
  Mesh,
  { from: [number, number, number]; to: [number, number, number]; color: Color; radius?: number }
>(function Beam({ from, to, color, radius = 0.018 }, ref) {
  const { geometry, quaternion } = useMemo(() => {
    const dir = new Vector3(...to).sub(new Vector3(...from));
    const length = dir.length();
    const g = new CylinderGeometry(radius, radius, length, 5);
    g.translate(0, length / 2, 0);
    return { geometry: g, quaternion: new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir.normalize()) };
  }, [from, to, radius]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh ref={ref} geometry={geometry} position={from} quaternion={quaternion}>
      <meshBasicMaterial color={color} toneMapped={false} />
    </mesh>
  );
});

/** Fades a label in over a story range. */
export function fade(sprite: Sprite | null, s: number, a: number, b: number, c = Infinity, d = Infinity) {
  if (!sprite) return;
  const o = ss(s, a, b) * (c === Infinity ? 1 : 1 - ss(s, c, d));
  sprite.material.opacity = o;
  sprite.visible = o > 0.01;
}
