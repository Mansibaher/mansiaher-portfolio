"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode, useEffect, useRef, useState } from "react";
import type { ModelId } from "./ModelCanvas";

const ModelCanvas = dynamic(() => import("./ModelCanvas"), { ssr: false });

const MODELS: { id: ModelId; title: string; blurb: string }[] = [
  { id: "rack", title: "Server rack", blurb: "DataGuard: rows validated, bad ones set aside." },
  { id: "lens", title: "Code lens", blurb: "DevPilot AI: search the code, not the keywords." },
  { id: "pipes", title: "Pipe network", blurb: "Water-leak research: sensors, and one leak." },
  { id: "brain", title: "Brain scan", blurb: "Brain MRI classifier: a scan plane through the lobes." },
  { id: "ranking", title: "Ranked matches", blurb: "RoleMatch: best fit first, with evidence." },
];

/** Without WebGL the canvas throws; keep that inside this box instead of losing the page. */
class ModelBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <p className="m-show__none">This browser can&apos;t show 3D models.</p>
    ) : (
      this.props.children
    );
  }
}

/**
 * Small 3D models, one per project. The canvas loads only when the section is
 * near the screen and stops drawing when it scrolls away.
 */
export function ModelShowcase() {
  const [model, setModel] = useState<ModelId>("rack");
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [bloom, setBloom] = useState(false);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setBloom(!matchMedia("(pointer: coarse), (max-width: 767px)").matches);
    const el = stage.current;
    if (!el) return;
    const far = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "300px" });
    const on = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    far.observe(el);
    on.observe(el);
    return () => {
      far.disconnect();
      on.disconnect();
    };
  }, []);

  const current = MODELS.find((m) => m.id === model)!;
  return (
    <div className="m-show">
      <div className="m-show__tabs" role="group" aria-label="Choose a model">
        {MODELS.map((m) => (
          <button key={m.id} type="button" className="m-show__tab" aria-pressed={model === m.id} onClick={() => setModel(m.id)}>
            <strong>{m.title}</strong>
            <span>{m.blurb}</span>
          </button>
        ))}
      </div>
      <div className="m-show__stage" ref={stage}>
        {near && (
          <ModelBoundary>
            <div className="h-full" role="img" aria-label={`${current.title}: ${current.blurb} A slowly turning 3D model.`}>
              <ModelCanvas model={model} active={visible} bloom={bloom} />
            </div>
          </ModelBoundary>
        )}
        <p className="m-show__note">Illustrative model, not project data</p>
      </div>
    </div>
  );
}
