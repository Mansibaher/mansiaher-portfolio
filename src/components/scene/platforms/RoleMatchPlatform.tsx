"use client";

import type { Project } from "@/data/types";
import { accentColor, glow, palette } from "@/lib/theme";
import { ProjectPlatform } from "../ProjectPlatform";
import { ShowcaseScreen } from "../ShowcaseScreen";
import { Workstation } from "../primitives/Workstation";
import { ServerRack } from "../primitives/ServerRack";
import { Character } from "../primitives/Character";
import { Database, Pedestal, Plant, Spin } from "../primitives/Props";
import { cast } from "./cast";

/** People reading résumés beside a ranked list of matches. */
export function RoleMatchPlatform({ project, position }: { project: Project; position: [number, number] }) {
  const accent = accentColor[project.accent];
  return (
    <ProjectPlatform project={project} position={position}>
      <ServerRack position={[-2.9, 0, -1.95]} seed={27} />
      <Database position={[-2.25, 0, -1.98]} color={accent} />

      <Workstation position={[-1.9, 0, 0.35]} seed={52} look={cast.priya} screen="docs" accent={accent} />
      <Workstation position={[-0.6, 0, 0.35]} seed={55} look={cast.theo} screen="docs" accent={accent} dual />

      <Pedestal position={[2.2, 0, 1.35]} color={accent} radius={0.42} />
      <Spin position={[2.2, 0.95, 1.35]} speed={0.2}>
        <Ranking accent={accent} />
      </Spin>

      <ShowcaseScreen project={project} image="/media/stills/rolematch-evidence.jpg" position={[1.4, 1.3, -1.95]} />
      <Character pose="pointing" position={[0.7, 0, -1.2]} rotation={[0, Math.PI - 0.3, 0]} look={cast.maya} phase={2.4} />
      <Character pose="tablet" position={[1.2, 0, 1.6]} rotation={[0, Math.PI / 2, 0]} look={cast.omar} phase={0.6} />
      <Plant position={[-3.05, 0, 2.05]} />
    </ProjectPlatform>
  );
}

/** Bars from best match to worst, the first one lit. */
function Ranking({ accent }: { accent: string }) {
  return (
    <group>
      {[0.8, 0.64, 0.5, 0.36].map((w, i) => (
        <mesh key={w} position={[w / 2 - 0.4, 0.33 - i * 0.2, 0]}>
          <boxGeometry args={[w, 0.12, 0.12]} />
          <meshBasicMaterial color={i === 0 ? glow(accent, 2) : palette.metal} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}
