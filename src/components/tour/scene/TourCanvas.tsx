"use client";

import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { Bloom } from "@/components/scene/Bloom";
import { palette } from "@/lib/theme";
import { Environment, FlightCamera } from "./Environment";
import { DevPilotWorld } from "./DevPilotWorld";
import { WaterWorld } from "./WaterWorld";
import { CopilotWorld } from "./CopilotWorld";
import { MriWorld } from "./MriWorld";
import { type Tier, TierContext } from "./kit";

export default function TourCanvas({
  tier,
  onWarp,
  onLost,
}: {
  tier: Tier;
  onWarp: (warp: number) => void;
  /** The GPU context went away: fall back to the calm page. */
  onLost: () => void;
}) {
  const [bloom, setBloom] = useState(tier === "full");
  return (
    <Canvas
      dpr={tier === "lite" ? [1, 1.25] : [1, 1.6]}
      gl={{ antialias: tier === "full", powerPreference: "high-performance" }}
      camera={{ fov: 48, near: 0.1, far: 320, position: [0, 3, 24] }}
      onCreated={({ gl }) => gl.domElement.addEventListener("webglcontextlost", onLost)}
    >
      <TierContext.Provider value={tier}>
        <color attach="background" args={[palette.background]} />
        <fog attach="fog" args={[palette.background, 34, 120]} />
        <ambientLight intensity={0.7} color="#bfefff" />
        <directionalLight position={[8, 14, 10]} intensity={1.3} color={palette.white} />

        <FlightCamera onWarp={onWarp} />
        <Environment />
        <DevPilotWorld />
        <WaterWorld />
        <CopilotWorld />
        <MriWorld />

        {tier === "full" && <PerformanceMonitor onDecline={() => setBloom(false)} onIncline={() => setBloom(true)} flipflops={3} />}
        {bloom && <Bloom strength={0.62} radius={0.5} threshold={1} />}
      </TierContext.Provider>
    </Canvas>
  );
}
