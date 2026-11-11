"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrthographicCamera as OrthoCam, Vector3 } from "three";
import { OrthographicCamera } from "@react-three/drei";
import gsap from "gsap";
import { projectIndex, projects } from "@/data/projects";
import { getWorld, useWorld } from "@/lib/store";
import { entrance } from "@/lib/entrance";
import { overviewZoom, platformPosition } from "@/lib/layout";

// True isometric direction (camera looks down this vector toward the target).
const ISO_DIR = new Vector3(1, Math.SQRT2 * 0.5774, 1).normalize();
const DISTANCE = 60;
const WORLD_UP = new Vector3(0, 1, 0);

// The landing view: higher, swung round, and much further away.
const INTRO_AZIMUTH = Math.PI / 4 + 0.95;
const INTRO_ELEVATION = 1.9;

// Panel dimensions mirrored from ProjectPanel so the platform stays visible.
export const DESKTOP_PANEL = 440;
const MOBILE_BREAKPOINT = 768;

const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * The only camera controller on the homepage. GSAP tweens the overview/focus
 * target; the scroll entrance blends from a distant view into that same pose.
 */
export function CameraRig() {
  const camRef = useRef<OrthoCam>(null);
  const size = useThree((s) => s.size);
  const focusedId = useWorld((s) => s.focusedId);
  const layout = useWorld((s) => s.layout);
  const reducedMotion = useWorld((s) => s.reducedMotion);

  // Screen-space axes of the fixed isometric view, in world units.
  const axes = useMemo(() => {
    const forward = ISO_DIR.clone().negate();
    const right = new Vector3().crossVectors(forward, WORLD_UP).normalize();
    const up = new Vector3().crossVectors(right, forward).normalize();
    return { right, up };
  }, []);

  const rig = useRef({ x: 0, y: 0, z: 0, zoom: 30 });
  const initialised = useRef(false);

  useEffect(() => {
    const { width: w, height: h } = size;
    const mobile = w < MOBILE_BREAKPOINT;
    const index = focusedId ? projectIndex(focusedId) : -1;

    const overview = overviewZoom(w, h, layout);
    let zoom = overview;
    const target = new Vector3(0, 0.2, 0);

    if (index >= 0) {
      const [px, pz] = platformPosition(index, projects.length, layout);
      target.set(px, 0.35, pz);
      if (mobile) {
        // Bottom sheet covers ~50% of the screen: push the platform upward.
        zoom = Math.min(w / 8.6, (h * 0.5) / 5.6);
        target.addScaledVector(axes.up, -(h * 0.25) / zoom);
      } else {
        zoom = Math.min((w - DESKTOP_PANEL - 40) / 9.4, h / 6.6);
        zoom = Math.max(zoom, overview * 1.6);
        target.addScaledVector(axes.right, (DESKTOP_PANEL + 20) / 2 / zoom);
      }
    }

    const to = { x: target.x, y: target.y, z: target.z, zoom };
    if (!initialised.current || reducedMotion) {
      Object.assign(rig.current, to);
      initialised.current = true;
      return;
    }
    const tween = gsap.to(rig.current, { ...to, duration: 1.5, ease: "power3.inOut" });
    return () => {
      tween.kill();
    };
  }, [focusedId, size, axes, layout, reducedMotion]);

  const dir = useMemo(() => new Vector3(), []);
  const intro = useMemo(() => new Vector3(), []);
  const target = useMemo(() => new Vector3(), []);
  const right = useMemo(() => new Vector3(), []);
  const up = useMemo(() => new Vector3(), []);

  useFrame(({ clock }) => {
    const cam = camRef.current;
    if (!cam) return;
    const world = getWorld();
    const { width: w, height: h } = size;
    const mobile = w < MOBILE_BREAKPOINT;

    // Reduced motion: no scroll-linked camera move, the world simply waits.
    const raw = world.focusedId || world.reducedMotion ? 1 : entrance.progress;
    const k = smooth(Math.min(1, Math.max(0, raw)));
    const away = 1 - k;

    // Phones get a simpler entrance: same angle, just a gentle zoom.
    const drift = mobile ? 0 : Math.sin(clock.elapsedTime * 0.06) * 0.18 * away;
    const azimuth = mobile ? Math.PI / 4 : INTRO_AZIMUTH + drift;
    intro.set(Math.sin(azimuth), mobile ? Math.SQRT2 * 0.5774 : INTRO_ELEVATION, Math.cos(azimuth)).normalize();
    dir.copy(intro).lerp(ISO_DIR, k).normalize();

    const { x, y, z, zoom: baseZoom } = rig.current;
    const zoom = baseZoom * (mobile ? 0.72 + 0.28 * k : 0.4 + 0.6 * k);
    target.set(x, y, z);

    // Keep the distant world clear of the landing text: right on desktop, up on phones.
    if (away > 0.001) {
      right.crossVectors(dir, WORLD_UP).multiplyScalar(-1).normalize();
      up.crossVectors(right, dir.clone().negate()).normalize();
      if (mobile) target.addScaledVector(up, -((h * 0.2) / zoom) * away);
      else target.addScaledVector(right, -((w * 0.2) / zoom) * away);
    }

    cam.position.copy(target).addScaledVector(dir, DISTANCE);
    cam.lookAt(target);
    if (cam.zoom !== zoom) {
      cam.zoom = zoom;
      cam.updateProjectionMatrix();
    }
  });

  return (
    <OrthographicCamera
      ref={camRef}
      makeDefault
      near={0.1}
      far={250}
      zoom={30}
      position={[DISTANCE, DISTANCE, DISTANCE]}
    />
  );
}
