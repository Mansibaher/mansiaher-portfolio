"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CanvasTexture, Color, type Group, type InstancedMesh, type Mesh, type MeshBasicMaterial, Object3D, SRGBColorSpace, type Sprite, Vector3 } from "three";
import { glow, palette } from "@/lib/theme";
import { brainSlice } from "@/components/scene/primitives/textures";
import { HoloBox, Label, Pad, ZoneRoot, fade, ss, useTier, useZoneFrame } from "./kit";

// Story: scan → model → Grad-CAM. Every "scan" is a procedural drawing.
const ZONE = 3;
const ACCENT = palette.ice;
const RING = new Vector3(-5, 3.5, 0);
const END = new Vector3(6.5, 3.5, 1);
const PLATES = [
  { x: -0.8, size: 3.4 },
  { x: 0.6, size: 2.8 },
  { x: 2, size: 2.2 },
  { x: 3.2, size: 1.6 },
  { x: 4.2, size: 1 },
];

function sliceTexture(seed: number, size: number, heat: boolean) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#020406";
  ctx.fillRect(0, 0, size, size);
  brainSlice(ctx, size / 2, size / 2, size * 0.42, seed, heat);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export function MriWorld() {
  const tier = useTier();
  const size = tier === "lite" ? 256 : 512;
  const sparkCount = tier === "lite" ? 12 : 36;

  const stack = useRef<(Mesh | null)[]>([]);
  const hero = useRef<Group>(null);
  const heat = useRef<MeshBasicMaterial>(null);
  const plates = useRef<(Mesh | null)[]>([]);
  const sparks = useRef<InstancedMesh>(null);
  const halo = useRef<Mesh>(null);
  const labels = useRef<(Sprite | null)[]>([]);

  const plain = useMemo(() => sliceTexture(21, size, false), [size]);
  const warm = useMemo(() => sliceTexture(21, size, true), [size]);
  const thumbs = useMemo(() => [4, 9, 15].map((n) => sliceTexture(n, 128, false)), []);
  useEffect(
    () => () => {
      plain.dispose();
      warm.dispose();
      thumbs.forEach((t) => t.dispose());
    },
    [plain, warm, thumbs],
  );

  const dummy = useMemo(() => new Object3D(), []);
  const camPos = useMemo(() => new Vector3(), []);
  const idle = useMemo(() => new Color(ACCENT).multiplyScalar(0.16), []);
  const lit = useMemo(() => new Color(ACCENT).multiplyScalar(0.85), []);
  const ringGlow = useMemo(() => glow(ACCENT, 1.3), []);
  const sparkColor = useMemo(() => glow(palette.cyan, 2.6), []);

  useZoneFrame(ZONE, (s, t) => {
    // Beat 0: slices glide through the scanner, one is pulled out.
    const pass = 1 - ss(s, 0.5, 1);
    stack.current.forEach((m, i) => {
      if (!m) return;
      const u = (t * 0.1 + i / stack.current.length) % 1;
      m.position.set(RING.x - 4 + u * 5.6, RING.y, RING.z);
      m.scale.setScalar(Math.max(0.001, pass * Math.min(1, Math.min(u, 1 - u) * 6)));
      m.visible = pass > 0.01;
    });

    // The hero slice travels through the model to the far end.
    const travel = ss(s, 0.3, 1.5);
    if (hero.current) {
      hero.current.position.lerpVectors(RING, END, travel);
      hero.current.position.z += Math.sin(travel * Math.PI) * 2.4;
      hero.current.position.y += Math.sin(travel * Math.PI) * 1.8;
      const grow = ss(s, -0.5, 0.1);
      const pinch = 1 - Math.sin(travel * Math.PI) * 0.6;
      hero.current.scale.setScalar(Math.max(0.001, grow * pinch));
    }
    if (heat.current) heat.current.opacity = ss(s, 1.4, 2);

    // Beat 1: activations move down the network.
    const wave = s - 0.3;
    plates.current.forEach((m, i) => {
      if (!m) return;
      const on = ss(wave, i * 0.2 - 0.05, i * 0.2 + 0.15) * (1 - ss(wave, i * 0.2 + 0.5, i * 0.2 + 1.1));
      (m.material as MeshBasicMaterial).color.copy(idle).lerp(lit, on);
      m.rotation.y = -0.35 + Math.sin(t * 0.5 + i) * 0.03;
    });
    if (sparks.current) {
      const active = ss(s, 0.2, 0.6) * (1 - ss(s, 1.5, 1.9));
      sparks.current.visible = active > 0.01;
      for (let i = 0; i < sparkCount; i++) {
        const u = (t * 0.28 + i / sparkCount) % 1;
        const spread = (1 - u) * 1.5;
        dummy.position.set(-1.6 + u * 6.6, 3.5 + Math.sin(i * 5.1) * spread, Math.cos(i * 2.7) * spread);
        dummy.scale.setScalar(active);
        dummy.updateMatrix();
        sparks.current.setMatrixAt(i, dummy.matrix);
      }
      sparks.current.instanceMatrix.needsUpdate = true;
    }

    if (halo.current) {
      const k = ss(s, 1.5, 2);
      halo.current.visible = k > 0.01;
      halo.current.scale.setScalar(k * (1 + Math.sin(t * 2) * 0.015));
    }

    fade(labels.current[0], s, -0.6, -0.1, 0.4, 0.7);
    fade(labels.current[1], s, 0.3, 0.7, 1.4, 1.7);
    fade(labels.current[2], s, 1.5, 2);
  });

  useFrame(({ camera }) => {
    camPos.copy(camera.position);
    hero.current?.lookAt(camPos);
  });

  return (
    <ZoneRoot zone={ZONE}>
      <Pad color={ACCENT} radius={13} />

      {/* Scanner */}
      <group position={[RING.x, RING.y, RING.z]} rotation-y={Math.PI / 2}>
        <mesh>
          <torusGeometry args={[3.2, 0.55, 12, 48]} />
          <meshStandardMaterial color="#556675" roughness={0.5} metalness={0.25} />
        </mesh>
        <mesh>
          <torusGeometry args={[2.62, 0.035, 6, 48]} />
          <meshBasicMaterial color={ringGlow} toneMapped={false} />
        </mesh>
      </group>
      <HoloBox size={[1.2, 0.7, 7.6]} color={ACCENT} position={[RING.x, -0.1, RING.z]} strength={0.9} fill={0.5} />

      {/* Slices passing through the bore */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh key={i} ref={(el) => void (stack.current[i] = el)} rotation-y={Math.PI / 2}>
          <planeGeometry args={[3.4, 3.4]} />
          <meshBasicMaterial map={thumbs[i % 3]} toneMapped={false} transparent opacity={0.7} side={2} depthWrite={false} />
        </mesh>
      ))}

      {/* The network */}
      {PLATES.map((p, i) => (
        <group key={p.x} position={[p.x, 3.5, 0]}>
          <mesh ref={(el) => void (plates.current[i] = el)} rotation-y={-0.35}>
            <boxGeometry args={[0.1, p.size, p.size]} />
            <meshBasicMaterial color={idle} toneMapped={false} wireframe={i % 2 === 1} transparent opacity={0.55} depthWrite={false} />
          </mesh>
        </group>
      ))}
      <instancedMesh ref={sparks} args={[undefined, undefined, sparkCount]} frustumCulled={false}>
        <sphereGeometry args={[0.05, 6, 5]} />
        <meshBasicMaterial color={sparkColor} toneMapped={false} />
      </instancedMesh>

      {/* Hero slice with its Grad-CAM layer */}
      <group ref={hero}>
        <mesh>
          <planeGeometry args={[4.2, 4.2]} />
          <meshBasicMaterial map={plain} toneMapped={false} side={2} />
        </mesh>
        <mesh position-z={0.01}>
          <planeGeometry args={[4.2, 4.2]} />
          <meshBasicMaterial ref={heat} map={warm} toneMapped={false} transparent opacity={0} side={2} depthWrite={false} />
        </mesh>
        <mesh ref={halo} position-z={-0.02}>
          <planeGeometry args={[4.36, 4.36]} />
          <meshBasicMaterial color={ringGlow} toneMapped={false} side={2} />
        </mesh>
        <Label text="SYNTHETIC · NOT A REAL MRI" position={[0, -2.5, 0.05]} color={palette.amber} size={0.28} />
      </group>

      <Label ref={(el) => void (labels.current[0] = el)} text="scan" position={[RING.x, 7.2, RING.z]} color={palette.ice} />
      <Label ref={(el) => void (labels.current[1] = el)} text="pretrained CNN" position={[2, 6, 0]} color={palette.ice} />
      <Label ref={(el) => void (labels.current[2] = el)} text="Grad-CAM overlay" position={[END.x, 6.2, END.z]} color={palette.ice} />
    </ZoneRoot>
  );
}
