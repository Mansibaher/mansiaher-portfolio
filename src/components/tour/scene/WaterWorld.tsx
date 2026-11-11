"use client";

import { useEffect, useMemo, useRef } from "react";
import { AdditiveBlending, BoxGeometry, Color, CylinderGeometry, type InstancedMesh, type Mesh, Object3D, Quaternion, type Sprite, Vector3 } from "three";
import { glow, palette } from "@/lib/theme";
import { Label, Pad, ZoneRoot, fade, ss, useTier, useZoneFrame } from "./kit";

// Story: the network draws in, sensors report residuals, the leak path lights up.
const ZONE = 1;
const PIPE_Y = 0.4;

const NODES: [number, number][] = [
  [-9, -4], [-5, -5], [-1, -4.5], [3, -5], [7, -4],
  [-8, 0], [-4, -0.5], [0, 0.5], [4, -0.5], [8, 0.5],
  [-9, 4.5], [-5, 4], [-1, 5], [3, 4], [7, 5],
];
const EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [1, 6], [2, 7], [3, 8], [4, 9],
  [5, 6], [6, 7], [7, 8], [8, 9],
  [5, 10], [6, 11], [7, 12], [8, 13], [9, 14],
  [10, 11], [11, 12], [12, 13], [13, 14],
];
// The illustrative leak sits halfway along edge 8–13.
const LEAK = new Vector3((NODES[8][0] + NODES[13][0]) / 2, PIPE_Y, (NODES[8][1] + NODES[13][1]) / 2);
// Route the evidence takes from the source to the leak.
const PATH = new Set(
  [[0, 1], [1, 2], [2, 7], [7, 8], [8, 13]].map(([a, b]) => EDGES.findIndex((e) => e[0] === a && e[1] === b)),
);

/** Hops from each node to the leak; residuals shrink with distance. */
const HOPS = (() => {
  const dist = NODES.map(() => Infinity);
  dist[8] = 0;
  dist[13] = 0;
  const queue = [8, 13];
  while (queue.length) {
    const u = queue.shift()!;
    for (const [a, b] of EDGES) {
      const v = a === u ? b : b === u ? a : -1;
      if (v >= 0 && dist[v] === Infinity) {
        dist[v] = dist[u] + 1;
        queue.push(v);
      }
    }
  }
  return dist;
})();

export function WaterWorld() {
  const tier = useTier();
  const pulsesPerEdge = tier === "lite" ? 1 : 3;
  const shells = useRef<InstancedMesh>(null);
  const cores = useRef<InstancedMesh>(null);
  const pulses = useRef<InstancedMesh>(null);
  const bars = useRef<InstancedMesh>(null);
  const caps = useRef<InstancedMesh>(null);
  const ring = useRef<Mesh>(null);
  const shaft = useRef<Mesh>(null);
  const drops = useRef<InstancedMesh>(null);
  const labels = useRef<(Sprite | null)[]>([]);

  const unit = useMemo(() => {
    const g = new CylinderGeometry(1, 1, 1, 8, 1, true);
    g.translate(0, 0.5, 0);
    return g;
  }, []);
  const barGeometry = useMemo(() => new BoxGeometry(1, 1, 1).translate(0, 0.5, 0), []);
  const shaftGeometry = useMemo(() => new CylinderGeometry(0.03, 0.26, 14, 6, 1, true).translate(0, 7, 0), []);
  useEffect(
    () => () => {
      unit.dispose();
      barGeometry.dispose();
      shaftGeometry.dispose();
    },
    [unit, barGeometry, shaftGeometry],
  );

  const edges = useMemo(() => {
    const up = new Vector3(0, 1, 0);
    return EDGES.map(([a, b]) => {
      const from = new Vector3(NODES[a][0], PIPE_Y, NODES[a][1]);
      const to = new Vector3(NODES[b][0], PIPE_Y, NODES[b][1]);
      const dir = to.clone().sub(from);
      const len = dir.length();
      return { from, to, len, q: new Quaternion().setFromUnitVectors(up, dir.normalize()) };
    });
  }, []);

  const dummy = useMemo(() => new Object3D(), []);
  const tmp = useMemo(() => new Color(), []);
  const water = useMemo(() => new Color(palette.water), []);
  const cyan = useMemo(() => glow(palette.cyan, 1.5), []);
  const barCool = useMemo(() => new Color(palette.cyan).multiplyScalar(0.55), []);
  const barHot = useMemo(() => new Color(palette.amber), []);
  const amber = useMemo(() => glow(palette.amber, 1.25), []);
  const nodeColor = useMemo(() => new Color(palette.ice), []);
  const towerColor = useMemo(() => glow(palette.water, 1.4), []);

  useZoneFrame(ZONE, (s, t) => {
    const reveal = ss(s, -1.2, 0.1);
    const found = ss(s, 1.2, 1.9);

    edges.forEach((e, i) => {
      const k = ss(reveal, (i / edges.length) * 0.7, (i / edges.length) * 0.7 + 0.3);
      dummy.position.copy(e.from);
      dummy.quaternion.copy(e.q);
      dummy.scale.set(0.14, Math.max(0.001, e.len * k), 0.14);
      dummy.updateMatrix();
      shells.current?.setMatrixAt(i, dummy.matrix);
      dummy.scale.set(0.05, Math.max(0.001, e.len * k), 0.05);
      dummy.updateMatrix();
      cores.current?.setMatrixAt(i, dummy.matrix);
      cores.current?.setColorAt(i, tmp.copy(water).lerp(amber, PATH.has(i) ? found : 0));
    });
    if (shells.current) shells.current.instanceMatrix.needsUpdate = true;
    if (cores.current) {
      cores.current.instanceMatrix.needsUpdate = true;
      if (cores.current.instanceColor) cores.current.instanceColor.needsUpdate = true;
    }

    // Pressure pulses travelling along the pipes.
    if (pulses.current) {
      dummy.quaternion.identity();
      let n = 0;
      edges.forEach((e, i) => {
        for (let p = 0; p < pulsesPerEdge; p++) {
          const u = (t * 0.32 + p / pulsesPerEdge + i * 0.17) % 1;
          dummy.position.lerpVectors(e.from, e.to, u);
          dummy.scale.setScalar(reveal > 0.2 ? 1 : 0.001);
          dummy.updateMatrix();
          pulses.current!.setMatrixAt(n, dummy.matrix);
          pulses.current!.setColorAt(n, PATH.has(i) && found > 0.5 ? amber : cyan);
          n++;
        }
      });
      pulses.current.instanceMatrix.needsUpdate = true;
      if (pulses.current.instanceColor) pulses.current.instanceColor.needsUpdate = true;
    }

    // Residual bars rise at each sensor: taller closer to the leak.
    const read = ss(s, 0.2, 0.9);
    NODES.forEach(([x, z], i) => {
      const residual = Math.exp(-HOPS[i] * 0.62);
      const h = Math.max(0.001, read * residual * 5.2 * (1 + Math.sin(t * 2.2 + i) * 0.03));
      dummy.quaternion.identity();
      dummy.position.set(x, PIPE_Y, z);
      dummy.scale.set(0.09, h, 0.09);
      dummy.updateMatrix();
      bars.current?.setMatrixAt(i, dummy.matrix);
      bars.current?.setColorAt(i, tmp.copy(barCool).lerp(barHot, residual * residual));
      dummy.position.set(x, PIPE_Y + h, z);
      dummy.scale.setScalar(Math.max(0.001, reveal));
      dummy.updateMatrix();
      caps.current?.setMatrixAt(i, dummy.matrix);
    });
    if (bars.current) {
      bars.current.instanceMatrix.needsUpdate = true;
      bars.current.visible = read > 0.01;
      if (bars.current.instanceColor) bars.current.instanceColor.needsUpdate = true;
    }
    if (caps.current) caps.current.instanceMatrix.needsUpdate = true;

    // The located leak: expanding ring, light shaft and spray.
    if (ring.current) {
      const p = (t * 0.7) % 1;
      ring.current.scale.setScalar((0.5 + p * 2.4) * found);
      (ring.current.material as { opacity: number }).opacity = (1 - p) * found;
    }
    if (shaft.current) {
      shaft.current.scale.set(1, Math.max(0.001, found), 1);
      shaft.current.visible = found > 0.01;
    }
    if (drops.current) {
      drops.current.visible = found > 0.01;
      dummy.quaternion.identity();
      for (let i = 0; i < 14; i++) {
        const p = (t * 0.9 + i / 14) % 1;
        const a = i * 2.4;
        dummy.position.set(LEAK.x + Math.cos(a) * p * 0.8, PIPE_Y + p * 1.3 - p * p * 1.5, LEAK.z + Math.sin(a) * p * 0.8);
        dummy.scale.setScalar(found);
        dummy.updateMatrix();
        drops.current.setMatrixAt(i, dummy.matrix);
      }
      drops.current.instanceMatrix.needsUpdate = true;
    }

    fade(labels.current[0], s, -0.4, 0);
    fade(labels.current[1], s, 0.3, 0.8);
    fade(labels.current[2], s, 1.3, 1.9);
  });

  const pulseCount = EDGES.length * pulsesPerEdge;
  return (
    <ZoneRoot zone={ZONE}>
      <Pad color={palette.cyan} radius={14} />

      <instancedMesh ref={shells} args={[unit, undefined, EDGES.length]} frustumCulled={false}>
        <meshBasicMaterial color={palette.ice} transparent opacity={0.12} depthWrite={false} side={2} />
      </instancedMesh>
      <instancedMesh ref={cores} args={[unit, undefined, EDGES.length]} frustumCulled={false}>
        <meshBasicMaterial toneMapped={false} transparent opacity={0.85} />
      </instancedMesh>
      <instancedMesh ref={pulses} args={[undefined, undefined, pulseCount]} frustumCulled={false}>
        <sphereGeometry args={[0.075, 8, 6]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>

      {/* Sensor residual bars + node caps */}
      <instancedMesh ref={bars} args={[barGeometry, undefined, NODES.length]} frustumCulled={false}>
        <meshBasicMaterial toneMapped={false} transparent opacity={0.8} />
      </instancedMesh>
      <instancedMesh ref={caps} args={[undefined, undefined, NODES.length]} frustumCulled={false}>
        <octahedronGeometry args={[0.22, 0]} />
        <meshBasicMaterial color={nodeColor} toneMapped={false} />
      </instancedMesh>

      {/* Reservoir */}
      <group position={[NODES[0][0] - 1.6, 0, NODES[0][1] - 0.8]}>
        <mesh position-y={1.8}>
          <cylinderGeometry args={[1.3, 1.3, 4.2, 6, 1, true]} />
          <meshBasicMaterial color={palette.ice} transparent opacity={0.1} side={2} depthWrite={false} />
        </mesh>
        <mesh position-y={1.3}>
          <cylinderGeometry args={[1.18, 1.18, 3, 6]} />
          <meshBasicMaterial color={palette.water} transparent opacity={0.34} depthWrite={false} />
        </mesh>
        {[-0.3, 3.9].map((y) => (
          <mesh key={y} position-y={y} rotation-x={Math.PI / 2}>
            <torusGeometry args={[1.3, 0.04, 4, 6]} />
            <meshBasicMaterial color={towerColor} toneMapped={false} />
          </mesh>
        ))}
      </group>

      {/* Located leak */}
      <mesh ref={ring} position={[LEAK.x, 0.05, LEAK.z]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.46, 0.56, 6]} />
        <meshBasicMaterial color={amber} toneMapped={false} transparent depthWrite={false} blending={AdditiveBlending} />
      </mesh>
      <mesh ref={shaft} geometry={shaftGeometry} position={[LEAK.x, 0, LEAK.z]}>
        <meshBasicMaterial color={palette.amber} transparent opacity={0.3} depthWrite={false} blending={AdditiveBlending} side={2} />
      </mesh>
      <instancedMesh ref={drops} args={[undefined, undefined, 14]} frustumCulled={false}>
        <sphereGeometry args={[0.05, 6, 5]} />
        <meshBasicMaterial color={water} toneMapped={false} />
      </instancedMesh>

      <Label ref={(el) => void (labels.current[0] = el)} text="simulated network" position={[2, 2.2, -6.4]} color={palette.ice} />
      <Label ref={(el) => void (labels.current[1] = el)} text="ΔP at each sensor" position={[LEAK.x - 5, 5.4, LEAK.z - 2]} color={palette.cyan} />
      <Label ref={(el) => void (labels.current[2] = el)} text="likely leak · illustrative" position={[LEAK.x + 0.4, 2.4, LEAK.z + 2.2]} color={palette.amber} />
    </ZoneRoot>
  );
}
