import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, projectIndex, projects } from "@/data/projects";
import { StaticShell } from "@/components/sections/StaticShell";
import { CaseStudy, ProjectBadges, ProjectLinks, ProjectMedia } from "@/components/sections/CaseStudy";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.id }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProject((await params).slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.summary,
    alternates: { canonical: `/projects/${p.id}` },
    openGraph: { title: p.title, description: p.summary, type: "article" },
  };
}

export default async function ProjectPage({ params }: Props) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  const next = projects[(projectIndex(p.id) + 1) % projects.length];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: p.title,
    description: p.summary,
    author: { "@type": "Person", name: "Mansi Aher" },
    codeRepository: p.links.find((l) => l.label === "GitHub")?.url,
  };

  return (
    <StaticShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <h1 className="text-3xl font-semibold tracking-tight text-white md:text-4xl">{p.title}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-300">{p.summary}</p>
      <div className="mt-5">
        <ProjectBadges project={p} />
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
        <ProjectLinks project={p} />
        <Link className="link text-sm" href={`/world?project=${p.id}`} prefetch={false}>
          See it in the 3D workspace
        </Link>
      </div>
      <div className="mt-10">
        <ProjectMedia project={p} />
      </div>
      <CaseStudy project={p} heading="h2" />
      <nav aria-label="More projects" className="mt-16 flex justify-between gap-4 border-t border-white/5 pt-6 text-sm">
        <Link className="link" href="/#work">All projects</Link>
        <Link className="link" href={`/projects/${next.id}`}>Next: {next.title} →</Link>
      </nav>
    </StaticShell>
  );
}
