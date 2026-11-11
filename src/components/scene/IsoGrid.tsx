"use client";

import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, DoubleSide } from "three";
import { entrance } from "@/lib/entrance";
import { palette } from "@/lib/theme";

const vertex = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

// Anti-aliased grid lines (minor + major) fading out radially.
const fragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uCell;
  uniform float uRadius;
  uniform float uOpacity;
  varying vec3 vWorld;

  float gridLine(vec2 p) {
    vec2 g = abs(fract(p - 0.5) - 0.5) / fwidth(p);
    return 1.0 - min(min(g.x, g.y), 1.0);
  }

  void main() {
    vec2 p = vWorld.xz;
    float minor = gridLine(p / uCell);
    float major = gridLine(p / (uCell * 4.0));
    float d = length(p);
    float fade = 1.0 - smoothstep(uRadius * 0.15, uRadius, d);
    float alpha = (minor * 0.035 + major * 0.12) * fade;
    gl_FragColor = vec4(uColor, alpha * uOpacity);
  }
`;

export function IsoGrid({ y = -1.4 }: { y?: number }) {
  const uniforms = useMemo(
    () => ({
      uColor: { value: new Color(palette.grid) },
      uCell: { value: 1 },
      uRadius: { value: 48 },
      uOpacity: { value: 1 },
    }),
    [],
  );
  useFrame(() => {
    uniforms.uOpacity.value = 0.45 + 0.55 * Math.min(1, entrance.progress);
  });

  return (
    <mesh rotation-x={-Math.PI / 2} position-y={y} renderOrder={-1}>
      <planeGeometry args={[140, 140]} />
      <shaderMaterial
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={DoubleSide}
      />
    </mesh>
  );
}

const glowFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uStrength;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float a = pow(1.0 - clamp(d, 0.0, 1.0), 2.4) * uStrength;
    gl_FragColor = vec4(uColor, a);
  }
`;

const glowVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/** Soft radial light pool, used beneath floating platforms. */
export function GlowPool({
  size = 10,
  color = palette.cyan,
  strength = 0.25,
  y = -1.39,
}: {
  size?: number;
  color?: string;
  strength?: number;
  y?: number;
}) {
  const uniforms = useMemo(
    () => ({ uColor: { value: new Color(color) }, uStrength: { value: strength } }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  uniforms.uStrength.value = strength;

  return (
    <mesh rotation-x={-Math.PI / 2} position-y={y} renderOrder={0}>
      <planeGeometry args={[size, size]} />
      <shaderMaterial
        vertexShader={glowVertex}
        fragmentShader={glowFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}
