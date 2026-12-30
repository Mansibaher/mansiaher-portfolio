"use client";

import Link from "next/link";
import { useRef } from "react";
import { getProject, projectIndex, projects } from "@/data/projects";
import type { Project } from "@/data/types";
import { actions, useWorld } from "@/lib/store";
import { CaseStudy, ProjectBadges, ProjectMedia } from "../sections/CaseStudy";
import { CloseIcon } from "./icons";
import { usePresence } from "./usePresence";

export function ProjectPanel() {
  const focusedId = useWorld((s) => s.focusedId);
  const ref = useRef<HTMLElement>(null);
  const project = usePresence(getProject(focusedId), ref, { autoAlpha: 0, x: 24 }, { autoAlpha: 1, x: 0 });
  if (!project) return null;

  return (
    <aside
      ref={ref}
      aria-label={`${project.title} details`}
      className="panel fixed z-30 flex flex-col overflow-hidden
        inset-x-2 bottom-2 h-[50dvh] rounded-2xl
        md:inset-x-auto md:right-5 md:top-20 md:bottom-5 md:h-auto md:w-[420px]"
      style={{ visibility: "hidden" }}
    >
      <PanelBody key={project.id} project={project} />
    </aside>
  );
}

function PanelBody({ project }: { project: Project }) {
  const index = projectIndex(project.id);
  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];

  return (
    <>
      <header className="shrink-0 border-b border-white/5 px-5 pb-4 pt-5 md:px-6 md:pt-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="eyebrow">
              Project {index + 1} / {projects.length}
            </p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight text-white md:text-2xl">{project.title}</h2>
          </div>
          <button type="button" className="icon-btn" onClick={() => actions.unfocus()} aria-label="Close and return to overview">
            <CloseIcon />
          </button>
        </div>
        <div className="mt-3">
          <ProjectBadges project={project} />
        </div>
      </header>

      <div tabIndex={0} role="region" aria-label={`About ${project.title}`} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-5 py-5 md:px-6">
        <p className="mb-5 text-[15px] leading-relaxed text-slate-200">{project.summary}</p>
        <ProjectMedia project={project} />
        <CaseStudy project={project} heading="h3" />
      </div>

      <footer className="shrink-0 border-t border-white/5 px-5 py-3.5 md:px-6">
        <div className="flex items-center gap-2">
          <button type="button" className="btn btn--primary flex-1" onClick={() => actions.openDemo()}>
            {project.demo.kind === "guided" ? "Open guided demo" : project.video ? "Watch the recording" : "View the screenshot"}
          </button>
          <button type="button" className="icon-btn !border-white/10" onClick={() => actions.focus(prev.id)} aria-label={`Previous project: ${prev.title}`}>
            ←
          </button>
          <button type="button" className="icon-btn !border-white/10" onClick={() => actions.focus(next.id)} aria-label={`Next project: ${next.title}`}>
            →
          </button>
        </div>
        <div className="mt-2 flex justify-between text-[11px] text-slate-500">
          <span className="hidden md:inline">Tip: click the floating screen · ←/→ switch · Esc back</span>
          <Link className="link" href={`/projects/${project.id}`}>
            Full project page
          </Link>
        </div>
      </footer>
    </>
  );
}
