import type { Metadata } from "next";
import Link from "next/link";
import { projects, statusLabel } from "@/data/projects";
import { profile } from "@/data/profile";
import { SITE_NAME } from "@/lib/site";
import { StaticShell } from "@/components/sections/StaticShell";
import {
  AboutSection,
  ContactSection,
  ExperienceSection,
  ResearchSection,
  ResumeSection,
  SectionTitle,
  SkillsSection,
  WorkbenchSection,
} from "@/components/sections/ProfileSections";

export const metadata: Metadata = {
  title: `About · ${SITE_NAME}`,
  description: `${profile.name}: ${profile.headline}. Projects, research, experience and contact.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <StaticShell>
      <h1 className="text-3xl font-semibold tracking-tight text-white md:text-4xl">{profile.name}</h1>
      <p className="mt-2 text-slate-400">{profile.headline}</p>

      <div className="mt-12 space-y-16">
        <section aria-labelledby="h-about">
          <SectionTitle id="h-about" eyebrow="Hello" title="About me" />
          <AboutSection />
        </section>
        <section aria-labelledby="h-projects">
          <SectionTitle id="h-projects" eyebrow="Flagship work" title="Projects" />
          <ul className="grid gap-3 sm:grid-cols-2">
            {projects.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/projects/${p.id}`}
                  className="block rounded-xl border border-white/5 bg-white/[0.015] p-4 transition-colors hover:border-cyan-300/30"
                >
                  <span className="flex items-start justify-between gap-2">
                    <span className="font-medium text-white">{p.title}</span>
                    <span className="chip chip--status">{statusLabel[p.status]}</span>
                  </span>
                  <span className="mt-2 block text-[13px] leading-relaxed text-slate-400">{p.tagline}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="h-skills">
          <SectionTitle id="h-skills" eyebrow="Toolbox" title="Skills" />
          <SkillsSection />
        </section>
        <section aria-labelledby="h-exp">
          <SectionTitle id="h-exp" eyebrow="Background" title="Experience & education" />
          <ExperienceSection />
        </section>
        <section aria-labelledby="h-research">
          <SectionTitle id="h-research" eyebrow="Master's thesis" title="Research" />
          <ResearchSection />
        </section>
        <section aria-labelledby="h-work">
          <SectionTitle id="h-work" eyebrow="Other projects" title="Workbench" />
          <WorkbenchSection />
        </section>
        <section className="grid gap-10 md:grid-cols-2">
          <div>
            <SectionTitle eyebrow="Resume" title="Resume" />
            <ResumeSection />
          </div>
          <div>
            <SectionTitle eyebrow="Say hello" title="Contact" />
            <ContactSection />
          </div>
        </section>
      </div>
    </StaticShell>
  );
}
