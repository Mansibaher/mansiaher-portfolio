"use client";

import { type ComponentType, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { AdaptiveDpr, PerformanceMonitor } from "@react-three/drei";
import { projects } from "@/data/projects";
import type { Project } from "@/data/types";
import { palette } from "@/lib/theme";
import { actions, setWorld, useWorld } from "@/lib/store";
import { platformPosition } from "@/lib/layout";
import { CameraRig } from "./CameraRig";
import { IsoGrid } from "./IsoGrid";
import { Bloom } from "./Bloom";
import { DataGuardPlatform } from "./platforms/DataGuardPlatform";
import { RoleMatchPlatform } from "./platforms/RoleMatchPlatform";
import { DevPilotPlatform } from "./platforms/DevPilotPlatform";
import { WaterLeakPlatform } from "./platforms/WaterLeakPlatform";
import { CopilotPlatform } from "./platforms/CopilotPlatform";
import { MriPlatform } from "./platforms/MriPlatform";

type PlatformComponent = ComponentType<{ project: Project; position: [number, number] }>;

// Map project ids to their miniature interiors. Add new platforms here.
const PLATFORMS: Record<string, PlatformComponent> = {
  dataguard: DataGuardPlatform,
  "devpilot-ai": DevPilotPlatform,
  rolematch: RoleMatchPlatform,
  "water-leak": WaterLeakPlatform,
  "knowledge-copilot": CopilotPlatform,
  "brain-mri": MriPlatform,
};

export default function Experience({ paused = false }: { paused?: boolean }) {
  const layout = useWorld((s) => s.layout);
  const look = useWorld((s) => s.look);
  const [quality, setQuality] = useState<"high" | "low">("high");

  return (
    <Canvas
      frameloop={paused ? "never" : "always"}
      shadows="percentage"
      dpr={[1, 1.75]}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onPointerMissed={() => actions.hover(null)}
      aria-hidden
    >
      <color attach="background" args={[palette.background]} />
      <CameraRig />
      <ReadySignal />
      <AdaptiveDpr pixelated={false} />
      {/* Drop bloom on slow devices; bring it back if things recover. */}
      <PerformanceMonitor onDecline={() => setQuality("low")} onIncline={() => setQuality("high")} flipflops={3} />

      <ambientLight intensity={0.32} color="#9fb7c8" />
      <hemisphereLight args={["#bfefff", "#05070a", 0.35]} />
      <directionalLight
        position={[10, 18, 6]}
        intensity={1.35}
        color={palette.white}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-24}
        shadow-camera-right={24}
        shadow-camera-top={24}
        shadow-camera-bottom={-24}
        shadow-camera-near={1}
        shadow-camera-far={60}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />
      {/* Cool rim light from behind for silhouette separation */}
      <directionalLight position={[-8, 5, -8]} intensity={0.45} color={palette.cyan} />

      <IsoGrid key={look} />

      {projects.map((p, i) => {
        const Platform = PLATFORMS[p.id];
        return Platform ? <Platform key={`${p.id}-${look}`} project={p} position={platformPosition(i, layout)} /> : null;
      })}

      {quality === "high" && <Bloom strength={0.6} radius={0.55} threshold={1} />}
    </Canvas>
  );
}

/** Marks the scene ready once real frames have been drawn (shaders compiled). */
function ReadySignal() {
  const frames = useRef(0);
  useFrame(() => {
    if (frames.current > 2) return;
    frames.current++;
    if (frames.current === 2) setWorld({ sceneReady: true });
  });
  return null;
}
