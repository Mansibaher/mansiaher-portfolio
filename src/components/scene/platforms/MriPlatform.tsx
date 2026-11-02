"use client";

import { useEffect, useMemo } from "react";
import { CanvasTexture, SRGBColorSpace } from "three";
import type { Project } from "@/data/types";
import { accentColor, glow, palette } from "@/lib/theme";
import { ProjectPlatform } from "../ProjectPlatform";
import { ShowcaseScreen } from "../ShowcaseScreen";
import { Workstation } from "../primitives/Workstation";
import { Character } from "../primitives/Character";
import { Counter, Pedestal, Plant, Spin, StatusLed } from "../primitives/Props";
import { brainSlice } from "../primitives/textures";
import { cast } from "./cast";

export function MriPlatform({ project, position }: { project: Project; position: [number, number] }) {
  const accent = accentColor[project.accent];
  return (
    <ProjectPlatform project={project} position={position}>
      <Scanner position={[-2.45, 0, -1.55]} accent={accent} />
      <Lightbox position={[-0.45, 0, -2.2]} />

      <Workstation position={[-0.7, 0, 0.45]} seed={41} look={cast.drMei} screen="scan" accent={accent} desk="lab" dual />
      <Workstation position={[0.75, 0, 0.45]} seed={44} look={cast.drBen} screen="scan" accent={accent} desk="lab" />

      <ShowcaseScreen
        project={project}
        preview="mri"
        label="Synthetic illustration · not clinical"
        position={[1.75, 1.25, -1.95]}
      />

      <Pedestal position={[2.35, 0, 1.45]} color={accent} radius={0.34} />
      <Spin position={[2.35, 0.95, 1.45]} speed={0.22}>
        <GradCamHologram />
      </Spin>

      <Character pose="pointing" position={[-0.45, 0, -1.5]} rotation={[0, Math.PI, 0]} look={cast.drIfe} phase={2.2} />
      <Character pose="tablet" position={[-1.45, 0, -0.75]} rotation={[0, -Math.PI / 2 - 0.3, 0]} look={cast.drAnya} phase={0.8} />

      <Counter position={[-3.0, 0, 1.55]} size={[0.8, 0.45, 0.4]} color={palette.labWhite} top={palette.ice} />
      <StatusLed position={[-3.2, 0.5, 1.55]} color={palette.green} rate={0.4} />
      <Plant position={[-1.9, 0, 2.1]} scale={0.85} />
    </ProjectPlatform>
  );
}

function Scanner({ position, accent }: { position: [number, number, number]; accent: string }) {
  const ringGlow = useMemo(() => glow(accent, 1.8), [accent]);
  return (
    <group position={position}>
      {/* Housing: chunky ring standing on a base, bore along z */}
      <mesh position-y={0.62} castShadow>
        <torusGeometry args={[0.42, 0.2, 18, 40]} />
        <meshStandardMaterial color={palette.labWhite} roughness={0.35} />
      </mesh>
      <mesh position-y={0.62}>
        <torusGeometry args={[0.235, 0.012, 8, 40]} />
        <meshBasicMaterial color={ringGlow} toneMapped={false} />
      </mesh>
      <mesh position-y={0.2} castShadow>
        <boxGeometry args={[0.9, 0.4, 0.42]} />
        <meshStandardMaterial color={palette.labWhite} roughness={0.4} />
      </mesh>
      {/* Patient table */}
      <mesh position={[0, 0.42, 0.55]} castShadow>
        <boxGeometry args={[0.26, 0.05, 1.05]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.2, 0.75]} castShadow>
        <boxGeometry args={[0.18, 0.4, 0.3]} />
        <meshStandardMaterial color={palette.metal} roughness={0.5} />
      </mesh>
      <StatusLed position={[0.3, 0.3, 0.215]} color={accent} rate={0.5} />
    </group>
  );
}

function useScanTexture(seed: number, heat: boolean, size = 256, transparent = false) {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const ctx = c.getContext("2d")!;
    if (!transparent) {
      ctx.fillStyle = "#020406";
      ctx.fillRect(0, 0, size, size);
    }
    brainSlice(ctx, size / 2, size / 2, size * 0.42, seed, heat);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    return t;
  }, [seed, heat, size, transparent]);
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

function Lightbox({ position }: { position: [number, number, number] }) {
  const a = useScanTexture(5, false);
  const b = useScanTexture(8, true);
  const c = useScanTexture(13, false);
  const tiles = [a, b, c, c, a, b];
  return (
    <group position={position}>
      <mesh position={[0, 0.85, 0]} castShadow>
        <boxGeometry args={[1.5, 0.82, 0.05]} />
        <meshStandardMaterial color="#141c25" roughness={0.5} />
      </mesh>
      {tiles.map((t, i) => (
        <mesh key={i} position={[-0.47 + (i % 3) * 0.47, 1.03 - Math.floor(i / 3) * 0.37, 0.028]}>
          <planeGeometry args={[0.42, 0.32]} />
          <meshBasicMaterial map={t} toneMapped={false} />
        </mesh>
      ))}
      {[-0.6, 0.6].map((x) => (
        <mesh key={x} position={[x, 0.22, 0]}>
          <boxGeometry args={[0.04, 0.44, 0.04]} />
          <meshStandardMaterial color={palette.metal} />
        </mesh>
      ))}
    </group>
  );
}

/** Stack of floating slices with a heatmap: the model's evidence, visualised. */
function GradCamHologram() {
  const plain = useScanTexture(21, false, 192, true);
  const heat = useScanTexture(21, true, 192, true);
  return (
    <group>
      {[-0.18, 0, 0.18].map((y, i) => (
        <mesh key={y} position-y={y} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[0.62, 0.62]} />
          <meshBasicMaterial
            map={i === 1 ? heat : plain}
            transparent
            opacity={i === 1 ? 0.95 : 0.4}
            depthWrite={false}
            side={2}
            toneMapped={false}
          />
        </mesh>
      ))}
      <mesh>
        <cylinderGeometry args={[0.36, 0.36, 0.5, 32, 1, true]} />
        <meshBasicMaterial color={glow(palette.ice, 0.5)} transparent opacity={0.08} depthWrite={false} side={2} />
      </mesh>
    </group>
  );
}
