"use client";

import { useEffect, useRef, useState } from "react";
import type { Project } from "@/data/types";
import { brainSlice } from "../scene/primitives/textures";
import { Card } from "./shared";

// Explains the classifier's pipeline using synthetic, procedurally drawn
// "scans". No real MRI images and no real model outputs are shown.

const SAMPLES = [
  { id: 1, seed: 3, label: "Synthetic sample A" },
  { id: 2, seed: 11, label: "Synthetic sample B" },
  { id: 3, seed: 27, label: "Synthetic sample C" },
];

const PIPELINE = [
  { name: "Input scan", detail: "Axial MRI slice" },
  { name: "Preprocess", detail: "Resize, normalize, augment (training only)" },
  { name: "Pretrained CNN", detail: "Fine-tuned with transfer learning" },
  { name: "Class scores", detail: "Softmax over tumor classes" },
  { name: "Grad-CAM", detail: "Gradients of the predicted class to find influential regions" },
];

export default function MriDemo({ project }: { project: Project }) {
  const [sample, setSample] = useState(SAMPLES[0]);
  const [overlay, setOverlay] = useState(true);
  const [opacity, setOpacity] = useState(0.8);
  const base = useRef<HTMLCanvasElement>(null);
  const heat = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const draw = (c: HTMLCanvasElement | null, withHeat: boolean) => {
      if (!c) return;
      const ctx = c.getContext("2d")!;
      ctx.clearRect(0, 0, c.width, c.height);
      if (!withHeat) {
        ctx.fillStyle = "#020406";
        ctx.fillRect(0, 0, c.width, c.height);
        brainSlice(ctx, c.width / 2, c.height / 2, c.width * 0.42, sample.seed, false);
      } else {
        // Heat-only layer: draw the full slice with heat, then keep only the heat.
        const tmp = document.createElement("canvas");
        tmp.width = c.width;
        tmp.height = c.height;
        const t = tmp.getContext("2d")!;
        brainSlice(t, c.width / 2, c.height / 2, c.width * 0.42, sample.seed, true);
        ctx.drawImage(tmp, 0, 0);
      }
    };
    draw(base.current, false);
    draw(heat.current, true);
  }, [sample]);

  return (
    <div>
      <p className="notice mb-5">{project.disclaimer}</p>
      <div className="grid gap-5 md:grid-cols-[1fr_1.1fr]">
        <div>
          <div className="relative mx-auto aspect-square w-full max-w-[380px] overflow-hidden rounded-xl border border-white/5">
            <canvas ref={base} width={380} height={380} className="absolute inset-0 h-full w-full" aria-label={`${sample.label}, a synthetic illustration`} role="img" />
            <canvas
              ref={heat}
              width={380}
              height={380}
              className="absolute inset-0 h-full w-full transition-opacity duration-300"
              style={{ opacity: overlay ? opacity : 0 }}
              aria-hidden
            />
            <span className="absolute left-2 top-2 rounded bg-black/70 px-2 py-0.5 font-mono text-[10px] text-amber-300">SYNTHETIC · NOT A REAL MRI</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Choose a synthetic sample">
            {SAMPLES.map((s) => (
              <button key={s.id} type="button" role="radio" aria-checked={sample.id === s.id} className={`chip chip--button ${sample.id === s.id ? "chip--active" : ""}`} onClick={() => setSample(s)}>
                {s.label}
              </button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-400">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={overlay} onChange={(e) => setOverlay(e.target.checked)} /> Grad-CAM overlay
            </label>
            <label className="flex items-center gap-2">
              Opacity
              <input type="range" min={0.2} max={1} step={0.05} value={opacity} onChange={(e) => setOpacity(+e.target.value)} disabled={!overlay} />
            </label>
          </div>
        </div>

        <div className="space-y-4">
          <Card title="Inference pipeline">
            <ol className="space-y-2">
              {PIPELINE.map((p, i) => (
                <li key={p.name} className="flex gap-3 text-[13px]">
                  <span className="font-mono text-xs text-sky-200">{i + 1}</span>
                  <span>
                    <span className="text-white">{p.name}</span> <span className="text-slate-400">· {p.detail}</span>
                  </span>
                </li>
              ))}
            </ol>
          </Card>
          <Card title="Prediction" tag="Awaiting verified samples">
            <p className="text-[13px] leading-relaxed text-slate-400">
              Real predictions and Grad-CAM maps will appear here once verified sample outputs from the trained model are added. To avoid implying model
              output, no class scores are shown for these synthetic images.
            </p>
          </Card>
          <Card title="Reading a Grad-CAM map">
            <p className="text-[13px] leading-relaxed text-slate-400">
              Warm regions mark the pixels whose activations most increased the predicted class&apos;s score. A heatmap outside the brain, or on scanner
              artifacts, is a warning sign that the model learned a shortcut. That is exactly what explainability is meant to catch.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
