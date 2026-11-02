"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CatmullRomCurve3, type Group, type Mesh, Vector3 } from "three";
import { glow, palette } from "@/lib/theme";
import { motionScale } from "@/lib/motion";

/**
 * A little courier robot carrying a glowing data cube along a closed path.
 * It pauses briefly at each waypoint (the server rack and the desks).
 */
export function CarrierBot({
  path,
  loopSeconds = 26,
  accent = palette.cyan,
}: {
  path: [number, number][];
  loopSeconds?: number;
  accent?: string;
}) {
  const bot = useRef<Group>(null);
  const body = useRef<Group>(null);
  const cube = useRef<Mesh>(null);

  const curve = useMemo(
    () =>
      new CatmullRomCurve3(
        path.map(([x, z]) => new Vector3(x, 0, z)),
        true,
        "catmullrom",
        0.15,
      ),
    [path],
  );

  const accentGlow = useMemo(() => glow(accent, 2.4), [accent]);
  const amberGlow = useMemo(() => glow(palette.amber, 2.4), []);
  const progress = useRef(0);
  const tangent = useMemo(() => new Vector3(), []);
  const point = useMemo(() => new Vector3(), []);

  useFrame(({ clock }, dt) => {
    const m = motionScale();
    // Ease speed down near each waypoint so it looks like it stops to hand off data.
    const n = path.length;
    const local = (progress.current * n) % 1;
    const nearStop = Math.min(local, 1 - local) * 2; // 0 at waypoint, 1 midway
    const speed = (0.25 + 0.75 * Math.min(1, nearStop * 2.2)) / loopSeconds;
    progress.current = (progress.current + dt * speed * m * 1.6) % 1;

    curve.getPointAt(progress.current, point);
    curve.getTangentAt(progress.current, tangent);

    if (bot.current) {
      bot.current.position.copy(point);
      const targetYaw = Math.atan2(tangent.x, tangent.z);
      let d = targetYaw - bot.current.rotation.y;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      bot.current.rotation.y += d * Math.min(1, dt * 6);
    }
    const t = clock.elapsedTime;
    if (body.current) body.current.position.y = 0.2 + Math.sin(t * 4) * 0.02 * m;
    if (cube.current) {
      cube.current.rotation.y += dt * 1.2 * m;
      const s = 1 + Math.sin(t * 3) * 0.08 * m;
      cube.current.scale.setScalar(s);
    }
  });

  return (
    <group ref={bot}>
      {/* Contact shadow */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.005}>
        <circleGeometry args={[0.17, 20]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.35} depthWrite={false} />
      </mesh>
      <group ref={body}>
        {/* Hover base glow */}
        <mesh position={[0, -0.12, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.1, 0.012, 8, 24]} />
          <meshBasicMaterial color={accentGlow} toneMapped={false} />
        </mesh>
        {/* Body */}
        <mesh castShadow>
          <capsuleGeometry args={[0.13, 0.1, 6, 16]} />
          <meshStandardMaterial color="#d7e3ea" roughness={0.35} metalness={0.2} />
        </mesh>
        {/* Visor */}
        <mesh position={[0, 0.06, 0.1]} rotation-x={-0.1}>
          <boxGeometry args={[0.17, 0.06, 0.05]} />
          <meshStandardMaterial color="#05080c" roughness={0.2} />
        </mesh>
        {[-0.04, 0.04].map((x) => (
          <mesh key={x} position={[x, 0.065, 0.127]}>
            <circleGeometry args={[0.012, 12]} />
            <meshBasicMaterial color={accentGlow} toneMapped={false} />
          </mesh>
        ))}
        {/* Antenna */}
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.006, 0.006, 0.1, 6]} />
          <meshStandardMaterial color="#94a3b8" />
        </mesh>
        <mesh position={[0, 0.31, 0]}>
          <sphereGeometry args={[0.018, 10, 8]} />
          <meshBasicMaterial color={amberGlow} toneMapped={false} />
        </mesh>
        {/* Carried data cube, held overhead on little arms */}
        <mesh position={[-0.13, 0.12, 0.05]} rotation-z={0.35}>
          <capsuleGeometry args={[0.02, 0.12, 4, 6]} />
          <meshStandardMaterial color="#b8c6d0" />
        </mesh>
        <mesh position={[0.13, 0.12, 0.05]} rotation-z={-0.35}>
          <capsuleGeometry args={[0.02, 0.12, 4, 6]} />
          <meshStandardMaterial color="#b8c6d0" />
        </mesh>
        <mesh ref={cube} position={[0, 0.42, 0.04]}>
          <boxGeometry args={[0.13, 0.13, 0.13]} />
          <meshBasicMaterial color={accentGlow} toneMapped={false} transparent opacity={0.9} />
        </mesh>
      </group>
    </group>
  );
}
