"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { projects, statusLabel } from "@/data/projects";
import { profile } from "@/data/profile";
import { actions, getWorld, type QuickSection, useWorld } from "@/lib/store";
import {
  AboutSection,
  ContactSection,
  ExperienceSection,
  ResearchSection,
  ResumeSection,
  SectionTitle,
  SkillsSection,
  WorkbenchSection,
} from "../sections/ProfileSections";
import { CloseIcon } from "./icons";
import { usePresence } from "./usePresence";
import { useFocusTrap } from "./useFocusTrap";

export const QUICK_NAV: { id: QuickSection; label: string }[] = [
  { id: "projects", label: "Projects" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "research", label: "Research" },
  { id: "workbench", label: "Workbench" },
  { id: "contact", label: "Resume & contact" },
];

/** Recruiter-friendly flat view: everything important, no 3D required. */
export function QuickView() {
  const open = useWorld((s) => s.quickViewOpen);
  const section = useWorld((s) => s.quickSection);
  const ref = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const shown = usePresence(open ? true : null, ref, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0 });
  useFocusTrap(ref, open && !!shown);

  useEffect(() => {
    if (!open || !shown) return;
    const id = window.setTimeout(() => {
      const target = section ? document.getElementById(`qv-${section}`) : null;
      if (target && scroller.current) {
        scroller.current.scrollTo({ top: target.offsetTop - 16, behavior: getWorld().reducedMotion ? "auto" : "smooth" });
      } else scroller.current?.scrollTo({ top: 0 });
    }, 80);
    return () => window.clearTimeout(id);
  }, [open, shown, section]);

  if (!shown) return null;

  const jump = (id: QuickSection) => {
    const target = document.getElementById(`qv-${id}`);
    if (target && scroller.current) scroller.current.scrollTo({ top: target.offsetTop - 16, behavior: getWorld().reducedMotion ? "auto" : "smooth" });
  };

  return (
    <div
      className="fixed inset-0 z-40 flex justify-center bg-black/70 p-2 backdrop-blur-md md:p-8"
      onClick={(e) => e.target === e.currentTarget && actions.closeQuickView()}
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="qv-title"
        className="panel relative flex h-full w-full max-w-5xl overflow-hidden rounded-2xl"
        style={{ visibility: "hidden" }}
      >
        {/* Side navigation (desktop) */}
        <nav aria-label="Quick View sections" className="hidden w-52 shrink-0 flex-col border-r border-white/5 p-5 md:flex">
          <p className="eyebrow">Quick View</p>
          <h2 id="qv-title" className="mt-1 font-semibold text-white">{profile.name}</h2>
          <p className="mt-0.5 text-xs text-slate-500">{profile.headline}</p>
          <ul className="mt-6 space-y-0.5">
            {QUICK_NAV.map((n) => (
              <li key={n.id}>
                <button type="button" className="qv-nav" onClick={() => jump(n.id)}>
                  {n.label}
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-auto space-y-2 text-xs">
            <Link className="link block" href="/tour">Take a Tour →</Link>
            <Link className="link block" href="/about">Open as a page ↗</Link>
            <button type="button" className="link" onClick={() => actions.closeQuickView()}>
              ← Back to the 3D world
            </button>
          </div>
        </nav>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center gap-3 border-b border-white/5 px-4 py-3 md:hidden">
            <p className="font-semibold text-white">Quick View</p>
            <select
              className="input !w-auto !py-1 text-sm"
              aria-label="Jump to section"
              onChange={(e) => jump(e.target.value as QuickSection)}
              defaultValue=""
            >
              <option value="" disabled>Jump to…</option>
              {QUICK_NAV.map((n) => (
                <option key={n.id} value={n.id}>{n.label}</option>
              ))}
            </select>
            <button type="button" className="icon-btn ml-auto" onClick={() => actions.closeQuickView()} aria-label="Close Quick View">
              <CloseIcon />
            </button>
          </header>
          <button type="button" className="icon-btn absolute right-4 top-4 max-md:hidden!" onClick={() => actions.closeQuickView()} aria-label="Close Quick View">
            <CloseIcon />
          </button>

          <div ref={scroller} className="relative min-h-0 flex-1 space-y-14 overflow-y-auto px-5 py-6 md:px-10 md:py-9">
            <section id="qv-projects" aria-labelledby="qv-h-projects">
              <SectionTitle id="qv-h-projects" eyebrow="Flagship work" title="Projects" />
              <ul className="grid gap-3 sm:grid-cols-2">
                {projects.map((p) => (
                  <li key={p.id} className="flex flex-col rounded-xl border border-white/5 bg-white/[0.015] p-4">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-medium text-white">{p.title}</p>
                      <span className="chip chip--status shrink-0">{statusLabel[p.status]}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">{p.category}</p>
                    <p className="mt-2 text-[13px] leading-relaxed text-slate-400">{p.tagline}</p>
                    <div className="mt-auto flex flex-wrap gap-2 pt-4">
                      <button type="button" className="btn btn--small" onClick={() => actions.focus(p.id)}>
                        Explore in 3D
                      </button>
                      <Link className="btn btn--small" href={`/projects/${p.id}`}>Details</Link>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section id="qv-about" aria-labelledby="qv-h-about">
              <SectionTitle id="qv-h-about" eyebrow="Hello" title="About me" />
              <AboutSection />
            </section>

            <section id="qv-skills" aria-labelledby="qv-h-skills">
              <SectionTitle id="qv-h-skills" eyebrow="Toolbox" title="Skills" />
              <SkillsSection />
            </section>

            <section id="qv-experience" aria-labelledby="qv-h-exp">
              <SectionTitle id="qv-h-exp" eyebrow="Background" title="Experience & education" />
              <ExperienceSection />
            </section>

            <section id="qv-research" aria-labelledby="qv-h-research">
              <SectionTitle id="qv-h-research" eyebrow="Master's thesis" title="Research" />
              <ResearchSection onOpenProject={(id) => actions.focus(id)} />
            </section>

            <section id="qv-workbench" aria-labelledby="qv-h-work">
              <SectionTitle id="qv-h-work" eyebrow="Other projects" title="Workbench" />
              <WorkbenchSection />
            </section>

            <section id="qv-contact" aria-labelledby="qv-h-contact" className="grid gap-10 pb-6 md:grid-cols-2">
              <div>
                <SectionTitle id="qv-h-contact" eyebrow="Resume" title="Resume" />
                <ResumeSection />
              </div>
              <div>
                <SectionTitle eyebrow="Say hello" title="Contact" />
                <ContactSection />
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
