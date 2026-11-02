"use client";

import { type MutableRefObject, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { palette } from "@/lib/theme";
import { motionScale } from "@/lib/motion";

export type CharacterPose = "typing" | "standing" | "pointing" | "tablet" | "walking";
export type HairStyle = "short" | "bun" | "long" | "none";
export type Accessory = "glasses" | "headphones" | null;

export interface Look {
  shirt: string;
  pants?: string;
  skin?: string;
  hair?: string;
  hairStyle?: HairStyle;
  accessory?: Accessory;
  coat?: boolean;
}

interface CharacterProps {
  pose?: CharacterPose;
  look: Look;
  phase?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  /** 0..1 walking intensity, driven by a path follower. */
  walkRef?: MutableRefObject<number>;
}

const SHOE = "#0f141a";
const EYE = "#141414";

// Standing proportions (chibi: head ≈ 1/3 of height).
const HIP = 0.27;
const SEATED_LIFT = 0.07; // hips sit on a chair seat at ~0.34
const SHOULDER = 0.55;
const HEAD_Y = 0.71;

/**
 * A tiny stylised person built from primitives. Faces local +z.
 * One component, five poses, all driven by cheap sine-based motion.
 */
export function Character({
  pose = "standing",
  look,
  phase = 0,
  position,
  rotation,
  walkRef,
}: CharacterProps) {
  const upper = useRef<Group>(null);
  const head = useRef<Group>(null);
  const armL = useRef<Group>(null);
  const armR = useRef<Group>(null);
  const legL = useRef<Group>(null);
  const legR = useRef<Group>(null);

  const seated = pose === "typing";
  const lift = seated ? SEATED_LIFT : 0;
  const skin = look.skin ?? palette.skin[0];
  const sleeve = look.coat ? palette.labWhite : look.shirt;
  const pants = look.pants ?? "#1f2937";

  useFrame(({ clock }) => {
    const m = motionScale();
    const t = clock.elapsedTime + phase;
    const u = upper.current;
    const h = head.current;
    const l = armL.current;
    const r = armR.current;
    if (!u || !h || !l || !r) return;

    // Breathing, shared by all poses.
    u.scale.y = 1 + Math.sin(t * 1.6) * 0.012 * m;

    switch (pose) {
      case "typing": {
        // Bursts of typing with pauses to read; an occasional stretch.
        const burst = Math.sin(t * 0.55) > -0.35 ? 1 : 0.1;
        const stretch = Math.max(0, Math.sin(t * 0.13) - 0.94) * 16; // 0..~1, rare
        l.rotation.x = -1.25 + Math.sin(t * 15) * 0.07 * burst * m - stretch * 1.6 * m;
        r.rotation.x = -1.25 + Math.sin(t * 15 + 1.9) * 0.07 * burst * m - stretch * 1.6 * m;
        u.rotation.x = 0.14 - stretch * 0.2 * m;
        h.rotation.x = 0.1 + Math.sin(t * 0.9) * 0.04 * m;
        h.rotation.y = Math.sin(t * 0.33) * 0.2 * m;
        break;
      }
      case "pointing": {
        const point = Math.min(1, Math.max(0, Math.sin(t * 0.5) * 1.6 + 0.4));
        r.rotation.x = -0.1 - point * 1.55 * (m || 0.6);
        r.rotation.z = -point * 0.15;
        l.rotation.x = -0.1 + Math.sin(t * 1.2) * 0.03 * m;
        h.rotation.x = -0.12;
        h.rotation.y = Math.sin(t * 0.4) * 0.15 * m;
        u.rotation.z = Math.sin(t * 0.6) * 0.02 * m;
        break;
      }
      case "tablet": {
        const tap = Math.sin(t * 0.8) > 0.6 ? Math.sin(t * 12) * 0.08 : 0;
        l.rotation.x = -0.95;
        r.rotation.x = -0.95 + tap * m;
        l.rotation.z = 0.25;
        r.rotation.z = -0.25;
        h.rotation.x = 0.38 + Math.sin(t * 0.5) * 0.05 * m;
        h.rotation.y = Math.sin(t * 0.21) * 0.25 * m;
        break;
      }
      case "walking": {
        const w = (walkRef?.current ?? 0) * m;
        const s = Math.sin(t * 7.5);
        if (legL.current) legL.current.rotation.x = s * 0.5 * w;
        if (legR.current) legR.current.rotation.x = -s * 0.5 * w;
        l.rotation.x = -s * 0.45 * w - 0.05;
        r.rotation.x = s * 0.45 * w - 0.05;
        u.position.y = Math.abs(Math.cos(t * 7.5)) * 0.015 * w;
        h.rotation.y = Math.sin(t * 0.5) * 0.2 * m * (1 - w);
        break;
      }
      default: {
        // Standing idle: weight shift, glances, an occasional gesture.
        const gesture = Math.max(0, Math.sin(t * 0.7)) ** 3;
        r.rotation.x = -0.1 - gesture * 0.9 * m;
        r.rotation.z = -gesture * 0.2 * m;
        l.rotation.x = -0.1 + Math.sin(t * 1.1) * 0.03 * m;
        u.rotation.z = Math.sin(t * 0.45) * 0.025 * m;
        h.rotation.x = -0.05;
        h.rotation.y = Math.sin(t * 0.37) * 0.3 * m;
      }
    }
  });

  return (
    <group position={position} rotation={rotation}>
      {/* Legs */}
      {seated ? (
        <group position-y={HIP + lift}>
          {[-0.055, 0.055].map((x) => (
            <group key={x} position-x={x}>
              <mesh position={[0, 0, 0.1]} rotation-x={Math.PI / 2} castShadow>
                <capsuleGeometry args={[0.048, 0.16, 4, 8]} />
                <meshStandardMaterial color={pants} roughness={0.8} />
              </mesh>
              <mesh position={[0, -0.17, 0.2]} castShadow>
                <capsuleGeometry args={[0.042, 0.22, 4, 8]} />
                <meshStandardMaterial color={pants} roughness={0.8} />
              </mesh>
              <mesh position={[0, -HIP - lift + 0.025, 0.23]}>
                <boxGeometry args={[0.07, 0.05, 0.11]} />
                <meshStandardMaterial color={SHOE} roughness={0.6} />
              </mesh>
            </group>
          ))}
        </group>
      ) : (
        [
          { ref: legL, x: -0.055 },
          { ref: legR, x: 0.055 },
        ].map(({ ref, x }) => (
          <group key={x} ref={ref} position={[x, HIP, 0]}>
            <mesh position-y={-0.12} castShadow>
              <capsuleGeometry args={[0.045, 0.16, 4, 8]} />
              <meshStandardMaterial color={pants} roughness={0.8} />
            </mesh>
            <mesh position={[0, -HIP + 0.025, 0.02]}>
              <boxGeometry args={[0.07, 0.05, 0.11]} />
              <meshStandardMaterial color={SHOE} roughness={0.6} />
            </mesh>
          </group>
        ))
      )}

      {/* Upper body pivots at the hips */}
      <group ref={upper} position-y={HIP + lift}>
        <group position-y={-HIP}>
          {/* Torso */}
          <mesh position-y={0.43} castShadow>
            <capsuleGeometry args={[0.1, 0.12, 6, 14]} />
            <meshStandardMaterial color={sleeve} roughness={0.7} />
          </mesh>
          {look.coat && (
            <>
              <mesh position-y={0.31} castShadow>
                <cylinderGeometry args={[0.104, 0.125, 0.15, 14, 1, true]} />
                <meshStandardMaterial color={palette.labWhite} roughness={0.7} side={2} />
              </mesh>
              {/* Shirt visible down the coat opening */}
              <mesh position={[0, 0.47, 0.094]}>
                <boxGeometry args={[0.05, 0.14, 0.012]} />
                <meshStandardMaterial color={look.shirt} roughness={0.7} />
              </mesh>
            </>
          )}

          {/* Head */}
          <group ref={head} position-y={HEAD_Y - 0.1}>
            <group position-y={0.1}>
              <mesh castShadow>
                <sphereGeometry args={[0.135, 24, 18]} />
                <meshStandardMaterial color={skin} roughness={0.6} />
              </mesh>
              {[-0.047, 0.047].map((x) => (
                <mesh key={x} position={[x, 0.005, 0.127]}>
                  <sphereGeometry args={[0.015, 8, 6]} />
                  <meshStandardMaterial color={EYE} roughness={0.3} />
                </mesh>
              ))}
              <Hair style={look.hairStyle ?? "short"} color={look.hair ?? "#1c1917"} />
              {look.accessory === "glasses" && <Glasses />}
              {look.accessory === "headphones" && <Headphones />}
            </group>
          </group>

          {/* Arms pivot at the shoulders */}
          {[
            { ref: armL, x: -0.125 },
            { ref: armR, x: 0.125 },
          ].map(({ ref, x }) => (
            <group key={x} ref={ref} position={[x, SHOULDER, 0]}>
              <mesh position-y={-0.11} castShadow>
                <capsuleGeometry args={[0.036, 0.16, 4, 8]} />
                <meshStandardMaterial color={sleeve} roughness={0.7} />
              </mesh>
              <mesh position-y={-0.225}>
                <sphereGeometry args={[0.037, 10, 8]} />
                <meshStandardMaterial color={skin} roughness={0.6} />
              </mesh>
            </group>
          ))}

          {pose === "tablet" && (
            <mesh position={[0, 0.4, 0.2]} rotation-x={-0.7}>
              <boxGeometry args={[0.18, 0.12, 0.012]} />
              <meshStandardMaterial color="#0b0f14" emissive={palette.cyan} emissiveIntensity={0.5} />
            </mesh>
          )}
        </group>
      </group>
    </group>
  );
}

function Hair({ style, color }: { style: HairStyle; color: string }) {
  if (style === "none") return null;
  return (
    <group>
      {/* Top cap */}
      <mesh position={[0, 0.012, -0.008]}>
        <sphereGeometry args={[0.143, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
        <meshStandardMaterial color={color} roughness={0.9} />
      </mesh>
      {/* Back of the head */}
      <mesh position={[0, 0.012, -0.008]}>
        <sphereGeometry args={[0.143, 22, 10, Math.PI, Math.PI, Math.PI * 0.5, Math.PI * 0.32]} />
        <meshStandardMaterial color={color} roughness={0.9} side={2} />
      </mesh>
      {style === "bun" && (
        <mesh position={[0, 0.12, -0.08]}>
          <sphereGeometry args={[0.058, 12, 10]} />
          <meshStandardMaterial color={color} roughness={0.9} />
        </mesh>
      )}
      {style === "long" && (
        <mesh position={[0, -0.1, -0.075]} scale={[1.35, 1, 0.55]}>
          <capsuleGeometry args={[0.085, 0.14, 4, 10]} />
          <meshStandardMaterial color={color} roughness={0.9} />
        </mesh>
      )}
    </group>
  );
}

function Glasses() {
  return (
    <group position={[0, 0.008, 0.132]}>
      {[-0.047, 0.047].map((x) => (
        <mesh key={x} position-x={x}>
          <torusGeometry args={[0.03, 0.006, 6, 16]} />
          <meshStandardMaterial color="#0f172a" metalness={0.4} roughness={0.4} />
        </mesh>
      ))}
      <mesh>
        <boxGeometry args={[0.035, 0.006, 0.006]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
    </group>
  );
}

function Headphones() {
  return (
    <group>
      <mesh rotation-z={0} position-y={0.02}>
        <torusGeometry args={[0.15, 0.012, 6, 20, Math.PI]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} />
      </mesh>
      {[-0.142, 0.142].map((x) => (
        <mesh key={x} position={[x, 0, 0]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.045, 0.045, 0.035, 14]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}
