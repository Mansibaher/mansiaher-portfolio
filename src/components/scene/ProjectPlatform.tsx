"use client";

import { type ReactNode, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  BoxGeometry,
  Color,
  EdgesGeometry,
  type Group,
  type Light,
  type LineBasicMaterial,
  type Material,
  type Object3D,
  Vector3,
} from "three";
import type { Project } from "@/data/types";
import { accentColor, glow, palette } from "@/lib/theme";
import { actions, useWorld } from "@/lib/store";
import { motionScale, noRaycast } from "@/lib/motion";
import { labelElements } from "@/lib/labels";
import { GlowPool } from "./IsoGrid";

interface ProjectPlatformProps {
  project: Project;
  position: [number, number];
  size?: [number, number]; // width (x), depth (z)
  children: ReactNode;
}

export const THICKNESS = 0.32;
const DIM_FLOOR = 0.22; // brightness of non-focused platforms

type Tinted = Material & { color: Color; userData: { base?: Color } };

/**
 * Generic floating platform: hover, click-to-focus, label anchoring, and
 * dimming while another platform is focused. Each project supplies its own
 * miniature interior as children.
 */
export function ProjectPlatform({ project, position, size = [7, 5], children }: ProjectPlatformProps) {
  const [w, d] = size;
  const group = useRef<Group>(null);
  const edge = useRef<LineBasicMaterial>(null);

  const hovered = useWorld((s) => s.hoveredId === project.id);
  const focused = useWorld((s) => s.focusedId === project.id);
  const otherFocused = useWorld((s) => s.focusedId !== null && s.focusedId !== project.id);
  const accent = accentColor[project.accent];

  const edges = useMemo(() => new EdgesGeometry(new BoxGeometry(w, THICKNESS, d)), [w, d]);
  const inset = useMemo(() => new EdgesGeometry(new BoxGeometry(w - 0.5, d - 0.5, 0)), [w, d]);
  useEffect(
    () => () => {
      edges.dispose();
      inset.dispose();
    },
    [edges, inset],
  );

  useEffect(() => {
    if (!hovered) return;
    document.body.style.cursor = focused ? "" : "var(--pointer)";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hovered, focused]);

  // --- Dimming -------------------------------------------------------------
  // Multiplies every material colour (and light intensity) toward black.
  // Cheap: no shader recompiles, no transparency sorting.
  const dim = useRef({ value: 0, applied: 0 });
  const tinted = useRef<{ mats: Tinted[]; lights: { l: Light; base: number }[] } | null>(null);

  const collect = (root: Object3D) => {
    const mats = new Set<Tinted>();
    const lights: { l: Light; base: number }[] = [];
    root.traverse((o) => {
      const node = o as Object3D & { material?: Material | Material[]; isLight?: boolean };
      if (node.isLight) {
        const l = o as Light;
        l.userData.base ??= l.intensity;
        lights.push({ l, base: l.userData.base });
      }
      const list = Array.isArray(node.material) ? node.material : node.material ? [node.material] : [];
      for (const m of list) {
        const t = m as Tinted;
        if (t.color instanceof Color) {
          t.userData.base ??= t.color.clone();
          mats.add(t);
        }
      }
    });
    tinted.current = { mats: [...mats], lights };
  };

  const lift = useRef(0);
  const anchor = useMemo(() => new Vector3(), []);
  const edgeHover = useMemo(() => glow(palette.cyan, 1.6), []);
  const edgeIdle = useMemo(() => new Color(palette.cyan).multiplyScalar(0.55), []);
  const insetColor = useMemo(() => new Color(palette.cyan).multiplyScalar(0.16), []);
  const stripColor = useMemo(() => glow(accent, 2), [accent]);

  useFrame(({ clock, camera, size: viewport }) => {
    const m = motionScale();
    const g = group.current;
    if (!g) return;

    const target = hovered && !focused ? 0.12 : 0;
    lift.current += (target - lift.current) * 0.1;
    g.position.y = lift.current + Math.sin(clock.elapsedTime * 0.6 + position[0]) * 0.05 * m;

    // Dim when another platform is focused (hovering brightens it a little).
    const dimTarget = otherFocused ? (hovered ? 0.55 : 1) : 0;
    const dv = dim.current;
    dv.value += (dimTarget - dv.value) * (m ? 0.07 : 1);
    if (dv.value < 0.001) dv.value = 0;
    if (dv.value !== dv.applied) {
      // Re-collect at the start of each dim so late-mounted meshes are included.
      if (!tinted.current || dv.applied === 0) collect(g);
      const k = 1 - (1 - DIM_FLOOR) * dv.value;
      for (const mat of tinted.current!.mats) mat.color.copy(mat.userData.base!).multiplyScalar(k);
      for (const { l, base } of tinted.current!.lights) l.intensity = base * k;
      dv.applied = dv.value;
    }

    if (edge.current) {
      edge.current.color.copy(hovered || focused ? edgeHover : edgeIdle);
      if (dv.value > 0) edge.current.color.multiplyScalar(1 - 0.7 * dv.value);
    }

    // Pin the DOM label to the platform's front corner.
    const label = labelElements.get(project.id);
    if (label) {
      anchor.set(w / 2 - 0.1, -THICKNESS, d / 2 + 0.1);
      g.localToWorld(anchor).project(camera);
      const x = ((anchor.x + 1) / 2) * viewport.width;
      const y = ((1 - anchor.y) / 2) * viewport.height;
      label.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, 14px)`;
    }
  });

  return (
    <group position={[position[0], 0, position[1]]}>
      <GlowPool
        size={Math.max(w, d) * 2.2}
        color={palette.cyan}
        strength={focused || hovered ? 0.24 : otherFocused ? 0.03 : 0.12}
      />

      <group
        ref={group}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (!focused) actions.hover(project.id);
        }}
        onPointerOut={() => actions.hover(null)}
        onClick={(e) => {
          if (focused) return; // let interactive children (the screen) handle it
          e.stopPropagation();
          actions.focus(project.id);
        }}
      >
        {/* Slab */}
        <mesh position={[0, -THICKNESS / 2, 0]} receiveShadow castShadow>
          <boxGeometry args={[w, THICKNESS, d]} />
          <meshStandardMaterial color={palette.platform} roughness={0.85} metalness={0.15} />
        </mesh>
        {/* Top surface, slightly lighter */}
        <mesh rotation-x={-Math.PI / 2} position-y={0.001} receiveShadow>
          <planeGeometry args={[w - 0.06, d - 0.06]} />
          <meshStandardMaterial color={palette.platformTop} roughness={0.9} />
        </mesh>
        <GlowPool size={Math.min(w, d) * 1.5} color={palette.cyan} strength={otherFocused ? 0.015 : 0.06} y={0.003} />
        {/* Faint inset border on the floor */}
        <lineSegments geometry={inset} position-y={0.004} rotation-x={-Math.PI / 2} raycast={noRaycast}>
          <lineBasicMaterial color={insetColor} />
        </lineSegments>
        {/* Glowing edges */}
        <lineSegments geometry={edges} position={[0, -THICKNESS / 2, 0]} raycast={noRaycast}>
          <lineBasicMaterial ref={edge} color={edgeIdle} toneMapped={false} />
        </lineSegments>
        {/* Accent strip on the front edge */}
        <mesh position={[0, -THICKNESS + 0.05, d / 2 + 0.002]}>
          <planeGeometry args={[w * 0.3, 0.02]} />
          <meshBasicMaterial color={stripColor} toneMapped={false} />
        </mesh>

        {children}
      </group>
    </group>
  );
}
