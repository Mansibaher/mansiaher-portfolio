"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import type { Group, MeshBasicMaterial } from "three";
import type { Project } from "@/data/types";
import { accentColor, glow, palette } from "@/lib/theme";
import { actions, useWorld } from "@/lib/store";
import { motionScale } from "@/lib/motion";
import { makePreviewTexture, type PreviewKind } from "./primitives/textures";

/**
 * Floating holographic screen showing the project preview.
 * When the platform is focused, clicking it opens the demo overlay.
 */
export function ShowcaseScreen({
  project,
  preview,
  label,
  position,
  rotationY = 0,
  width = 2.2,
}: {
  project: Project;
  preview: PreviewKind;
  /** Honest caption burned into the preview, e.g. "Illustrative preview". */
  label: string;
  position: [number, number, number];
  rotationY?: number;
  width?: number;
}) {
  const accent = accentColor[project.accent];
  const height = width * (9 / 16);
  const texture = useMemo(
    () => makePreviewTexture(preview, project.title, accent, label),
    [preview, project.title, accent, label],
  );
  useEffect(() => () => texture.dispose(), [texture]);

  const focused = useWorld((s) => s.focusedId === project.id);
  const [hovered, setHovered] = useState(false);
  const frame = useRef<MeshBasicMaterial>(null);
  const screen = useRef<Group>(null);
  const frameHover = useMemo(() => glow(palette.cyan, 1.8), []);
  const frameIdle = useMemo(() => glow(palette.cyan, 0.5), []);

  useEffect(() => {
    if (!focused) setHovered(false);
  }, [focused]);

  useEffect(() => {
    if (!(hovered && focused)) return;
    document.body.style.cursor = "var(--pointer)";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hovered, focused]);

  useFrame(({ clock }) => {
    const m = motionScale();
    if (screen.current) screen.current.position.y = Math.sin(clock.elapsedTime * 0.8 + position[0]) * 0.03 * m;
    // Frame colour is owned here, but the platform dims materials by
    // multiplying `color`; only override while this platform is focused.
    if (frame.current && focused) frame.current.color.copy(hovered ? frameHover : frameIdle);
  });

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (!focused) return; // let the platform handle focusing
    e.stopPropagation();
    actions.openDemo();
  };

  return (
    <group position={position} rotation-y={rotationY}>
      {/* Projector base */}
      <mesh position={[0, -position[1] + 0.04, 0]} castShadow>
        <boxGeometry args={[width * 0.5, 0.08, 0.22]} />
        <meshStandardMaterial color={palette.furniture} roughness={0.5} />
      </mesh>
      <mesh position={[0, -position[1] + 0.085, 0]}>
        <boxGeometry args={[width * 0.44, 0.01, 0.04]} />
        <meshBasicMaterial color={glow(palette.cyan, 2)} toneMapped={false} />
      </mesh>
      <group ref={screen}>
        <mesh
          onClick={onClick}
          onPointerOver={(e) => {
            if (!focused) return;
            e.stopPropagation();
            setHovered(true);
          }}
          onPointerOut={() => setHovered(false)}
        >
          <planeGeometry args={[width, height]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0, -0.01]}>
          <planeGeometry args={[width + 0.06, height + 0.06]} />
          <meshBasicMaterial ref={frame} color={frameIdle} toneMapped={false} />
        </mesh>
      </group>
      <pointLight position={[0, 0, 0.7]} color={palette.cyan} intensity={1.1} distance={3} decay={2} />
    </group>
  );
}
