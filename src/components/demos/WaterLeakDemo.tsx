"use client";

import { useMemo, useState } from "react";
import type { Project } from "@/data/types";
import { seeded } from "@/lib/motion";
import { Card } from "./shared";

// A small synthetic network. Pressure residuals come from a simple
// distance-decay model plus noise — an illustration of the idea behind
// residual features, NOT the thesis data or model.

const NODES: { id: string; x: number; y: number; sensor: boolean }[] = [
  { id: "R", x: 40, y: 60, sensor: false },
  { id: "J1", x: 140, y: 60, sensor: true },
  { id: "J2", x: 260, y: 50, sensor: true },
  { id: "J3", x: 380, y: 70, sensor: true },
  { id: "J4", x: 140, y: 170, sensor: true },
  { id: "J5", x: 260, y: 170, sensor: true },
  { id: "J6", x: 380, y: 180, sensor: true },
  { id: "J7", x: 140, y: 270, sensor: true },
  { id: "J8", x: 260, y: 280, sensor: true },
  { id: "J9", x: 380, y: 270, sensor: true },
];
const PIPES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [1, 4], [2, 5], [3, 6], [4, 5], [5, 6], [4, 7], [5, 8], [6, 9], [7, 8], [8, 9],
];

function shortestDistances(fromPipe: number) {
  // Leak sits at the pipe midpoint: seed Dijkstra with both endpoints.
  const [a, b] = PIPES[fromPipe];
  const len = (i: number, j: number) => Math.hypot(NODES[i].x - NODES[j].x, NODES[i].y - NODES[j].y);
  const half = len(a, b) / 2;
  const dist = NODES.map(() => Infinity);
  dist[a] = half;
  dist[b] = half;
  const done = new Set<number>();
  while (done.size < NODES.length) {
    let u = -1;
    dist.forEach((d, i) => {
      if (!done.has(i) && (u < 0 || d < dist[u])) u = i;
    });
    done.add(u);
    PIPES.forEach(([p, q]) => {
      const v = p === u ? q : q === u ? p : -1;
      if (v >= 0) dist[v] = Math.min(dist[v], dist[u] + len(p, q));
    });
  }
  return dist;
}

export default function WaterLeakDemo({ project }: { project: Project }) {
  const [leak, setLeak] = useState<number | null>(null);
  const [noise, setNoise] = useState(0.1);
  const [seed, setSeed] = useState(1);

  const readings = useMemo(() => {
    if (leak === null) return null;
    const dist = shortestDistances(leak);
    const rand = seeded(seed * 97 + leak);
    return NODES.map((n, i) =>
      n.sensor ? Math.max(0, 1.6 * Math.exp(-dist[i] / 90) + (rand() - 0.5) * 2 * noise * 0.6) : 0,
    );
  }, [leak, noise, seed]);

  const predicted = readings ? readings.indexOf(Math.max(...readings)) : null;
  const correct = leak !== null && predicted !== null && PIPES[leak].includes(predicted);
  const localization = project.results[0];

  return (
    <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
      <div>
        <p className="mb-3 text-sm text-slate-400">
          <strong className="text-slate-200">Click any pipe</strong> to inject a leak. Sensors report the pressure residual ΔP (baseline minus current), and the
          sensor with the largest drop is flagged as the likely location.
        </p>
        <svg viewBox="0 0 420 320" className="w-full rounded-xl border border-white/5 bg-[#06101a]" role="group" aria-label="Synthetic water network">
          {PIPES.map(([a, b], i) => (
            <g key={i}>
              <line x1={NODES[a].x} y1={NODES[a].y} x2={NODES[b].x} y2={NODES[b].y} className="pipe" data-leak={leak === i || undefined} />
              <line
                x1={NODES[a].x}
                y1={NODES[a].y}
                x2={NODES[b].x}
                y2={NODES[b].y}
                stroke="transparent"
                strokeWidth={18}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`Inject leak on pipe ${NODES[a].id}–${NODES[b].id}`}
                onClick={() => setLeak(i)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setLeak(i))}
              />
              {leak === i && (
                <circle cx={(NODES[a].x + NODES[b].x) / 2} cy={(NODES[a].y + NODES[b].y) / 2} r={9} className="leak-pulse" />
              )}
            </g>
          ))}
          {NODES.map((n, i) => {
            const v = readings?.[i] ?? 0;
            return (
              <g key={n.id} transform={`translate(${n.x} ${n.y})`}>
                {n.sensor ? (
                  <circle r={8 + v * 7} className="sensor" data-flag={predicted === i || undefined} style={{ opacity: 0.55 + Math.min(0.45, v) }} />
                ) : (
                  <rect x={-12} y={-12} width={24} height={24} rx={4} className="reservoir" />
                )}
                <text y={-16} textAnchor="middle" className="node-label">{n.id}</text>
              </g>
            );
          })}
        </svg>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-400">
          <label className="flex items-center gap-2">
            Sensor noise
            <input type="range" min={0} max={0.5} step={0.05} value={noise} onChange={(e) => setNoise(+e.target.value)} />
            <span className="font-mono">{Math.round(noise * 100)}%</span>
          </label>
          <button type="button" className="btn btn--small" onClick={() => setLeak(Math.floor(Math.random() * PIPES.length))}>
            Random leak
          </button>
          <button type="button" className="btn btn--small" disabled={leak === null} onClick={() => setSeed((s) => s + 1)}>
            Resample noise
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <Card title="Sensor residuals ΔP" tag="Synthetic">
          {readings ? (
            <ul className="space-y-1.5" aria-live="polite">
              {NODES.map((n, i) =>
                n.sensor ? (
                  <li key={n.id} className="grid grid-cols-[28px_1fr_44px] items-center gap-2 font-mono text-[11px]">
                    <span className={predicted === i ? "text-amber-300" : "text-slate-400"}>{n.id}</span>
                    <span className="h-2 rounded bg-white/5">
                      <span className="block h-2 rounded" style={{ width: `${Math.min(100, (readings[i] / 1.7) * 100)}%`, background: predicted === i ? "#fbbf24" : "#38bdf8" }} />
                    </span>
                    <span className="text-right text-slate-500">{readings[i].toFixed(2)}</span>
                  </li>
                ) : null,
              )}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">No leak yet. Pick a pipe on the network.</p>
          )}
          {readings && (
            <p className={`mt-3 text-sm ${correct ? "text-emerald-300" : "text-amber-300"}`}>
              Flagged {NODES[predicted!].id}: {correct ? "next to the leaking pipe ✓" : "not adjacent; noise fooled the simple rule"}
            </p>
          )}
        </Card>
        <Card title="How the thesis approaches it">
          <ol className="list-decimal space-y-1.5 pl-4 text-[13px] leading-relaxed text-slate-400 marker:text-slate-600">
            <li>Simulate many leak scenarios on benchmark networks (EPANET/WNTR, LeakDB).</li>
            <li>Build the residual vector X = (ΔP₁ … ΔPₙ) across all sensors.</li>
            <li>Train classifiers (Random Forest, XGBoost, SVM) to detect leaks and predict the leaking node.</li>
          </ol>
          {localization && (
            <p className="mt-3 text-xs text-slate-500">
              Real result: {localization.label}: <span className="font-mono text-cyan-300">{localization.value}</span> ({localization.source})
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}
