"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group, Mesh } from "three";
import { glow, palette } from "@/lib/theme";
import { motionScale } from "@/lib/motion";

// Small reusable set-dressing pieces shared across platforms.

export function Plant({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.12, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.08, 0.24, 12]} />
        <meshStandardMaterial color={palette.furnitureLight} />
      </mesh>
      <mesh position={[0, 0.36, 0]} castShadow>
        <icosahedronGeometry args={[0.18, 0]} />
        <meshStandardMaterial color="#2f6b55" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0.08, 0.5, 0.03]} castShadow>
        <icosahedronGeometry args={[0.1, 0]} />
        <meshStandardMaterial color="#3a7d63" roughness={0.9} flatShading />
      </mesh>
    </group>
  );
}

/** Database drum with glowing rings. */
export function Database({ position, color }: { position: [number, number, number]; color: string }) {
  return (
    <group position={position}>
      <mesh position-y={0.32} castShadow>
        <cylinderGeometry args={[0.22, 0.22, 0.64, 24]} />
        <meshStandardMaterial color="#111a24" roughness={0.45} metalness={0.3} />
      </mesh>
      {[0.16, 0.34, 0.52].map((y) => (
        <mesh key={y} position-y={y} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.222, 0.008, 6, 32]} />
          <meshBasicMaterial color={glow(color, 2)} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/** Low cabinet / counter. */
export function Counter({
  position,
  size = [1, 0.45, 0.4],
  color = palette.furniture,
  top = palette.furnitureLight,
}: {
  position: [number, number, number];
  size?: [number, number, number];
  color?: string;
  top?: string;
}) {
  const [w, h, d] = size;
  return (
    <group position={position}>
      <mesh position-y={h / 2} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={color} roughness={0.7} />
      </mesh>
      <mesh position-y={h + 0.012}>
        <boxGeometry args={[w + 0.02, 0.024, d + 0.02]} />
        <meshStandardMaterial color={top} roughness={0.5} />
      </mesh>
    </group>
  );
}

/** Glowing pedestal for holographic displays. */
export function Pedestal({ position, color, radius = 0.35 }: { position: [number, number, number]; color: string; radius?: number }) {
  return (
    <group position={position}>
      <mesh position-y={0.09} castShadow>
        <cylinderGeometry args={[radius, radius * 1.15, 0.18, 32]} />
        <meshStandardMaterial color={palette.furniture} roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh position-y={0.185} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[radius * 0.6, radius * 0.75, 40]} />
        <meshBasicMaterial color={glow(color, 2.2)} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** A slowly spinning group (used for holograms). */
export function Spin({ children, speed = 0.25, position }: { children: React.ReactNode; speed?: number; position?: [number, number, number] }) {
  const ref = useRef<Group>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * speed * motionScale();
  });
  return (
    <group ref={ref} position={position}>
      {children}
    </group>
  );
}

/** Blinking status light. */
export function StatusLed({
  position,
  color,
  rate = 1,
  phase = 0,
  size = 0.025,
}: {
  position: [number, number, number];
  color: string;
  rate?: number;
  phase?: number;
  size?: number;
}) {
  const ref = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    const m = motionScale();
    if (ref.current) ref.current.visible = m === 0 || Math.sin(clock.elapsedTime * rate * 3 + phase) > -0.5;
  });
  return (
    <mesh ref={ref} position={position}>
      <sphereGeometry args={[size, 8, 6]} />
      <meshBasicMaterial color={glow(color, 2.6)} toneMapped={false} />
    </mesh>
  );
}
