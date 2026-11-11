"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BoxGeometry, CanvasTexture, Color, EdgesGeometry, type Group, type InstancedMesh, type LineBasicMaterial, type Mesh, Object3D, SRGBColorSpace, type Sprite, Vector3 } from "three";
import { seeded } from "@/lib/motion";
import { glow, palette } from "@/lib/theme";
import { makeDocTexture } from "@/components/scene/primitives/textures";
import { Beam, HoloBox, Label, Pad, ZoneRoot, fade, mix, ss, useTier, useZoneFrame } from "./kit";

// Story: documents → chunks → vector space + retrieval → cited answer.
const ZONE = 2;
const ACCENT = palette.amber;
const SLICER = new Vector3(-2.4, 3.2, 0);
const CLOUD = new Vector3(4.2, 3.5, 0);
const ANSWER = new Vector3(8.4, 4.6, 2.2);
const CUBE = 5;
const TOP_K = 4; // the real system retrieves the top 4 chunks
const TINTS = [new Color("#b98a2a"), new Color("#7d8fa3"), new Color("#8a6f4a")];

function answerTexture() {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 400;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#0b1218";
  ctx.fillRect(0, 0, 640, 400);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "600 24px ui-monospace, monospace";
  ctx.fillText("ILLUSTRATIVE ANSWER", 28, 48);
  ctx.fillStyle = "#e8f6ff";
  [520, 560, 480, 300].forEach((w, i) => ctx.fillRect(28, 84 + i * 34, w, 13));
  ctx.font = "600 26px ui-monospace, monospace";
  for (let i = 0; i < TOP_K; i++) {
    ctx.fillStyle = "rgba(251,191,36,0.14)";
    ctx.fillRect(28, 240 + i * 36, 584, 30);
    ctx.fillStyle = "#fbbf24";
    ctx.fillText(`[${i + 1}]`, 38, 263 + i * 36);
    ctx.fillStyle = "#94a3b8";
    ctx.fillText("file · page · passage", 96, 263 + i * 36);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export function CopilotWorld() {
  const tier = useTier();
  const docCount = tier === "lite" ? 7 : 14;
  const chunkCount = tier === "lite" ? 36 : 72;
  const docs = useRef<(Group | null)[]>([]);
  const chunks = useRef<InstancedMesh>(null);
  const answer = useRef<Group>(null);
  const star = useRef<Mesh>(null);
  const beams = useRef<(Mesh | null)[]>([]);
  const scan = useRef<Mesh>(null);
  const labels = useRef<(Sprite | null)[]>([]);

  const docTextures = useMemo(() => [1, 2, 3].map((n) => makeDocTexture(n + 20)), []);
  const answerTex = useMemo(() => answerTexture(), []);
  const frame = useMemo(() => new EdgesGeometry(new BoxGeometry(CUBE, CUBE, CUBE)), []);
  useEffect(
    () => () => {
      docTextures.forEach((t) => t.dispose());
      answerTex.dispose();
      frame.dispose();
    },
    [docTextures, answerTex, frame],
  );

  // Each chunk has a place on the wall and a place in the vector cloud.
  const layout = useMemo(() => {
    const rand = seeded(19);
    const clusters = [
      [-1.2, 0.9, -0.8],
      [1.3, -0.7, 0.4],
      [0.1, 1.2, 1.2],
    ];
    const query = new Vector3(0.9, -0.3, 0.9);
    const items = Array.from({ length: chunkCount }, (_, i) => {
      const c = clusters[i % 3];
      return {
        wall: new Vector3(-0.9 + (i % 6) * 0.42, 1.2 + (Math.floor(i / 6) % 12) * 0.36, 0.2),
        cloud: new Vector3(c[0] + (rand() - 0.5) * 1.5, c[1] + (rand() - 0.5) * 1.5, c[2] + (rand() - 0.5) * 1.5),
        top: false,
      };
    });
    [...items]
      .sort((a, b) => a.cloud.distanceTo(query) - b.cloud.distanceTo(query))
      .slice(0, TOP_K)
      .forEach((item) => (item.top = true));
    return { items, query };
  }, [chunkCount]);

  const top = useMemo(() => layout.items.filter((i) => i.top), [layout]);
  const dummy = useMemo(() => new Object3D(), []);
  const tmp = useMemo(() => new Color(), []);
  const pos = useMemo(() => new Vector3(), []);
  const amber = useMemo(() => glow(ACCENT, 2.6), []);
  const dim = useMemo(() => new Color(palette.ice).multiplyScalar(0.55), []);
  const beamColor = useMemo(() => glow(ACCENT, 2), []);
  const starColor = useMemo(() => glow("#ffffff", 1.3), []);
  const scanColor = useMemo(() => glow(ACCENT, 2.2), []);
  const frameColor = useMemo(() => glow(palette.cyan, 1), []);
  const frameMaterial = useRef<LineBasicMaterial>(null);
  const camPos = useMemo(() => new Vector3(), []);
  const queryWorld = useMemo(() => layout.query.clone().add(CLOUD), [layout]);

  useZoneFrame(ZONE, (s, t) => {
    // Beat 0: documents circle, then get drawn into the slicer.
    docs.current.forEach((g, i) => {
      if (!g) return;
      const a = t * 0.32 + (i / docCount) * Math.PI * 2;
      const orbit = pos.set(-6 + Math.cos(a) * 2.8, 3.3 + Math.sin(a * 1.7 + i) * 1.3, Math.sin(a) * 2.8);
      const pull = ss(s, 0.25 + (i / docCount) * 0.35, 0.6 + (i / docCount) * 0.45);
      g.position.lerpVectors(orbit, SLICER, pull);
      g.rotation.set(Math.sin(a) * 0.4, a * 0.5, Math.cos(a) * 0.2);
      g.scale.setScalar(Math.max(0.001, ss(s, -1.2, -0.3) * (1 - ss(pull, 0.8, 1))));
    });
    if (scan.current) scan.current.position.y = 3.2 + Math.sin(t * 2.4) * 1.3;

    // Beats 1–3: chunks form a wall, scatter into vectors, then the best fly out.
    const toWall = ss(s, 0.45, 1);
    const toCloud = ss(s, 1.2, 1.9);
    const toAnswer = ss(s, 2.3, 2.9);
    const m = chunks.current;
    if (m) {
      m.visible = toWall > 0.01;
      layout.items.forEach((item, i) => {
        pos.lerpVectors(SLICER, item.wall, ss(toWall, (i / chunkCount) * 0.5, 0.5 + (i / chunkCount) * 0.5));
        pos.lerp(dummy.position.copy(item.cloud).add(CLOUD), toCloud);
        if (item.top) pos.lerp(ANSWER, toAnswer);
        dummy.position.copy(pos);
        dummy.position.y += Math.sin(t + i) * 0.03 * toCloud;
        const flat = 1 - toCloud;
        dummy.rotation.set(0, 0, 0);
        const fadeOut = item.top ? 1 - ss(toAnswer, 0.85, 1) : 1;
        dummy.scale.set(mix(0.075, 0.36, flat) * fadeOut, mix(0.075, 0.24, flat) * fadeOut, 0.05 * fadeOut + 0.001);
        dummy.updateMatrix();
        m.setMatrixAt(i, dummy.matrix);
        const lit = item.top ? ss(s, 1.8, 2.2) : 0;
        // Cards keep the tint of the document they came from until the search lights them.
        m.setColorAt(i, tmp.copy(TINTS[i % 3]).lerp(dim, toCloud).lerp(amber, lit));
      });
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }

    if (frameMaterial.current) frameMaterial.current.opacity = ss(s, 1.1, 1.7) * (1 - ss(s, 2.5, 3));

    // Query star and its links to the nearest chunks.
    const ask = ss(s, 1.6, 2.1);
    const leave = 1 - ss(s, 2.3, 2.6);
    if (star.current) {
      star.current.scale.setScalar(Math.max(0.001, ask * leave));
      star.current.rotation.set(t, t * 0.8, 0);
    }
    beams.current.forEach((b) => {
      if (!b) return;
      b.visible = ask * leave > 0.01;
      b.scale.set(1, Math.max(0.001, ask * leave), 1);
    });

    if (answer.current) {
      const k = ss(s, 2.55, 3);
      answer.current.visible = k > 0.01;
      answer.current.scale.setScalar(Math.max(0.001, k));
    }

    fade(labels.current[0], s, -0.6, -0.1, 0.8, 1.1);
    fade(labels.current[1], s, 0.5, 1, 1.3, 1.6);
    fade(labels.current[2], s, 1.3, 1.8);
    fade(labels.current[3], s, 1.7, 2.1, 2.4, 2.7);
  });

  useFrame(({ camera }) => {
    camPos.copy(camera.position);
    answer.current?.lookAt(camPos);
  });

  return (
    <ZoneRoot zone={ZONE}>
      <Pad color={ACCENT} radius={13} />

      {Array.from({ length: docCount }, (_, i) => (
        <group key={i} ref={(el) => void (docs.current[i] = el)}>
          <mesh>
            <planeGeometry args={[0.95, 1.25]} />
            <meshBasicMaterial map={docTextures[i % 3]} side={2} />
          </mesh>
        </group>
      ))}

      {/* Slicer frame */}
      <HoloBox size={[0.22, 3.8, 3.2]} color={ACCENT} position={[SLICER.x, SLICER.y, SLICER.z]} fill={0.12} />
      <mesh ref={scan} position={[SLICER.x, SLICER.y, SLICER.z]}>
        <boxGeometry args={[0.26, 0.03, 3.1]} />
        <meshBasicMaterial color={scanColor} toneMapped={false} />
      </mesh>

      <instancedMesh ref={chunks} args={[undefined, undefined, chunkCount]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>

      {/* Vector space */}
      <group position={[CLOUD.x, CLOUD.y, CLOUD.z]}>
        <lineSegments geometry={frame}>
          <lineBasicMaterial ref={frameMaterial} color={frameColor} toneMapped={false} transparent opacity={0} />
        </lineSegments>
      </group>
      <mesh ref={star} position={[queryWorld.x, queryWorld.y, queryWorld.z]}>
        <octahedronGeometry args={[0.2, 0]} />
        <meshBasicMaterial color={starColor} toneMapped={false} />
      </mesh>
      {top.map((item, i) => (
        <Beam
          key={i}
          ref={(el) => void (beams.current[i] = el)}
          from={[queryWorld.x, queryWorld.y, queryWorld.z]}
          to={[item.cloud.x + CLOUD.x, item.cloud.y + CLOUD.y, item.cloud.z + CLOUD.z]}
          color={beamColor}
          radius={0.012}
        />
      ))}

      <group ref={answer} position={[ANSWER.x, ANSWER.y, ANSWER.z]}>
        <mesh>
          <planeGeometry args={[4.2, 2.625]} />
          <meshBasicMaterial map={answerTex} toneMapped={false} side={2} />
        </mesh>
      </group>

      <Label ref={(el) => void (labels.current[0] = el)} text="any PDFs" position={[-6, 6.2, 0]} color={palette.ice} />
      <Label ref={(el) => void (labels.current[1] = el)} text="chunks + page metadata" position={[0.2, 6.1, 0.2]} color={palette.amber} />
      <Label ref={(el) => void (labels.current[2] = el)} text="vector store" position={[CLOUD.x, 6.5, CLOUD.z]} color={palette.cyan} />
      <Label ref={(el) => void (labels.current[3] = el)} text="top 4 by cosine similarity" position={[CLOUD.x, 0.5, CLOUD.z + 2.6]} color={palette.amber} />
    </ZoneRoot>
  );
}
