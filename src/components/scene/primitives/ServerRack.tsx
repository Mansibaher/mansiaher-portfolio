"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, type InstancedMesh, Object3D } from "three";
import { glow, palette } from "@/lib/theme";
import { motionScale, seeded } from "@/lib/motion";

const ROWS = 7;
const COLS = 4;

/** A small server rack with softly blinking status LEDs. Front faces +z. */
export function ServerRack({
  position,
  seed = 3,
}: {
  position: [number, number, number];
  seed?: number;
}) {
  const leds = useRef<InstancedMesh>(null);
  const width = 0.56;
  const height = 1.3;
  const depth = 0.5;

  const ledData = useMemo(() => {
    const rand = seeded(seed);
    return Array.from({ length: ROWS * COLS }, () => ({
      speed: 0.6 + rand() * 2.4,
      phase: rand() * 10,
      amber: rand() > 0.88,
    }));
  }, [seed]);

  const dummy = useMemo(() => new Object3D(), []);
  const colors = useMemo(
    () => ({
      cyan: glow(palette.cyan, 2.6),
      amber: glow(palette.amber, 2.2),
      off: new Color("#0d2a33"),
      tmp: new Color(),
    }),
    [],
  );

  // Position LEDs once.
  const placed = useRef(false);
  useFrame(({ clock }) => {
    const mesh = leds.current;
    if (!mesh) return;
    if (!placed.current) {
      let i = 0;
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          dummy.position.set(
            -width / 2 + 0.1 + c * 0.05,
            0.16 + r * ((height - 0.24) / ROWS),
            depth / 2 + 0.006,
          );
          dummy.updateMatrix();
          mesh.setMatrixAt(i++, dummy.matrix);
        }
      }
      mesh.instanceMatrix.needsUpdate = true;
      placed.current = true;
    }
    const m = motionScale();
    const t = clock.elapsedTime;
    ledData.forEach((d, i) => {
      const on = m === 0 ? 1 : Math.sin(t * d.speed + d.phase) > -0.2 ? 1 : 0;
      colors.tmp.copy(colors.off).lerp(d.amber ? colors.amber : colors.cyan, on);
      mesh.setColorAt(i, colors.tmp);
    });
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial color="#0b1016" roughness={0.6} metalness={0.3} />
      </mesh>
      {/* Drive bays */}
      {Array.from({ length: ROWS }, (_, r) => (
        <mesh
          key={r}
          position={[0.06, 0.16 + r * ((height - 0.24) / ROWS), depth / 2 + 0.003]}
        >
          <planeGeometry args={[width - 0.26, 0.09]} />
          <meshStandardMaterial color="#17212c" roughness={0.6} />
        </mesh>
      ))}
      <instancedMesh ref={leds} args={[undefined, undefined, ROWS * COLS]}>
        <planeGeometry args={[0.025, 0.025]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      {/* Top accent strip */}
      <mesh position={[0, height + 0.004, depth / 2 - 0.02]}>
        <boxGeometry args={[width, 0.008, 0.02]} />
        <meshBasicMaterial color={glow(palette.cyan, 2)} toneMapped={false} />
      </mesh>
    </group>
  );
}
