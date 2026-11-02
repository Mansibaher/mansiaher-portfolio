"use client";

import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { palette } from "@/lib/theme";
import { motionScale } from "@/lib/motion";
import { Character, type Look } from "./Character";
import { makeMonitorTexture, type MonitorKind } from "./textures";

export const DESK_TOP = 0.5;

interface WorkstationProps {
  position?: [number, number, number];
  rotation?: number;
  seed?: number;
  look: Look;
  accent?: string;
  screen?: MonitorKind;
  /** Adds a second monitor angled to the side. */
  dual?: boolean;
  /** Leave the chair empty (no character). */
  empty?: boolean;
  desk?: "wood" | "lab";
}

/**
 * Desk + chair + monitor + seated developer.
 * Local frame: desk at origin, screen faces +z, the person sits on the +z side.
 */
export function Workstation({
  position = [0, 0, 0],
  rotation = 0,
  seed = 1,
  look,
  accent = palette.cyan,
  screen = "code",
  dual = false,
  empty = false,
  desk = "wood",
}: WorkstationProps) {
  return (
    <group position={position} rotation-y={rotation}>
      <Desk variant={desk} />
      <Monitor position={[dual ? -0.17 : 0, DESK_TOP, -0.1]} seed={seed} accent={accent} kind={screen} />
      {dual && (
        <Monitor
          position={[0.29, DESK_TOP, -0.05]}
          rotationY={-0.45}
          seed={seed + 11}
          accent={accent}
          kind={screen === "code" ? "chart" : "code"}
          small
        />
      )}
      {/* Keyboard + mouse */}
      <mesh position={[0, DESK_TOP + 0.01, 0.13]} castShadow>
        <boxGeometry args={[0.3, 0.014, 0.09]} />
        <meshStandardMaterial color={palette.furnitureLight} roughness={0.5} />
      </mesh>
      <mesh position={[0.22, DESK_TOP + 0.01, 0.14]}>
        <boxGeometry args={[0.04, 0.014, 0.06]} />
        <meshStandardMaterial color={palette.furnitureLight} roughness={0.5} />
      </mesh>
      {/* Mug */}
      <mesh position={[-0.35, DESK_TOP + 0.035, 0.1]} castShadow>
        <cylinderGeometry args={[0.028, 0.026, 0.065, 12]} />
        <meshStandardMaterial color={palette.white} roughness={0.4} />
      </mesh>
      <Chair position={[0, 0, 0.45]} />
      {!empty && (
        <Character pose="typing" position={[0, 0, 0.42]} rotation={[0, Math.PI, 0]} phase={seed * 1.7} look={look} />
      )}
    </group>
  );
}

function Desk({ variant }: { variant: "wood" | "lab" }) {
  const top = variant === "lab" ? palette.labWhite : palette.furnitureLight;
  return (
    <group>
      <mesh position={[0, DESK_TOP - 0.02, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.92, 0.04, 0.5]} />
        <meshStandardMaterial color={top} roughness={variant === "lab" ? 0.4 : 0.6} />
      </mesh>
      {[
        [-0.42, -0.21],
        [0.42, -0.21],
        [-0.42, 0.21],
        [0.42, 0.21],
      ].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, (DESK_TOP - 0.04) / 2, z]} castShadow>
          <boxGeometry args={[0.03, DESK_TOP - 0.04, 0.03]} />
          <meshStandardMaterial color={palette.furniture} roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
}

export function Chair({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return (
    <group position={position} rotation-y={rotation}>
      <mesh position={[0, 0.3, 0]} castShadow>
        <boxGeometry args={[0.3, 0.05, 0.28]} />
        <meshStandardMaterial color={palette.furniture} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.52, 0.15]} castShadow>
        <boxGeometry args={[0.28, 0.36, 0.04]} />
        <meshStandardMaterial color={palette.furniture} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.28, 8]} />
        <meshStandardMaterial color={palette.metal} />
      </mesh>
      <mesh position={[0, 0.015, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 0.03, 16]} />
        <meshStandardMaterial color={palette.furniture} />
      </mesh>
    </group>
  );
}

export function Monitor({
  position,
  rotationY = 0,
  seed,
  accent,
  kind = "code",
  small = false,
}: {
  position: [number, number, number];
  rotationY?: number;
  seed: number;
  accent: string;
  kind?: MonitorKind;
  small?: boolean;
}) {
  const texture = useMemo(() => makeMonitorTexture(kind, seed, accent), [kind, seed, accent]);
  useEffect(() => () => texture.dispose(), [texture]);

  const w = small ? 0.32 : 0.48;
  const h = small ? 0.21 : 0.29;
  const scrolls = kind === "code" || kind === "chart" || kind === "chat";
  const speed = 0.02 + (seed % 5) * 0.006;

  useFrame((_, dt) => {
    if (scrolls) texture.offset.y = (texture.offset.y + dt * speed * motionScale()) % 1;
  });

  return (
    <group position={position} rotation-y={rotationY}>
      <mesh position={[0, 0.05, -0.01]}>
        <boxGeometry args={[0.03, 0.1, 0.03]} />
        <meshStandardMaterial color={palette.furniture} />
      </mesh>
      <mesh position={[0, 0.005, -0.01]}>
        <boxGeometry args={[0.13, 0.01, 0.08]} />
        <meshStandardMaterial color={palette.furniture} />
      </mesh>
      <mesh position={[0, 0.1 + h / 2, 0]} castShadow>
        <boxGeometry args={[w + 0.025, h + 0.025, 0.022]} />
        <meshStandardMaterial color="#0b0f14" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.1 + h / 2, 0.0115]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  );
}
