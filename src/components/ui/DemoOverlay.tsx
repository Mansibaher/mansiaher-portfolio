"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { getProject } from "@/data/projects";
import { actions, useWorld } from "@/lib/store";
import { CloseIcon } from "./icons";
import { usePresence } from "./usePresence";
import { useFocusTrap } from "./useFocusTrap";

const loading = () => <p className="p-6 font-mono text-xs text-slate-500">Loading demo…</p>;
const DEMOS = {
  devpilot: dynamic(() => import("../demos/DevPilotDemo"), { loading }),
  "water-leak": dynamic(() => import("../demos/WaterLeakDemo"), { loading }),
  copilot: dynamic(() => import("../demos/CopilotDemo"), { loading }),
  mri: dynamic(() => import("../demos/MriDemo"), { loading }),
};

/** Readable full-size "portal" for a project's demo. */
export function DemoOverlay() {
  const open = useWorld((s) => s.demoOpen);
  const focusedId = useWorld((s) => s.focusedId);
  const ref = useRef<HTMLDivElement>(null);
  const project = usePresence(open ? getProject(focusedId) : null, ref, { autoAlpha: 0, scale: 0.97 }, { autoAlpha: 1, scale: 1 });
  useFocusTrap(ref, open && !!project);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!project) return null;
  const demo = project.demo;
  const Guided = demo.kind === "guided" ? DEMOS[demo.scenario] : null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-2 backdrop-blur-sm md:p-8"
      onClick={(e) => e.target === e.currentTarget && actions.closeDemo()}
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="demo-title"
        className={`panel flex max-h-full w-full max-w-5xl flex-col overflow-hidden rounded-2xl ${demo.kind === "live" ? "h-full" : ""}`}
        style={{ visibility: "hidden" }}
      >
        <header className="flex shrink-0 items-center gap-3 border-b border-white/5 px-4 py-3 md:px-5">
          <span className="hidden gap-1.5 sm:flex" aria-hidden>
            <i className="h-2.5 w-2.5 rounded-full bg-slate-700" />
            <i className="h-2.5 w-2.5 rounded-full bg-slate-700" />
            <i className="h-2.5 w-2.5 rounded-full bg-slate-700" />
          </span>
          <h2 id="demo-title" className="truncate font-mono text-sm text-slate-300">
            {project.title} · {demo.kind === "live" ? "live demo" : demo.kind === "guided" ? "guided demo" : "demo"}
          </h2>
          <button type="button" className="btn btn--small ml-auto" onClick={() => actions.closeDemo()}>
            <CloseIcon size={14} /> <span className="hidden sm:inline">Back to the workspace</span>
          </button>
        </header>

        {demo.kind === "live" && <iframe title={`${project.title} demo`} src={demo.url} className="w-full flex-1 bg-black" />}
        {demo.kind !== "live" && (
          <div className="min-h-0 flex-1 overflow-y-auto p-4 md:p-7">
            <div className="placeholder-banner" role="note">
              <strong className="font-semibold">{demo.kind === "guided" ? "Sample data" : "Placeholder"}</strong> ·{" "}
              {demo.kind === "guided" ? demo.dataNote : demo.note}
            </div>
            {Guided && (
              <div className="mt-6">
                <Guided project={project} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
