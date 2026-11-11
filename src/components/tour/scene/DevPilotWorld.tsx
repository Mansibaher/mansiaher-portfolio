"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  type Group,
  type InstancedMesh,
  type Mesh,
  Object3D,
  SRGBColorSpace,
  type Sprite,
  Vector3,
} from "three";
import { glow, palette } from "@/lib/theme";
import { makeMonitorTexture } from "@/components/scene/primitives/textures";
import { Beam, HoloBox, Label, Pad, ZoneRoot, fade, ss, useTier, useZoneFrame } from "./kit";

// Story: repository → job queue + worker → pgvector → query → ranked citations.
const ZONE = 0;
const ACCENT = palette.violet;
const DRUM: [number, number, number] = [5.5, 0, -1];
const RESULTS: [number, number, number][] = [
  [4.4, 6.6, 1.6],
  [7.4, 5.9, 2.2],
  [10.2, 4.8, 2.4],
];

function citationTexture(rank: number) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#07121b";
  ctx.fillRect(0, 0, 512, 320);
  ctx.fillStyle = "#a78bfa";
  ctx.font = "600 30px ui-monospace, monospace";
  ctx.fillText(`#${rank}  file · line range`, 24, 50);
  for (let i = 0; i < 8; i++) {
    const highlighted = i >= 2 && i <= 4;
    if (highlighted) {
      ctx.fillStyle = "rgba(167,139,250,0.2)";
      ctx.fillRect(0, 76 + i * 28, 512, 28);
    }
    ctx.fillStyle = highlighted ? "#e8f6ff" : "#475569";
    ctx.fillRect(24 + (i % 3) * 22, 84 + i * 28, 170 + ((i * 53 + rank * 31) % 210), 10);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export function DevPilotWorld() {
  const tier = useTier();
  const chunkCount = tier === "lite" ? 18 : 48;
  const files = useRef<(Group | null)[]>([]);
  const chunks = useRef<InstancedMesh>(null);
  const jobs = useRef<(Mesh | null)[]>([]);
  const worker = useRef<Mesh>(null);
  const query = useRef<Mesh>(null);
  const beam = useRef<Mesh>(null);
  const results = useRef<(Group | null)[]>([]);
  const labels = useRef<(Sprite | null)[]>([]);

  const code = useMemo(() => makeMonitorTexture("code", 3, ACCENT), []);
  const citations = useMemo(() => RESULTS.map((_, i) => citationTexture(i + 1)), []);
  useEffect(
    () => () => {
      code.dispose();
      citations.forEach((t) => t.dispose());
    },
    [code, citations],
  );

  const stream = useMemo(
    () =>
      new CatmullRomCurve3([
        new Vector3(-5.5, 3, 0),
        new Vector3(-2.6, 3.4, 0.8),
        new Vector3(0.8, 2.6, 0),
        new Vector3(3.2, 3.2, -0.2),
        new Vector3(DRUM[0], 2, DRUM[2]),
      ]),
    [],
  );
  const dummy = useMemo(() => new Object3D(), []);
  const point = useMemo(() => new Vector3(), []);
  const chunkColor = useMemo(() => glow(ACCENT, 2.2), []);
  const beamColor = useMemo(() => glow(palette.ice, 1.05), []);
  const queryColor = useMemo(() => glow(palette.ice, 1.05), []);
  const jobColor = useMemo(() => new Color(palette.cyan).multiplyScalar(0.75), []);
  const workerColor = useMemo(() => glow(ACCENT, 1.8), []);
  const ringColor = useMemo(() => glow(ACCENT, 2), []);
  const camPos = useMemo(() => new Vector3(), []);

  useZoneFrame(ZONE, (s, t) => {
    // Beat 0: the file tree assembles.
    const assemble = ss(s, -1.1, -0.1);
    files.current.forEach((g, i) => {
      if (!g) return;
      const col = i % 3;
      const row = Math.floor(i / 3);
      const k = ss(assemble, i * 0.05, 0.45 + i * 0.05);
      g.position.set(-8 + col * 2.05, 1 + row * 1.35 + (1 - k) * 5 + Math.sin(t * 0.7 + i) * 0.05, -0.8 + col * 0.3);
      g.scale.setScalar(Math.max(0.001, k * (1 - ss(s, 1.2, 1.7))));
      g.visible = s < 1.75;
    });

    // Beat 1: chunks stream through the queue and worker into the index.
    const flow = ss(s, 0.2, 0.8) * (1 - ss(s, 1.7, 2.3));
    const m = chunks.current;
    if (m) {
      m.visible = flow > 0.01;
      for (let i = 0; i < chunkCount; i++) {
        const u = (t * 0.16 + i / chunkCount) % 1;
        stream.getPointAt(u, point);
        dummy.position.copy(point);
        dummy.position.y += Math.sin(i * 7.3) * 0.22;
        dummy.position.z += Math.cos(i * 3.1) * 0.22;
        dummy.rotation.set(u * 9, u * 6, 0);
        dummy.scale.setScalar(flow * Math.min(1, Math.min(u, 1 - u) * 10));
        dummy.updateMatrix();
        m.setMatrixAt(i, dummy.matrix);
      }
      m.instanceMatrix.needsUpdate = true;
    }
    jobs.current.forEach((j, i) => {
      if (!j) return;
      j.position.x = -2.9 + ((t * 0.4 + i / 5) % 1) * 2.7;
      j.scale.setScalar(ss(s, 0, 0.6));
    });
    if (worker.current) {
      worker.current.rotation.set(t * 0.7, t * 1.1, 0);
      worker.current.scale.setScalar(0.6 + ss(s, 0.2, 0.8) * 0.5 + Math.sin(t * 5) * 0.03 * flow);
    }

    // Beat 2: a query beam reaches the index; ranked results rise with citations.
    const ask = ss(s, 1.3, 1.8);
    if (query.current) {
      query.current.scale.setScalar(Math.max(0.001, ask));
      query.current.rotation.set(t, t * 0.7, 0);
    }
    if (beam.current) {
      beam.current.scale.set(1, Math.max(0.001, ask), 1);
    }
    results.current.forEach((g, i) => {
      if (!g) return;
      const k = ss(s, 1.4 + i * 0.1, 1.8 + i * 0.07);
      g.visible = k > 0.01;
      g.position.set(
        DRUM[0] + (RESULTS[i][0] - DRUM[0]) * k,
        2 + (RESULTS[i][1] - 2) * k + Math.sin(t * 0.8 + i) * 0.05,
        DRUM[2] + (RESULTS[i][2] - DRUM[2]) * k,
      );
      g.scale.setScalar(Math.max(0.001, k));
    });

    fade(labels.current[0], s, -0.7, -0.2, 1, 1.4);
    fade(labels.current[1], s, 0.2, 0.7, 1.2, 1.6);
    fade(labels.current[2], s, 0.3, 0.8, 1.2, 1.6);
    fade(labels.current[3], s, 0.5, 1);
    fade(labels.current[4], s, 1.4, 1.9);
  });

  useFrame(({ camera }) => {
    camPos.copy(camera.position);
    results.current.forEach((g) => g?.lookAt(camPos));
  });

  return (
    <ZoneRoot zone={ZONE}>
      <Pad color={ACCENT} />

      {/* The repository */}
      {Array.from({ length: 12 }, (_, i) => (
        <group key={i} ref={(el) => void (files.current[i] = el)}>
          <mesh>
            <planeGeometry args={[1.8, 1.15]} />
            <meshBasicMaterial map={code} toneMapped={false} transparent opacity={0.92} />
          </mesh>
          <HoloBox size={[1.84, 1.19, 0.03]} color={ACCENT} fill={0} strength={1.1} />
        </group>
      ))}
      <Label ref={(el) => void (labels.current[0] = el)} text="public GitHub repository" position={[-6, 6.6, 0]} color={palette.ice} />

      {/* Queue and worker */}
      <mesh position={[-1.55, 2.2, 0.6]}>
        <boxGeometry args={[3, 0.04, 0.5]} />
        <meshBasicMaterial color="#17212c" />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} ref={(el) => void (jobs.current[i] = el)} position={[-2, 2.34, 0.6]}>
          <boxGeometry args={[0.32, 0.22, 0.34]} />
          <meshBasicMaterial color={jobColor} toneMapped={false} />
        </mesh>
      ))}
      <Label ref={(el) => void (labels.current[1] = el)} text="job queue" position={[-1.5, 1.55, 0.8]} color={palette.cyan} />
      <HoloBox size={[1.8, 1.8, 1.8]} color={ACCENT} position={[0.8, 2.6, 0]} />
      <mesh ref={worker} position={[0.8, 2.6, 0]}>
        <octahedronGeometry args={[0.55, 0]} />
        <meshBasicMaterial color={workerColor} toneMapped={false} wireframe />
      </mesh>
      <Label ref={(el) => void (labels.current[2] = el)} text="worker" position={[0.8, 4, 0]} color={palette.ice} />

      <instancedMesh ref={chunks} args={[undefined, undefined, chunkCount]} frustumCulled={false}>
        <boxGeometry args={[0.16, 0.1, 0.03]} />
        <meshBasicMaterial color={chunkColor} toneMapped={false} />
      </instancedMesh>

      {/* The index */}
      <group position={DRUM}>
        <mesh position-y={1.6}>
          <cylinderGeometry args={[1.5, 1.5, 3.2, 6, 1, true]} />
          <meshBasicMaterial color={ACCENT} transparent opacity={0.07} side={2} depthWrite={false} />
        </mesh>
        {[0.2, 1.2, 2.2, 3.2].map((y) => (
          <mesh key={y} position-y={y} rotation-x={Math.PI / 2}>
            <torusGeometry args={[1.5, 0.03, 4, 6]} />
            <meshBasicMaterial color={ringColor} toneMapped={false} />
          </mesh>
        ))}
      </group>
      <Label ref={(el) => void (labels.current[3] = el)} text="Postgres + pgvector" position={[DRUM[0], 0.3, DRUM[2] + 2.2]} color={palette.ice} />

      {/* Query */}
      <mesh ref={query} position={[9.4, 6.5, 4.6]}>
        <octahedronGeometry args={[0.22, 0]} />
        <meshBasicMaterial color={queryColor} toneMapped={false} />
      </mesh>
      <Beam ref={beam} from={[9.4, 6.5, 4.6]} to={[DRUM[0], 2.8, DRUM[2]]} color={beamColor} />
      <Label ref={(el) => void (labels.current[4] = el)} text="your question" position={[9.4, 7.2, 4.6]} color="#ffffff" />

      {RESULTS.map((_, i) => (
        <group key={i} ref={(el) => void (results.current[i] = el)}>
          <mesh>
            <planeGeometry args={[2.7, 1.7]} />
            <meshBasicMaterial map={citations[i]} toneMapped={false} side={2} />
          </mesh>
        </group>
      ))}
    </ZoneRoot>
  );
}
