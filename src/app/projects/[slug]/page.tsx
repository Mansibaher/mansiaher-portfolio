import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, projects } from "@/data/projects";
import { SITE_NAME } from "@/lib/site";
import { StaticShell } from "@/components/sections/StaticShell";
import {
  ProjectArchitecture,
  ProjectBadges,
  ProjectEngineering,
  ProjectOverview,
  ProjectResults,
} from "@/components/sections/ProjectSections";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.id }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  return {
    title: `${p.title} · ${SITE_NAME}`,
    description: p.tagline,
    alternates: { canonical: `/projects/${p.id}` },
    openGraph: { title: p.title, description: p.tagline, type: "article" },
  };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();
  const i = projects.indexOf(p);
  const next = projects[(i + 1) % projects.length];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: p.title,
    description: p.tagline,
    author: { "@type": "Person", name: "Mansi Aher" },
    codeRepository: p.links.find((l) => l.label === "GitHub")?.url,
  };

  return (
    <StaticShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p className="eyebrow">Project</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white md:text-4xl">{p.title}</h1>
      <div className="mt-4">
        <ProjectBadges project={p} />
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        <Link className="btn btn--primary" href={`/?project=${p.id}`}>
          Explore in 3D + guided demo
        </Link>
      </div>

      <div className="mt-12 grid gap-12 md:grid-cols-2">
        <section aria-labelledby="h-overview" className="md:col-span-2">
          <h2 id="h-overview" className="page-h2">Overview</h2>
          <ProjectOverview project={p} />
        </section>
        <section aria-labelledby="h-arch">
          <h2 id="h-arch" className="page-h2">Architecture</h2>
          <ProjectArchitecture project={p} />
        </section>
        <section aria-labelledby="h-eng">
          <h2 id="h-eng" className="page-h2">Engineering</h2>
          <ProjectEngineering project={p} />
        </section>
        <section aria-labelledby="h-results" className="md:col-span-2">
          <h2 id="h-results" className="page-h2">Results &amp; roadmap</h2>
          <ProjectResults project={p} />
        </section>
      </div>

      <nav aria-label="More projects" className="mt-16 flex justify-between border-t border-white/5 pt-6 text-sm">
        <Link className="link" href="/about">About Mansi</Link>
        <Link className="link" href={`/projects/${next.id}`}>Next: {next.title} →</Link>
      </nav>
    </StaticShell>
  );
}
