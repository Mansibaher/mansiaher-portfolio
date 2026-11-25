import type { Metadata } from "next";
import Link from "next/link";
import { education, experience, profile } from "@/data/profile";
import { featured, more, skillGroups } from "@/data/showcase";
import { FeaturedCard, MoreCard, SectionHead } from "@/components/home/HomeParts";
import { SITE_TITLE, SITE_URL } from "@/lib/site";
import "./home.css";

export const metadata: Metadata = {
  title: { absolute: SITE_TITLE },
  alternates: { canonical: "/" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  url: SITE_URL,
  jobTitle: "Software Engineer",
  description: profile.headline,
  address: { "@type": "PostalAddress", addressLocality: "Los Angeles", addressRegion: "CA", addressCountry: "US" },
  alumniOf: education.map((e) => ({ "@type": "CollegeOrUniversity", name: e.school })),
  sameAs: [profile.contact.github, profile.contact.linkedin],
};

const resume = profile.resumeUrl;

export default function Home() {
  return (
    <div className="h-root">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <a className="h-skip" href="#projects">Skip to projects</a>

      <header className="h-bar">
        <div className="h-wrap h-bar__inner">
          <Link href="/" className="h-mark" aria-label="Mansi Aher, home">
            <span className="h-mark__prompt" aria-hidden>~/</span>mansi-aher
          </Link>
          <nav aria-label="Main" className="h-nav">
            <a href="#projects">Projects</a>
            <a href="#experience" className="h-nav__wide">Experience</a>
            <a href="#contact">Contact</a>
            {resume && (
              <a href={resume} className="h-nav__cta" target="_blank" rel="noreferrer">
                Résumé<span className="sr-only"> (PDF, opens in a new tab)</span>
              </a>
            )}
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="h-hero h-wrap" aria-labelledby="hero-name">
          <div className="h-hero__mosaic" aria-hidden>
            {featured.map((p) => (
              <picture key={p.id} style={{ "--accent": p.accent } as React.CSSProperties}>
                <source srcSet={`${p.image.base}.webp`} type="image/webp" />
                {/* eslint-disable-next-line @next/next/no-img-element -- decorative preview, pre-sized static file */}
                <img src={`${p.image.base}.jpg`} alt="" width={p.image.width} height={p.image.height} loading="lazy" decoding="async" />
              </picture>
            ))}
          </div>
          <p className="h-hero__eyebrow">Software engineer · Los Angeles, CA</p>
          <h1 id="hero-name" className="h-hero__name">{profile.name}</h1>
          <p className="h-hero__headline">Backend, AI/ML &amp; intelligent systems</p>
          <p className="h-hero__lede">
            I build intelligent software, from scalable backend systems and AI-powered applications to machine learning
            solutions for real-world problems. M.S. in Computer Science, California State University, Los Angeles (2026).
          </p>
          <div className="h-hero__ctas">
            <a className="h-btn h-btn--solid h-btn--lg" href="#projects">
              See projects <span aria-hidden>↓</span>
            </a>
            {resume && (
              <a className="h-btn h-btn--lg" href={resume} download>
                Résumé <span className="h-dim">(PDF)</span>
              </a>
            )}
            <a className="h-btn h-btn--lg" href="#contact">
              Contact
            </a>
          </div>
          <nav className="h-hero__jump" aria-label="Featured projects">
            <span className="h-hero__jump-label">Featured</span>
            {featured.map((p) => (
              <a key={p.id} href={`#${p.id}`} style={{ "--accent": p.accent } as React.CSSProperties}>
                {p.title.replace("AI-Enabled ", "")}
              </a>
            ))}
          </nav>
          <p className="h-hero__alt">
            Prefer to explore?{" "}
            <Link className="h-link" href="/world" prefetch={false}>
              Open the interactive 3D workspace <span aria-hidden>→</span>
            </Link>
          </p>
        </section>

        <section id="projects" className="h-section h-section--first h-wrap" aria-labelledby="projects-h">
          <SectionHead
            id="projects-h"
            index="01"
            label="Selected work"
            title="Things I've built"
            intro="Four projects, each with a real screenshot, the problem, what I built and one result you can check at its source."
          />
          <div className="h-projects">
            {featured.map((p, i) => (
              <FeaturedCard key={p.id} p={p} index={i} />
            ))}
          </div>
        </section>

        <section className="h-section h-wrap" aria-labelledby="more-h">
          <SectionHead id="more-h" index="02" label="More projects" title="Also on my workbench" />
          <div className="h-more-grid">
            {more.map((p) => (
              <MoreCard key={p.title} p={p} />
            ))}
          </div>
        </section>

        <section id="experience" className="h-section h-wrap" aria-labelledby="experience-h">
          <SectionHead id="experience-h" index="03" label="Experience & education" title="Where I've worked and studied" />
          <div className="h-cv">
            <div>
              <h3 className="h-cv__h">Experience</h3>
              <ol className="h-timeline">
                {experience.map((e) => (
                  <li key={e.role + e.org}>
                    <p className="h-timeline__when">{e.period}</p>
                    <p className="h-timeline__role">{e.role}</p>
                    <p className="h-timeline__org">
                      {e.org}
                      {e.location ? ` · ${e.location}` : ""}
                    </p>
                    <ul className="h-timeline__points">
                      {e.points.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h3 className="h-cv__h">Education</h3>
              <ol className="h-timeline">
                {education.map((e) => (
                  <li key={e.degree}>
                    <p className="h-timeline__when">{e.period}</p>
                    <p className="h-timeline__role">{e.degree}</p>
                    <p className="h-timeline__org">{e.school}</p>
                    {e.details && (
                      <ul className="h-timeline__points">
                        {e.details.map((d) => (
                          <li key={d}>{d}</li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ol>
              <p className="h-cv__more">
                The full history is in my{" "}
                {resume ? (
                  <a className="h-link" href={resume} target="_blank" rel="noreferrer">
                    résumé (PDF)
                  </a>
                ) : (
                  "résumé"
                )}
                .
              </p>
            </div>
          </div>
        </section>

        <section className="h-section h-wrap" aria-labelledby="skills-h">
          <SectionHead id="skills-h" index="04" label="Skills" title="Tools I use" />
          <dl className="h-skills">
            {skillGroups.map((g) => (
              <div key={g.group}>
                <dt>{g.group}</dt>
                <dd>{g.items.join(" · ")}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="contact" className="h-section h-wrap h-contact" aria-labelledby="contact-h">
          <SectionHead
            id="contact-h"
            index="05"
            label="Contact"
            title="Let's talk"
            intro="I'm looking for software engineering roles in backend, AI/ML and intelligent systems. Email is the quickest way to reach me."
          />
          <div className="h-contact__actions">
            <a className="h-btn h-btn--solid h-btn--lg" href={`mailto:${profile.contact.email}`}>
              {profile.contact.email}
            </a>
            <a className="h-btn h-btn--lg" href={profile.contact.linkedin} target="_blank" rel="noreferrer">
              LinkedIn <span aria-hidden className="h-ext">↗</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <a className="h-btn h-btn--lg" href={profile.contact.github} target="_blank" rel="noreferrer">
              GitHub <span aria-hidden className="h-ext">↗</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            {resume && (
              <a className="h-btn h-btn--lg" href={resume} download>
                Résumé <span className="h-dim">(PDF)</span>
              </a>
            )}
          </div>
        </section>
      </main>

      <footer className="h-foot">
        <div className="h-wrap h-foot__inner">
          <div>
            <p className="h-foot__name">{profile.name}</p>
            <p className="h-dim">Software engineer · Los Angeles, CA</p>
          </div>
          <nav aria-label="More ways to explore" className="h-foot__nav">
            <Link href="/world" prefetch={false}>
              3D workspace <span className="h-dim">(interactive, heavier)</span>
            </Link>
            <Link href="/tour" prefetch={false}>3D project tour</Link>
            <Link href="/about">About</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
