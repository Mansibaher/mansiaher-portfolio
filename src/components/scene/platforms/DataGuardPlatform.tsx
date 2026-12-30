"use client";

import type { Project } from "@/data/types";
import { accentColor, palette } from "@/lib/theme";
import { ProjectPlatform } from "../ProjectPlatform";
import { ShowcaseScreen } from "../ShowcaseScreen";
import { Workstation } from "../primitives/Workstation";
import { ServerRack } from "../primitives/ServerRack";
import { CarrierBot } from "../primitives/CarrierBot";
import { Character } from "../primitives/Character";
import { Counter, Database, Plant } from "../primitives/Props";
import { cast } from "./cast";

// From the racks, past the desks, to the quarantine shelf and back.
const BOT_PATH: [number, number][] = [
  [-1.9, -1.2],
  [0.4, -1.2],
  [0.6, 1.0],
  [2.0, 1.0],
  [0.6, 1.0],
  [0.4, -1.2],
];

/** Servers and a database on one side, and a shelf of quarantined rows on the other. */
export function DataGuardPlatform({ project, position }: { project: Project; position: [number, number] }) {
  const accent = accentColor[project.accent];
  return (
    <ProjectPlatform project={project} position={position}>
      <ServerRack position={[-2.95, 0, -1.95]} seed={12} />
      <ServerRack position={[-2.3, 0, -1.95]} seed={15} />
      <ServerRack position={[-1.65, 0, -1.95]} seed={21} />
      <Database position={[-0.95, 0, -1.98]} color={accent} />

      <Workstation position={[-2.1, 0, 0.3]} seed={33} look={cast.omar} screen="chart" accent={accent} dual />
      <Workstation position={[-0.8, 0, 0.3]} seed={36} look={cast.lena} accent={accent} />

      <Shelf position={[2.1, 0, 1.75]} />
      <Character pose="tablet" position={[1.15, 0, 1.75]} rotation={[0, Math.PI / 2, 0]} look={cast.sam} phase={1.4} />

      <ShowcaseScreen project={project} image="/media/dataguard-demo-poster.jpg" position={[1.5, 1.3, -1.95]} />
      <CarrierBot path={BOT_PATH} accent={palette.amber} />
      <Plant position={[-3.1, 0, 2.05]} scale={0.85} />
    </ProjectPlatform>
  );
}

/** Quarantined rows in amber, and one that has been corrected. */
function Shelf({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <Counter position={[0, 0, 0]} size={[1.5, 0.45, 0.5]} />
      {[-0.52, -0.18, 0.18, 0.52].map((x, i) => (
        <mesh key={x} position={[x, 0.56, 0]} castShadow>
          <boxGeometry args={[0.24, 0.2, 0.24]} />
          <meshStandardMaterial color={i === 2 ? palette.cyan : palette.amber} emissive={i === 2 ? palette.cyan : palette.amber} emissiveIntensity={0.35} roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}
