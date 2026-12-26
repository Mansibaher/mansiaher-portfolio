"use client";

import { type ReactNode, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { CatmullRomCurve3, Color, type Group, type Mesh, Vector3 } from "three";
import { glow, palette } from "@/lib/theme";
import { motionScale } from "@/lib/motion";
import { Bloom } from "@/components/scene/Bloom";

export type ModelId = "rack" | "lens" | "pipes" | "brain" | "ranking";

const dark = { color: "#46566a", roughness: 0.5, metalness: 0.3, emissive: "#12283a", emissiveIntensity: 0.9 } as const;
const G = (hex: string, s = 2.2) => glow(hex, s);

/** Turns slowly, and leans toward the pointer. */
function Turntable({ children }: { children: ReactNode }) {
  const g = useRef<Group>(null);
  useFrame(({ pointer }, dt) => {
    if (!g.current) return;
    g.current.rotation.y += dt * 0.45 * motionScale();
    g.current.rotation.x += (pointer.y * 0.25 - g.current.rotation.x) * Math.min(1, dt * 4);
  });
  return <group ref={g}>{children}</group>;
}

/** DataGuard: a rack of shelves with status lights on both faces, and a lit amber "quarantine" crate. */
function Rack() {
  const shelves = [0, 1, 2, 3, 4, 5, 6];
  return (
    <group position={[0, -0.1, 0]} scale={0.85}>
      <mesh>
        <boxGeometry args={[1.5, 2.6, 1.1]} />
        <meshStandardMaterial {...dark} />
      </mesh>
      {shelves.map((i) => {
        const y = 1.05 - i * 0.34;
        return [0.56, -0.56].map((z) => (
          <group key={`${i}${z}`} position={[0, y, z]}>
            <mesh>
              <boxGeometry args={[1.3, 0.24, 0.04]} />
              <meshStandardMaterial color="#1a2430" roughness={0.6} />
            </mesh>
            {[0, 1, 2, 3].map((k) => (
              <mesh key={k} position={[-0.45 + k * 0.17, 0, 0.03 * Math.sign(z)]}>
                <boxGeometry args={[0.09, 0.09, 0.03]} />
                <meshBasicMaterial color={(i * 3 + k) % 7 === 0 ? G(palette.amber) : G(palette.cyan, 2.4)} toneMapped={false} />
              </mesh>
            ))}
          </group>
        ));
      })}
      <mesh position={[1.35, -1.1, 0.2]}>
        <boxGeometry args={[0.5, 0.4, 0.5]} />
        <meshStandardMaterial {...dark} />
      </mesh>
      <mesh position={[1.35, -0.8, 0.2]}>
        <boxGeometry args={[0.28, 0.2, 0.28]} />
        <meshBasicMaterial color={G(palette.amber)} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** DevPilot: a magnifying lens over floating lines of code. */
function Lens() {
  const lines = useMemo(() => [0.9, 0.6, 1.2, 0.75, 1.05, 0.5, 0.95], []);
  return (
    <group position={[0, 0, 0]}>
      <mesh>
        <torusGeometry args={[1.05, 0.09, 20, 64]} />
        <meshBasicMaterial color={G(palette.violet)} toneMapped={false} />
      </mesh>
      <mesh>
        <circleGeometry args={[1.0, 48]} />
        <meshBasicMaterial color="#6d5bd0" transparent opacity={0.16} />
      </mesh>
      <mesh position={[0.95, -0.95, 0]} rotation={[0, 0, Math.PI / 4]}>
        <capsuleGeometry args={[0.1, 0.9, 8, 16]} />
        <meshStandardMaterial {...dark} />
      </mesh>
      {lines.map((w, i) => (
        <mesh key={i} position={[(w - 1.2) / 2 - 0.1, 0.62 - i * 0.2, 0.02]}>
          <boxGeometry args={[w, 0.07, 0.04]} />
          <meshBasicMaterial color={i === 3 ? G(palette.cyan) : "#8fa3b8"} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/** Water leak: a pipe network with sensors and one pulsing leak. */
function Pipes() {
  const leak = useRef<Mesh>(null);
  const nodes = useMemo(
    () => [new Vector3(-1.6, 0.9, 0), new Vector3(-0.5, 0.9, 0), new Vector3(0.7, 0.9, 0), new Vector3(-0.5, -0.1, 0), new Vector3(0.7, -0.1, 0), new Vector3(0.7, -1.1, 0), new Vector3(1.7, -0.1, 0)],
    [],
  );
  const links: [number, number][] = [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4], [4, 5], [4, 6]];
  useFrame(({ clock }) => {
    if (leak.current) leak.current.scale.setScalar(1 + 0.35 * Math.sin(clock.elapsedTime * 4) * motionScale());
  });
  return (
    <group scale={1.15}>
      {links.map(([a, b], i) => {
        const p = new CatmullRomCurve3([nodes[a], nodes[b]]);
        return (
          <mesh key={i}>
            <tubeGeometry args={[p, 2, 0.08, 10, false]} />
            <meshStandardMaterial color={palette.water} roughness={0.4} metalness={0.3} emissive={new Color(palette.water)} emissiveIntensity={0.25} />
          </mesh>
        );
      })}
      {nodes.map((n, i) => (
        <mesh key={i} position={n} ref={i === 4 ? leak : undefined}>
          <sphereGeometry args={[i === 4 ? 0.2 : 0.14, 20, 20]} />
          <meshBasicMaterial color={i === 4 ? G(palette.red, 2.6) : G(palette.green, 1.8)} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/** Brain MRI: two lobes with a scan plane sweeping through them. */
function Brain() {
  const scan = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (scan.current) scan.current.position.y = Math.sin(clock.elapsedTime * 1.1 * motionScale()) * 0.85;
  });
  return (
    <group>
      {[-0.62, 0.62].map((x) => (
        <mesh key={x} position={[x, 0, 0]} scale={[0.95, 0.85, 1.15]}>
          <icosahedronGeometry args={[0.9, 3]} />
          <meshStandardMaterial color="#d9a0b8" roughness={0.6} flatShading wireframe={false} emissive="#3a1626" emissiveIntensity={0.5} />
        </mesh>
      ))}
      <mesh position={[0.5, 0.25, 0.75]}>
        <sphereGeometry args={[0.16, 16, 16]} />
        <meshBasicMaterial color={G(palette.amber, 2.6)} toneMapped={false} />
      </mesh>
      <mesh ref={scan} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.45, 1.52, 64]} />
        <meshBasicMaterial color={G(palette.amber)} toneMapped={false} side={2} />
      </mesh>
    </group>
  );
}

/** RoleMatch: ranked bars, the best match lit. */
function Ranking() {
  const bars = [1.9, 1.55, 1.25, 0.95, 0.65];
  return (
    <group>
      {bars.map((w, i) => (
        <mesh key={i} position={[w / 2 - 1.05, 0.95 - i * 0.48, 0]}>
          <boxGeometry args={[w, 0.3, 0.3]} />
          {i === 0 ? <meshBasicMaterial color={G(palette.violet)} toneMapped={false} /> : <meshStandardMaterial {...dark} />}
        </mesh>
      ))}
      <mesh position={[1.1, 0.95, 0.25]}>
        <octahedronGeometry args={[0.18]} />
        <meshBasicMaterial color={G(palette.green, 2.4)} toneMapped={false} />
      </mesh>
    </group>
  );
}

const MODELS: Record<ModelId, () => ReactNode> = {
  rack: () => <Rack />,
  lens: () => <Lens />,
  pipes: () => <Pipes />,
  brain: () => <Brain />,
  ranking: () => <Ranking />,
};

export default function ModelCanvas({ model, active, bloom }: { model: ModelId; active: boolean; bloom: boolean }) {
  return (
    <Canvas frameloop={active ? "always" : "never"} dpr={[1, 1.6]} camera={{ position: [0, 0.4, 5.2], fov: 38 }} aria-hidden>
      <ambientLight intensity={0.55} color="#9fb7c8" />
      <directionalLight position={[4, 6, 5]} intensity={1.6} color={palette.white} />
      <directionalLight position={[-5, 2, -4]} intensity={0.7} color={palette.cyan} />
      <Turntable key={model}>{MODELS[model]()}</Turntable>
      {bloom && <Bloom strength={0.7} radius={0.5} threshold={1} />}
    </Canvas>
  );
}
