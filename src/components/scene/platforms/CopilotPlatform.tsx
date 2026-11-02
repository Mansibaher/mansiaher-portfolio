"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  BoxGeometry,
  BufferGeometry,
  EdgesGeometry,
  Color,
  Float32BufferAttribute,
  type Group,
  type InstancedMesh,
  type LineSegments,
  type Mesh,
  Object3D,
  Vector3,
} from "three";
import type { Project } from "@/data/types";
import { accentColor, glow, palette } from "@/lib/theme";
import { motionScale, seeded } from "@/lib/motion";
import { ProjectPlatform } from "../ProjectPlatform";
import { ShowcaseScreen } from "../ShowcaseScreen";
import { Workstation } from "../primitives/Workstation";
import { Character } from "../primitives/Character";
import { Walker } from "../primitives/Walker";
import { Pedestal, Plant, Spin } from "../primitives/Props";
import { makeDocTexture } from "../primitives/textures";
import { cast } from "./cast";

const INGEST: [number, number, number] = [-1.15, 0, -0.25];
const VECTOR: [number, number, number] = [-0.05, 0, -1.4];

export function CopilotPlatform({ project, position }: { project: Project; position: [number, number] }) {
  const accent = accentColor[project.accent];
  return (
    <ProjectPlatform project={project} position={position}>
      <Bookshelf position={[-2.7, 0, -2.05]} seed={1} />
      <Bookshelf position={[-1.6, 0, -2.05]} seed={2} />

      <IngestionStation position={INGEST} accent={accent} />
      <FloatingDocs />
      <ChunkStream accent={accent} />

      <Pedestal position={VECTOR} color={accent} radius={0.38} />
      <VectorSpace position={[VECTOR[0], 0.85, VECTOR[2]]} accent={accent} />

      <Pedestal position={[-2.35, 0, 1.15]} color={accent} radius={0.32} />
      <Spin position={[-2.35, 1.0, 1.15]} speed={0.18}>
        <KnowledgeGraph accent={accent} />
      </Spin>

      <Workstation position={[0.95, 0, 0.55]} seed={31} look={cast.priya} accent={accent} screen="chat" dual />
      <Workstation position={[2.35, 0, 1.1]} rotation={Math.PI / 2} seed={33} look={cast.theo} accent={accent} screen="docs" />

      <ShowcaseScreen
        project={project}
        preview="copilot"
        label="Illustrative preview · sample data"
        position={[1.75, 1.25, -1.95]}
      />

      <Character pose="tablet" position={[-1.15, 0, 0.55]} rotation={[0, Math.PI, 0]} look={cast.maya} phase={1.5} />
      <Character pose="pointing" position={[-1.45, 0, 1.75]} rotation={[0, -2.2, 0]} look={cast.sam} phase={4} />
      <Walker
        path={[
          [-2.75, -1.45],
          [-1.95, -0.75],
          [-3.0, 0.15],
        ]}
        look={cast.omar}
        speed={0.3}
        pause={2.8}
      />
      <Plant position={[3.05, 0, -0.6]} scale={0.9} />
    </ProjectPlatform>
  );
}

function Bookshelf({ position, seed }: { position: [number, number, number]; seed: number }) {
  const books = useRef<InstancedMesh>(null);
  const W = 0.95;
  const H = 1.1;
  const D = 0.3;
  const data = useMemo(() => {
    const rand = seeded(seed * 17);
    const tones = ["#334155", "#475569", "#1e3a4a", "#64748b", "#a16207", "#78716c", "#0e7490"];
    const out: { x: number; y: number; h: number; w: number; c: string }[] = [];
    for (let shelf = 0; shelf < 3; shelf++) {
      let x = -W / 2 + 0.06;
      while (x < W / 2 - 0.1) {
        const w = 0.04 + rand() * 0.035;
        const h = 0.18 + rand() * 0.1;
        if (rand() > 0.12) out.push({ x: x + w / 2, y: 0.08 + shelf * 0.34 + h / 2, h, w, c: tones[Math.floor(rand() * tones.length)] });
        x += w + 0.008;
      }
    }
    return out;
  }, [seed]);

  useEffect(() => {
    const mesh = books.current;
    if (!mesh) return;
    const o = new Object3D();
    const c = new Color();
    data.forEach((b, i) => {
      o.position.set(b.x, b.y, 0.02);
      o.scale.set(b.w, b.h, 0.22);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
      mesh.setColorAt(i, c.set(b.c));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [data]);

  return (
    <group position={position}>
      {/* Frame */}
      <mesh position={[0, H / 2, -D / 2 + 0.01]} castShadow>
        <boxGeometry args={[W, H, 0.02]} />
        <meshStandardMaterial color={palette.furniture} />
      </mesh>
      {[-W / 2, W / 2].map((x) => (
        <mesh key={x} position={[x, H / 2, 0]} castShadow>
          <boxGeometry args={[0.03, H, D]} />
          <meshStandardMaterial color={palette.furnitureLight} />
        </mesh>
      ))}
      {[0, 1, 2, 3].map((s) => (
        <mesh key={s} position={[0, 0.06 + s * 0.34, 0]} receiveShadow>
          <boxGeometry args={[W, 0.025, D]} />
          <meshStandardMaterial color={palette.furnitureLight} />
        </mesh>
      ))}
      <instancedMesh ref={books} args={[undefined, undefined, data.length]} castShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.8} />
      </instancedMesh>
    </group>
  );
}

function IngestionStation({ position, accent }: { position: [number, number, number]; accent: string }) {
  const slot = useRef<Mesh>(null);
  const slotColor = useMemo(() => glow(accent, 2.2), [accent]);
  useFrame(({ clock }) => {
    if (slot.current) slot.current.scale.x = 1 + Math.sin(clock.elapsedTime * 3) * 0.06 * motionScale();
  });
  return (
    <group position={position}>
      <mesh position-y={0.3} castShadow receiveShadow>
        <boxGeometry args={[0.75, 0.6, 0.55]} />
        <meshStandardMaterial color="#1a2430" roughness={0.45} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.6, -0.05]} castShadow>
        <boxGeometry args={[0.55, 0.06, 0.3]} />
        <meshStandardMaterial color={palette.metal} roughness={0.4} />
      </mesh>
      <mesh ref={slot} position={[0, 0.635, -0.05]}>
        <boxGeometry args={[0.4, 0.012, 0.05]} />
        <meshBasicMaterial color={slotColor} toneMapped={false} />
      </mesh>
      {/* Progress strip on the front */}
      <mesh position={[0, 0.3, 0.278]}>
        <planeGeometry args={[0.5, 0.04]} />
        <meshBasicMaterial color={glow(palette.cyan, 1.6)} toneMapped={false} />
      </mesh>
      {/* Output chute toward the vector store */}
      <mesh position={[0.32, 0.4, -0.3]} rotation-z={-0.4}>
        <boxGeometry args={[0.2, 0.08, 0.16]} />
        <meshStandardMaterial color={palette.metal} />
      </mesh>
    </group>
  );
}

/** Documents drift off the shelves and into the ingestion slot. */
function FloatingDocs() {
  const COUNT = 5;
  const textures = useMemo(() => Array.from({ length: COUNT }, (_, i) => makeDocTexture(i + 3)), []);
  useEffect(() => () => textures.forEach((t) => t.dispose()), [textures]);
  const refs = useRef<(Group | null)[]>([]);
  const from = useMemo(() => new Vector3(-2.15, 1.25, -1.8), []);
  const to = useMemo(() => new Vector3(INGEST[0], 0.68, INGEST[2] - 0.05), []);

  useFrame(({ clock }) => {
    const m = motionScale();
    const t = clock.elapsedTime * 0.12;
    refs.current.forEach((g, i) => {
      if (!g) return;
      const p = m ? (t + i / COUNT) % 1 : (i + 0.5) / COUNT;
      g.position.lerpVectors(from, to, p);
      g.position.y += Math.sin(p * Math.PI) * 0.45;
      g.position.x += Math.sin(p * Math.PI * 2 + i) * 0.15;
      g.rotation.set(-0.3 + p * -0.9, Math.sin(p * 4 + i) * 0.6, 0.15);
      g.scale.setScalar(p > 0.85 ? Math.max(0.05, (1 - p) / 0.15) : Math.min(1, p / 0.08));
    });
  });

  return (
    <group>
      {textures.map((tex, i) => (
        <group key={i} ref={(el) => void (refs.current[i] = el)}>
          <mesh>
            <planeGeometry args={[0.22, 0.29]} />
            <meshBasicMaterial map={tex} side={2} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Small glowing chunks travel from the station into the vector space. */
function ChunkStream({ accent }: { accent: string }) {
  const mesh = useRef<InstancedMesh>(null);
  const COUNT = 10;
  const dummy = useMemo(() => new Object3D(), []);
  const color = useMemo(() => glow(accent, 2.4), [accent]);
  const a = useMemo(() => new Vector3(INGEST[0] + 0.45, 0.48, INGEST[2] - 0.35), []);
  const b = useMemo(() => new Vector3(VECTOR[0], 0.85, VECTOR[2]), []);

  useFrame(({ clock }) => {
    const m = mesh.current;
    if (!m) return;
    const t = clock.elapsedTime * 0.3 * (motionScale() || 0);
    for (let i = 0; i < COUNT; i++) {
      const p = (t + i / COUNT) % 1;
      dummy.position.lerpVectors(a, b, p);
      dummy.position.y += Math.sin(p * Math.PI) * 0.25;
      dummy.rotation.set(p * 6, p * 4, 0);
      dummy.scale.setScalar(p > 0.9 ? (1 - p) * 10 : 1);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, COUNT]}>
      <boxGeometry args={[0.05, 0.05, 0.05]} />
      <meshBasicMaterial color={color} toneMapped={false} />
    </instancedMesh>
  );
}

/** Glass cube of embedding points with a query linking to its nearest neighbours. */
function VectorSpace({ position, accent }: { position: [number, number, number]; accent: string }) {
  const S = 0.85;
  const group = useRef<Group>(null);
  const beams = useRef<LineSegments>(null);
  const points = useMemo(() => {
    const rand = seeded(42);
    // Three loose clusters, like topics in an embedding space.
    const centers = [
      [-0.2, 0.15, -0.15],
      [0.2, -0.15, 0.1],
      [0.05, 0.2, 0.22],
    ];
    return Array.from({ length: 54 }, (_, i) => {
      const c = centers[i % 3];
      return new Vector3(c[0] + (rand() - 0.5) * 0.3, c[1] + (rand() - 0.5) * 0.3, c[2] + (rand() - 0.5) * 0.3);
    });
  }, []);
  const query = useMemo(() => new Vector3(0.12, -0.05, 0.12), []);
  const frame = useMemo(() => new EdgesGeometry(new BoxGeometry(S, S, S)), []);
  useEffect(() => () => frame.dispose(), [frame]);
  const nearest = useMemo(
    () => [...points].sort((p, q) => p.distanceTo(query) - q.distanceTo(query)).slice(0, 4),
    [points, query],
  );

  const pointMesh = useRef<InstancedMesh>(null);
  useEffect(() => {
    const m = pointMesh.current;
    if (!m) return;
    const o = new Object3D();
    const c = new Color();
    const near = new Set(nearest);
    points.forEach((p, i) => {
      o.position.copy(p);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, near.has(p) ? glow(accent, 2.6) : c.set("#7dd3fc").multiplyScalar(0.9));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [points, nearest, accent]);

  const beamGeo = useMemo(() => {
    const g = new BufferGeometry();
    const arr: number[] = [];
    nearest.forEach((p) => arr.push(query.x, query.y, query.z, p.x, p.y, p.z));
    g.setAttribute("position", new Float32BufferAttribute(arr, 3));
    return g;
  }, [nearest, query]);
  useEffect(() => () => beamGeo.dispose(), [beamGeo]);

  useFrame(({ clock }, dt) => {
    const m = motionScale();
    if (group.current) group.current.rotation.y += dt * 0.2 * m;
    if (beams.current) (beams.current.material as { opacity: number }).opacity = 0.45 + Math.sin(clock.elapsedTime * 2.5) * 0.35 * m;
  });

  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[S, S, S]} />
        <meshStandardMaterial color={palette.ice} transparent opacity={0.06} roughness={0} depthWrite={false} />
      </mesh>
      <lineSegments geometry={frame}>
        <lineBasicMaterial color={glow(palette.cyan, 1.2)} toneMapped={false} />
      </lineSegments>
      <group ref={group}>
        <instancedMesh ref={pointMesh} args={[undefined, undefined, points.length]}>
          <sphereGeometry args={[0.018, 8, 6]} />
          <meshBasicMaterial toneMapped={false} />
        </instancedMesh>
        <mesh position={query}>
          <octahedronGeometry args={[0.04, 0]} />
          <meshBasicMaterial color={glow("#ffffff", 2.5)} toneMapped={false} />
        </mesh>
        <lineSegments ref={beams} geometry={beamGeo}>
          <lineBasicMaterial color={glow(accent, 2)} toneMapped={false} transparent opacity={0.6} />
        </lineSegments>
      </group>
    </group>
  );
}

/** Holographic knowledge network: nodes on a sphere linked to near neighbours. */
function KnowledgeGraph({ accent }: { accent: string }) {
  const { nodes, edges } = useMemo(() => {
    const rand = seeded(9);
    const n: Vector3[] = [];
    for (let i = 0; i < 26; i++) {
      // Fibonacci sphere + jitter
      const y = 1 - (i / 25) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = i * 2.399963;
      n.push(new Vector3(Math.cos(th) * r, y, Math.sin(th) * r).multiplyScalar(0.42 + rand() * 0.1));
    }
    const e: number[] = [];
    n.forEach((a, i) => {
      n.forEach((b, j) => {
        if (j > i && a.distanceTo(b) < 0.36) e.push(a.x, a.y, a.z, b.x, b.y, b.z);
      });
    });
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(e, 3));
    return { nodes: n, edges: g };
  }, []);
  useEffect(() => () => edges.dispose(), [edges]);
  const nodeColor = useMemo(() => glow(accent, 1.8), [accent]);
  const hubColor = useMemo(() => glow("#ffffff", 1.5), []);

  return (
    <group>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={glow(palette.cyan, 0.9)} toneMapped={false} transparent opacity={0.7} />
      </lineSegments>
      {nodes.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[i % 7 === 0 ? 0.045 : 0.025, 8, 6]} />
          <meshBasicMaterial color={i % 7 === 0 ? hubColor : nodeColor} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}
