"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { type InstancedMesh, type Mesh, Object3D } from "three";
import type { Project } from "@/data/types";
import { glow, palette } from "@/lib/theme";
import { motionScale } from "@/lib/motion";
import { ProjectPlatform } from "../ProjectPlatform";
import { ShowcaseScreen } from "../ShowcaseScreen";
import { Workstation } from "../primitives/Workstation";
import { Character } from "../primitives/Character";
import { Walker } from "../primitives/Walker";
import { StatusLed } from "../primitives/Props";
import { cast } from "./cast";

// Miniature distribution network (platform-local x, z).
const NODES: [number, number][] = [
  [-2.55, -1.85], // 0 reservoir outlet
  [-1.6, -1.85],
  [-0.2, -1.85],
  [-1.6, -0.6],
  [-0.2, -0.6],
  [1.0, -0.6],
  [-1.6, 0.7],
  [-0.2, 0.7],
  [1.0, 0.7],
];
// Directed edges = flow direction away from the reservoir.
const EDGES: [number, number][] = [
  [0, 1], [1, 2], [1, 3], [2, 4], [3, 4], [4, 5], [3, 6], [4, 7], [6, 7], [7, 8], [5, 8],
];
const LEAK_EDGE = 7; // between nodes 4 and 7
const ALERT_NODES = new Set([4, 7]);
const PIPE_Y = 0.16;
const DOTS_PER_EDGE = 3;

export function WaterLeakPlatform({ project, position }: { project: Project; position: [number, number] }) {
  return (
    <ProjectPlatform project={project} position={position}>
      <Reservoir position={[-3.0, 0, -1.85]} />
      <PipeNetwork />
      <Leak />

      {/* Control desks */}
      <Workstation position={[2.3, 0, 0.35]} rotation={Math.PI / 2} seed={21} look={cast.drAnya} screen="topology" desk="lab" dual />
      <Workstation position={[1.0, 0, 1.75]} seed={23} look={cast.omar} screen="chart" desk="lab" />

      <ShowcaseScreen
        project={project}
        preview="water-leak"
        label="Illustrative preview · sample data"
        position={[1.75, 1.25, -1.95]}
      />

      {/* Field researcher inspecting the suspected leak */}
      <Character pose="tablet" position={[0.45, 0, 0.1]} rotation={[0, -Math.PI / 2, 0]} look={cast.drIfe} phase={2} />
      <Walker
        path={[
          [-2.8, 1.5],
          [0.15, 1.6],
          [-1.3, 2.0],
        ]}
        look={cast.lena}
        speed={0.35}
        pause={3}
      />
    </ProjectPlatform>
  );
}

function PipeNetwork() {
  const dots = useRef<InstancedMesh>(null);
  const dummy = useMemo(() => new Object3D(), []);
  const offsets = useRef(0);
  const shell = useMemo(() => palette.water, []);
  const core = useMemo(() => glow(palette.water, 1.1), []);
  const dotColor = useMemo(() => glow(palette.cyan, 2.6), []);

  useFrame((_, dt) => {
    const mesh = dots.current;
    if (!mesh) return;
    offsets.current = (offsets.current + dt * 0.35 * motionScale()) % 1;
    let i = 0;
    EDGES.forEach(([a, b], e) => {
      const [ax, az] = NODES[a];
      const [bx, bz] = NODES[b];
      for (let k = 0; k < DOTS_PER_EDGE; k++) {
        // Water slows past the leak: fewer particles reach downstream.
        const t = (offsets.current + k / DOTS_PER_EDGE + e * 0.13) % 1;
        dummy.position.set(ax + (bx - ax) * t, PIPE_Y, az + (bz - az) * t);
        const s = e === LEAK_EDGE && t > 0.5 ? 0.6 : 1;
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        mesh.setMatrixAt(i++, dummy.matrix);
      }
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      {EDGES.map(([a, b], i) => {
        const [ax, az] = NODES[a];
        const [bx, bz] = NODES[b];
        const len = Math.hypot(bx - ax, bz - az);
        const yaw = -Math.atan2(bz - az, bx - ax);
        return (
          <group key={i} position={[(ax + bx) / 2, PIPE_Y, (az + bz) / 2]} rotation-y={yaw}>
            <mesh rotation-z={Math.PI / 2}>
              <cylinderGeometry args={[0.06, 0.06, len, 12, 1, true]} />
              <meshStandardMaterial color={shell} transparent opacity={0.22} roughness={0.1} depthWrite={false} side={2} />
            </mesh>
            <mesh rotation-z={Math.PI / 2}>
              <cylinderGeometry args={[0.028, 0.028, len, 8]} />
              <meshBasicMaterial color={core} toneMapped={false} transparent opacity={0.55} />
            </mesh>
            {/* Pipe supports */}
            {[-0.3, 0.3].map((f) => (
              <mesh key={f} position={[f * len, -PIPE_Y / 2, 0]}>
                <boxGeometry args={[0.03, PIPE_Y, 0.08]} />
                <meshStandardMaterial color={palette.metal} />
              </mesh>
            ))}
          </group>
        );
      })}

      {/* Junction sensor nodes */}
      {NODES.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position-y={PIPE_Y}>
            <sphereGeometry args={[0.085, 14, 10]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.3} metalness={0.4} />
          </mesh>
          <mesh position-y={PIPE_Y + 0.14}>
            <cylinderGeometry args={[0.03, 0.04, 0.16, 8]} />
            <meshStandardMaterial color={palette.metal} />
          </mesh>
          <StatusLed
            position={[0, PIPE_Y + 0.25, 0]}
            color={ALERT_NODES.has(i) ? palette.amber : palette.cyan}
            rate={ALERT_NODES.has(i) ? 2.4 : 0.6}
            phase={i}
            size={0.032}
          />
        </group>
      ))}

      <instancedMesh ref={dots} args={[undefined, undefined, EDGES.length * DOTS_PER_EDGE]}>
        <sphereGeometry args={[0.03, 8, 6]} />
        <meshBasicMaterial color={dotColor} toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

function Leak() {
  const [ax, az] = NODES[EDGES[LEAK_EDGE][0]];
  const [bx, bz] = NODES[EDGES[LEAK_EDGE][1]];
  const x = (ax + bx) / 2;
  const z = (az + bz) / 2;
  const ring = useRef<Mesh>(null);
  const drops = useRef<(Mesh | null)[]>([]);
  const amber = useMemo(() => glow(palette.amber, 2.4), []);
  const dropColor = useMemo(() => glow(palette.water, 1.8), []);

  useFrame(({ clock }) => {
    const m = motionScale();
    const t = clock.elapsedTime;
    if (ring.current) {
      const p = m ? (t * 0.6) % 1 : 0.5;
      ring.current.scale.setScalar(0.4 + p * 1.4);
      (ring.current.material as { opacity: number }).opacity = 0.9 * (1 - p);
    }
    drops.current.forEach((d, i) => {
      if (!d) return;
      const p = m ? (t * 1.3 + i / 4) % 1 : 0.3 + i * 0.15;
      const dir = i % 2 ? 1 : -1;
      d.position.set(dir * 0.05 + p * 0.18 * dir, PIPE_Y + 0.05 + p * 0.25 - p * p * 0.4, (i - 1.5) * 0.04);
    });
  });

  return (
    <group position={[x, 0, z]}>
      <mesh ref={ring} rotation-x={-Math.PI / 2} position-y={0.01}>
        <ringGeometry args={[0.18, 0.22, 40]} />
        <meshBasicMaterial color={amber} toneMapped={false} transparent opacity={0.8} depthWrite={false} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.006}>
        <circleGeometry args={[0.28, 32]} />
        <meshStandardMaterial color={palette.water} transparent opacity={0.25} roughness={0.05} depthWrite={false} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} ref={(el) => void (drops.current[i] = el)}>
          <sphereGeometry args={[0.02, 6, 6]} />
          <meshBasicMaterial color={dropColor} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

function Reservoir({ position }: { position: [number, number, number] }) {
  const water = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (water.current) water.current.scale.y = 1 + Math.sin(clock.elapsedTime * 0.4) * 0.03 * motionScale();
  });
  return (
    <group position={position}>
      <mesh position-y={0.42}>
        <cylinderGeometry args={[0.34, 0.34, 0.84, 28, 1, true]} />
        <meshStandardMaterial color={palette.ice} transparent opacity={0.16} roughness={0.05} depthWrite={false} side={2} />
      </mesh>
      <mesh ref={water} position-y={0.3}>
        <cylinderGeometry args={[0.31, 0.31, 0.58, 28]} />
        <meshStandardMaterial color={palette.water} transparent opacity={0.55} roughness={0.1} emissive={palette.water} emissiveIntensity={0.25} />
      </mesh>
      <mesh position-y={0.86}>
        <cylinderGeometry args={[0.36, 0.36, 0.04, 28]} />
        <meshStandardMaterial color={palette.metal} roughness={0.4} metalness={0.5} />
      </mesh>
      <mesh position-y={0.02}>
        <cylinderGeometry args={[0.38, 0.38, 0.04, 28]} />
        <meshStandardMaterial color={palette.metal} roughness={0.4} metalness={0.5} />
      </mesh>
    </group>
  );
}
