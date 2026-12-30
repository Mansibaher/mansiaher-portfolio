"use client";

import type { ReactNode } from "react";

// Building blocks shared by the guided demos.

export function Steps({
  steps,
  current,
  onSelect,
}: {
  steps: string[];
  current: number;
  onSelect: (i: number) => void;
}) {
  return (
    <ol className="steps" aria-label="Demo steps">
      {steps.map((s, i) => (
        <li key={s}>
          <button
            type="button"
            className="step"
            data-state={i < current ? "done" : i === current ? "current" : "todo"}
            aria-current={i === current ? "step" : undefined}
            onClick={() => onSelect(i)}
          >
            <span className="step__n">{i + 1}</span>
            <span className="step__label">{s}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}

export function Card({ title, children, tag }: { title?: string; children: ReactNode; tag?: string }) {
  return (
    <section className="min-w-0 rounded-xl border border-white/5 bg-white/[0.02] p-4">
      {(title || tag) && (
        <div className="mb-3 flex items-center justify-between gap-2">
          {title && <h3 className="text-sm font-medium text-white">{title}</h3>}
          {tag && <span className="chip chip--warn">{tag}</span>}
        </div>
      )}
      {children}
    </section>
  );
}

export function Code({ children }: { children: ReactNode }) {
  return <pre className="code-block">{children}</pre>;
}

export function StepNav({ step, count, onStep }: { step: number; count: number; onStep: (n: number) => void }) {
  return (
    <div className="mt-5 flex justify-between gap-2">
      <button type="button" className="btn btn--small" disabled={step === 0} onClick={() => onStep(step - 1)}>
        ← Previous
      </button>
      <button type="button" className="btn btn--small btn--primary" disabled={step === count - 1} onClick={() => onStep(step + 1)}>
        Next step →
      </button>
    </div>
  );
}
