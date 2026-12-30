"use client";

import { Sparkles } from "@react-three/drei";
import type { Project } from "@/data/types";
import { accentColor, palette } from "@/lib/theme";
import { useWorld } from "@/lib/store";
import { noRaycast } from "@/lib/motion";
import { ProjectPlatform } from "../ProjectPlatform";
import { ShowcaseScreen } from "../ShowcaseScreen";
import { Workstation } from "../primitives/Workstation";
import { ServerRack } from "../primitives/ServerRack";
import { CarrierBot } from "../primitives/CarrierBot";
import { Character } from "../primitives/Character";
import { Walker } from "../primitives/Walker";
import { Database, Plant } from "../primitives/Props";
import { cast } from "./cast";

// Robot route: server rack → behind the desks → right side → front → back.
const BOT_PATH: [number, number][] = [
  [-1.6, -1.15],
  [0.55, -1.15],
  [0.75, 1.75],
  [-2.9, 1.75],
  [-2.9, -0.9],
];

// An engineer who checks on the servers, then wanders back to the team.
const WALK_PATH: [number, number][] = [
  [-1.65, -1.45],
  [0.25, -0.8],
  [0.35, 1.25],
  [1.35, 1.95],
  [0.3, -0.2],
];

/** Miniature software-engineering studio: the API team, its servers and the job worker. */
export function DevPilotPlatform({ project, position }: { project: Project; position: [number, number] }) {
  const accent = accentColor[project.accent];
  const reducedMotion = useWorld((s) => s.reducedMotion);

  return (
    <ProjectPlatform project={project} position={position}>
      <Workstation position={[-2.0, 0, 0.2]} seed={2} look={cast.maya} />
      <Workstation position={[-0.8, 0, 0.2]} seed={5} look={cast.theo} accent={accent} dual />
      <Workstation position={[2.1, 0, 0.9]} rotation={Math.PI / 2} seed={9} look={cast.priya} accent={accent} />

      {/* Server corner: API, worker and Postgres */}
      <ServerRack position={[-2.85, 0, -1.95]} seed={4} />
      <ServerRack position={[-2.2, 0, -1.95]} seed={8} />
      <Database position={[-1.5, 0, -1.98]} color={accent} />

      <ShowcaseScreen
        project={project}
        preview="devpilot"
        label="Illustrative preview · sample data"
        position={[1.5, 1.25, -1.95]}
      />
      <Character pose="pointing" position={[1.05, 0, -1.2]} rotation={[0, Math.PI - 0.3, 0]} look={cast.sam} phase={3} />

      <Walker path={WALK_PATH} look={cast.kai} phase={1} />
      <Plant position={[3.05, 0, 2.05]} />
      <Plant position={[-3.1, 0, 2.1]} scale={0.8} />

      <CarrierBot path={BOT_PATH} accent={palette.cyan} />

      {!reducedMotion && (
        <Sparkles
          count={22}
          scale={[6.5, 2, 4.5]}
          position={[0, 1.2, 0]}
          size={1.4}
          speed={0.25}
          opacity={0.45}
          color={palette.cyan}
          raycast={noRaycast}
        />
      )}
    </ProjectPlatform>
  );
}
