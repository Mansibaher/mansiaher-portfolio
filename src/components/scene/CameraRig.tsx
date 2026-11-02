"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrthographicCamera as OrthoCam, Vector3 } from "three";
import { OrthographicCamera } from "@react-three/drei";
import gsap from "gsap";
import { projectIndex, projects } from "@/data/projects";
import { useWorld } from "@/lib/store";
import { overviewZoom, platformPosition } from "@/lib/layout";

// True isometric direction (camera looks down this vector toward the target).
const ISO_DIR = new Vector3(1, Math.SQRT2 * 0.5774, 1).normalize();
const DISTANCE = 60;
const WORLD_UP = new Vector3(0, 1, 0);

// Panel dimensions mirrored from ProjectPanel so the platform stays visible.
export const DESKTOP_PANEL = 440;
const MOBILE_BREAKPOINT = 768;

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

  useFrame(() => {
    const cam = camRef.current;
    if (!cam) return;
    const { x, y, z, zoom } = rig.current;
    cam.position.set(x, y, z).addScaledVector(ISO_DIR, DISTANCE);
    cam.lookAt(x, y, z);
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
