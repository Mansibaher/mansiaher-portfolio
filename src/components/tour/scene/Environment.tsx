"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  type Group,
  type InstancedMesh,
  type Mesh,
  type MeshBasicMaterial,
  Object3D,
  type PerspectiveCamera,
  type ShaderMaterial,
  Vector3,
} from "three";
import { TOUR_STOPS, TOUR_ZONES } from "@/data/tour";
import { seeded } from "@/lib/motion";
import { accentColor, glow, palette } from "@/lib/theme";
import { flight } from "../flight";
import { useTier } from "./kit";
import { CENTERS, hopAt, samplePath, sideAt, zoneColorAt } from "./path";

/** Eases the flight and flies the camera along the path. */
export function FlightCamera({ onWarp }: { onWarp: (warp: number) => void }) {
  const tier = useTier();
  const pos = useMemo(() => new Vector3(), []);
  const look = useMemo(() => new Vector3(), []);
  const pointer = useRef({ x: 0, y: 0, sx: 0, sy: 0 });
  const shown = useRef(0);
  const camera = useThree((s) => s.camera) as PerspectiveCamera;

  useEffect(() => {
    if (tier === "lite") return;
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [tier]);

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.25);
    if (!flight.started) {
      flight.j = flight.target;
      flight.started = true;
    }
    const before = flight.j;
    flight.j += (flight.target - flight.j) * (1 - Math.exp(-dt * 4.5));
    const speed = Math.abs(flight.j - before) / Math.max(dt, 0.001);
    flight.velocity += (speed - flight.velocity) * 0.15;
    flight.warp = Math.min(1, Math.max(hopAt(flight.j), (flight.velocity - 1.4) / 3));

    samplePath(flight.j, pos, look);

    const { width: w, height: h } = state.size;
    const portrait = w / h < 0.85;
    if (portrait) pos.sub(look).multiplyScalar(1.6).add(look);

    const p = pointer.current;
    p.sx += (p.x - p.sx) * 0.05;
    p.sy += (p.y - p.sy) * 0.05;
    const t = state.clock.elapsedTime;
    camera.position.set(
      pos.x + p.sx * 0.7 + Math.sin(t * 0.3) * 0.12,
      pos.y - p.sy * 0.4 + Math.sin(t * 0.41) * 0.08,
      pos.z,
    );
    camera.lookAt(look);
    camera.rotation.z += (look.x - pos.x) * -0.0015 * flight.warp;

    const fov = (portrait ? 56 : 48) + flight.warp * 24;
    if (Math.abs(camera.fov - fov) > 0.02) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }

    // Slide the subject away from the text: sideways on desktop, up on phones.
    const shiftX = portrait ? 0 : -sideAt(flight.j) * w * 0.17;
    const shiftY = portrait ? h * 0.17 : 0;
    camera.setViewOffset(w, h, shiftX, shiftY, w, h);

    if (Math.abs(flight.warp - shown.current) > 0.01) {
      shown.current = flight.warp;
      onWarp(flight.warp);
    }
  });
  return null;
}

const gridVertex = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;
const gridFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uCamera;
  varying vec3 vWorld;
  float line(vec2 p) {
    vec2 g = abs(fract(p - 0.5) - 0.5) / fwidth(p);
    return 1.0 - min(min(g.x, g.y), 1.0);
  }
  void main() {
    vec2 p = vWorld.xz;
    float d = distance(p, uCamera.xz);
    float fade = 1.0 - smoothstep(12.0, 95.0, d);
    float alpha = (line(p / 2.0) * 0.1 + line(p / 8.0) * 0.32) * fade;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

/** World-space floor grid that follows the camera and takes on the zone colour. */
function FloorGrid() {
  const mesh = useRef<Mesh>(null);
  const uniforms = useMemo(
    () => ({ uColor: { value: new Color(palette.grid) }, uCamera: { value: new Vector3() } }),
    [],
  );
  const target = useMemo(() => new Color(), []);
  const camera = useThree((s) => s.camera);
  useFrame(() => {
    if (mesh.current) mesh.current.position.set(camera.position.x, -0.5, camera.position.z - 40);
    uniforms.uCamera.value.copy(camera.position);
    uniforms.uColor.value.lerp(target.set(zoneColorAt(flight.j)), 0.04);
  });
  return (
    <mesh ref={mesh} rotation-x={-Math.PI / 2} renderOrder={-1}>
      <planeGeometry args={[260, 260]} />
      <shaderMaterial vertexShader={gridVertex} fragmentShader={gridFragment} uniforms={uniforms} transparent depthWrite={false} side={DoubleSide} />
    </mesh>
  );
}

/** Slow dust spread along the whole route, for a sense of depth. */
function Dust({ count }: { count: number }) {
  const geometry = useMemo(() => {
    const rand = seeded(11);
    const data = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      data[i * 3] = (rand() - 0.5) * 110;
      data[i * 3 + 1] = rand() * 34 - 2;
      data[i * 3 + 2] = 40 - rand() * 440;
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(data, 3));
    return g;
  }, [count]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <points geometry={geometry}>
      <pointsMaterial color={palette.ice} size={0.09} sizeAttenuation transparent opacity={0.6} depthWrite={false} blending={AdditiveBlending} />
    </points>
  );
}

/** Light streaks around the camera, visible only while travelling fast. */
function WarpStreaks({ count }: { count: number }) {
  const mesh = useRef<InstancedMesh>(null);
  const material = useRef<MeshBasicMaterial>(null);
  const dummy = useMemo(() => new Object3D(), []);
  const tint = useMemo(() => new Color(), []);
  const camera = useThree((s) => s.camera);
  const seeds = useMemo(() => {
    const rand = seeded(5);
    return Array.from({ length: count }, () => {
      const a = rand() * Math.PI * 2;
      const r = 6 + rand() * 22;
      return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.7 + 4, z: rand() * 90, len: 0.5 + rand() };
    });
  }, [count]);

  useFrame(() => {
    const m = mesh.current;
    const mat = material.current;
    if (!m || !mat) return;
    const w = flight.warp;
    m.visible = w > 0.02;
    if (!m.visible) return;
    mat.opacity = w * 0.5;
    mat.color.copy(tint.set(zoneColorAt(flight.j))).multiplyScalar(2);
    seeds.forEach((s, i) => {
      // World-fixed spacing, wrapped into a window around the camera.
      const offset = (s.z - camera.position.z) % 90;
      dummy.position.set(camera.position.x + s.x, s.y, camera.position.z - 80 + offset);
      dummy.scale.set(0.035, 0.035, 2 + w * 16 * s.len);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial ref={material} transparent depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
    </instancedMesh>
  );
}

/** Hexagonal hoops to fly through between zones, in the next zone's colour. */
function WarpGates() {
  const gates = useMemo(() => {
    const out: { key: string; position: [number, number, number]; color: Color; radius: number; twist: number }[] = [];
    for (let i = 1; i < CENTERS.length - 1; i++) {
      const a = CENTERS[i];
      const b = CENTERS[i + 1];
      const hue = i < TOUR_ZONES.length ? accentColor[TOUR_ZONES[i].project.accent] : palette.cyan;
      for (let k = 0; k < 4; k++) {
        const f = 0.35 + k * 0.1;
        out.push({
          key: `${i}-${k}`,
          position: [a[0] + (b[0] - a[0]) * f, 7 - k * 0.6, a[2] + 20 + (b[2] - a[2] + 0) * f],
          color: glow(hue, 1.2 - k * 0.15),
          radius: 15 - k * 1.2,
          twist: k * 0.26,
        });
      }
    }
    return out;
  }, []);
  // Only exist during a hop, so they never clutter a zone.
  const group = useRef<Group>(null);
  const materials = useRef<(MeshBasicMaterial | null)[]>([]);
  useFrame(() => {
    const w = flight.warp;
    if (group.current) group.current.visible = w > 0.03;
    for (const m of materials.current) if (m) m.opacity = w;
  });
  return (
    <group ref={group}>
      {gates.map((g, i) => (
        <mesh key={g.key} position={g.position} rotation-z={g.twist}>
          <torusGeometry args={[g.radius, 0.03, 4, 6]} />
          <meshBasicMaterial ref={(el) => void (materials.current[i] = el)} color={g.color} toneMapped={false} transparent />
        </mesh>
      ))}
    </group>
  );
}

const portalVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const portalFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uA;
  uniform vec3 uB;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv - 0.5;
    float r = length(p) * 2.0;
    float a = atan(p.y, p.x);
    float swirl = sin(a * 6.0 + r * 16.0 - uTime * 1.6) * 0.5 + 0.5;
    float arms = pow(swirl, 3.0) * smoothstep(1.0, 0.25, r);
    float core = pow(1.0 - clamp(r, 0.0, 1.0), 3.0);
    vec3 color = mix(uA, uB, swirl) * (arms * 0.75 + core * 0.9);
    gl_FragColor = vec4(color, (arms * 0.6 + core) * smoothstep(1.0, 0.92, r));
  }
`;

/** The opening portal: rotating hex rings around a swirling core, with one beacon per zone. */
function Gate() {
  const rings = useRef<(Mesh | null)[]>([]);
  const beacons = useRef<(Mesh | null)[]>([]);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uA: { value: new Color(palette.cyan) },
      uB: { value: new Color(palette.violet) },
    }),
    [],
  );
  const colors = useMemo(() => TOUR_ZONES.map((z) => glow(accentColor[z.project.accent], 2.6)), []);
  const ringColors = useMemo(() => [glow(palette.cyan, 1.3), glow(palette.violet, 1.2), glow(palette.cyan, 0.8)], []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    uniforms.uTime.value = t;
    rings.current.forEach((r, i) => {
      if (r) r.rotation.z = t * (i % 2 ? -0.12 : 0.09) + i * 0.5;
    });
    beacons.current.forEach((b, i) => {
      if (!b) return;
      const a = t * 0.22 + (i / colors.length) * Math.PI * 2;
      b.position.set(Math.cos(a) * 11, 3.2 + Math.sin(a) * 11, Math.sin(t * 0.6 + i) * 0.7);
      b.rotation.set(t * 0.6, t * 0.8, 0);
    });
  });

  return (
    <group>
      <mesh position={[0, 3.2, -0.4]}>
        <circleGeometry args={[8.2, 64]} />
        <shaderMaterial
          vertexShader={portalVertex}
          fragmentShader={portalFragment}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
          side={DoubleSide}
        />
      </mesh>
      {[8.6, 10, 12.4].map((r, i) => (
        <mesh key={r} ref={(el) => void (rings.current[i] = el)} position={[0, 3.2, -i * 0.5]}>
          <torusGeometry args={[r, i === 0 ? 0.07 : 0.035, 4, 6]} />
          <meshBasicMaterial color={ringColors[i]} toneMapped={false} />
        </mesh>
      ))}
      {colors.map((c, i) => (
        <mesh key={i} ref={(el) => void (beacons.current[i] = el)}>
          <octahedronGeometry args={[0.36, 0]} />
          <meshBasicMaterial color={c} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/** The end of the line: one beacon per zone under a closing arch. */
function Finale() {
  const root = useRef<Group>(null);
  const group = useRef<Mesh>(null);
  const color = useMemo(() => glow(palette.cyan, 1.1), []);
  const colors = useMemo(() => TOUR_ZONES.map((z) => glow(accentColor[z.project.accent], 2.4)), []);
  useFrame(({ clock }) => {
    if (group.current) group.current.rotation.z = clock.elapsedTime * 0.07;
    // Stays hidden until the last hop, so it doesn't float behind the final zone.
    if (root.current) root.current.visible = flight.j > TOUR_STOPS.length - 2.6;
  });
  return (
    <group ref={root} position={CENTERS[5]}>
      <mesh ref={group} position={[0, 3.2, 0]}>
        <torusGeometry args={[8, 0.09, 4, 6]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      {colors.map((c, i) => (
        <mesh key={i} position={[-4.5 + i * 3, 3.2, 0]}>
          <octahedronGeometry args={[0.55, 0]} />
          <meshBasicMaterial color={c} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

export function Environment() {
  const tier = useTier();
  return (
    <>
      <FloorGrid />
      <Dust count={tier === "lite" ? 280 : 1300} />
      <WarpStreaks count={tier === "lite" ? 28 : 130} />
      <WarpGates />
      <Gate />
      <Finale />
    </>
  );
}
