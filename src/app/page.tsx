import type { Metadata } from "next";
import Link from "next/link";
import { education, profile } from "@/data/profile";
import { educationBrief, experienceBrief, featured, more, skillGroups } from "@/data/showcase";
import { FeaturedCard, MoreRow, SectionHead } from "@/components/home/HomeParts";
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
const [first, second, third, fourth] = featured;

function External({ href, children, className }: { href: string; children: React.ReactNode; className: string }) {
  return (
    <a className={className} href={href} target="_blank" rel="noreferrer">
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export default function Home() {
  return (
    <div className="h-root">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <a className="h-skip" href="#work">
        Skip to projects
      </a>

      <header className="h-bar">
        <div className="h-wrap h-bar__inner">
          <Link href="/" className="h-mark" aria-label="Mansi Aher, home">
            <span className="h-mark__prompt" aria-hidden>
              ~/
            </span>
            mansi-aher
          </Link>
          <nav aria-label="Main" className="h-nav">
            <a href="#work">Projects</a>
            <a href="#experience" className="h-nav__wide">
              Experience
            </a>
            <a href="#contact">Contact</a>
            {resume && (
              <External href={resume} className="h-nav__cta">
                Résumé
              </External>
            )}
          </nav>
        </div>
      </header>

      <main>
        <section className="h-hero h-wrap" aria-labelledby="hero-name">
          <div className="h-hero__main">
          <p className="h-hero__kicker">Los Angeles · M.S. Computer Science</p>
          <h1 id="hero-name" className="h-hero__name">
            Mansi Aher<span className="h-hero__caret" aria-hidden />
          </h1>
          <p className="h-hero__headline">
            Backend software engineer building <em>APIs</em>, <em>data pipelines</em>, and <em className="h-nowrap">AI applications</em>.
          </p>
          <p className="h-hero__lede">I build Python and PostgreSQL services with background workers, authentication, crash recovery and tests.</p>
          <div className="h-hero__row">
            <div className="h-hero__ctas">
              <a className="h-btn h-btn--solid" href="#work">
                Projects <span aria-hidden>↓</span>
              </a>
              {resume && (
                <a className="h-btn" href={resume} download>
                  Résumé <span className="h-dim">PDF</span>
                </a>
              )}
              <a className="h-btn" href="#contact">
                Contact
              </a>
            </div>
            <p className="h-hero__quiet">
              <External href={profile.contact.github} className="h-quiet">
                GitHub <span aria-hidden>↗</span>
              </External>
              <Link className="h-quiet" href="/world" prefetch={false}>
                3D workspace <span aria-hidden>→</span>
              </Link>
            </p>
          </div>
          </div>
          {/* Wide screens: a short index of the featured projects fills the right side and links straight to them. */}
          <nav className="h-hero__index" aria-label="Featured projects">
            <p className="h-hero__index-h">Featured projects</p>
            <ol>
              {featured.map((p, i) => (
                <li key={p.id}>
                  <a href={`#${p.id}`}>
                    <span className="h-hero__index-n">{String(i + 1).padStart(2, "0")}</span>
                    <span className="h-hero__index-t">{p.title.replace("AI-Enabled ", "")}</span>
                    <span className="h-hero__index-k">{p.kind.replace("Backend · ", "")}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </section>

        <section id="work" className="h-section h-section--work" aria-labelledby="work-h">
          <div className="h-wrap">
            <SectionHead id="work-h" index="01" label="Projects" title="Selected work" />
            <div className="h-works">
              <FeaturedCard p={first} index={0} layout="wide" />
              <div className="h-pair">
                <FeaturedCard p={second} index={1} layout="stack" />
                <FeaturedCard p={third} index={2} layout="stack" />
              </div>
              <FeaturedCard p={fourth} index={3} layout="wide-flip" />
            </div>
          </div>
        </section>

        <section className="h-section h-wrap" aria-labelledby="more-h">
          <SectionHead id="more-h" index="02" label="Workbench" title="More projects" />
          <div className="h-more-list">
            {more.map((p) => (
              <MoreRow key={p.title} p={p} />
            ))}
          </div>
        </section>

        <section id="experience" className="h-section h-wrap" aria-labelledby="experience-h">
          <SectionHead
            id="experience-h"
            index="03"
            label="Background"
            title="Experience & education"
            aside={
              resume && (
                <External href={resume} className="h-textlink">
                  Full résumé <span aria-hidden className="h-textlink__arrow">↗</span>
                </External>
              )
            }
          />
          <div className="h-cv">
            <div>
              <h3 className="h-cv__h">Experience</h3>
              <ol className="h-cv__list">
                {experienceBrief.map((e) => (
                  <li key={e.role}>
                    <p className="h-cv__when">{e.period}</p>
                    <div>
                      <p className="h-cv__role">{e.role}</p>
                      <p className="h-cv__org">{e.org}</p>
                      <p className="h-cv__note">{e.highlight}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h3 className="h-cv__h">Education</h3>
              <ol className="h-cv__list">
                {educationBrief.map((e) => (
                  <li key={e.degree}>
                    <p className="h-cv__when">{e.period}</p>
                    <div>
                      <p className="h-cv__role">{e.degree}</p>
                      <p className="h-cv__org">{e.school}</p>
                      <p className="h-cv__note">{e.highlight}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="h-section h-wrap" aria-labelledby="skills-h">
          <SectionHead id="skills-h" index="04" label="Toolkit" title="Skills" />
          <dl className="h-skills">
            {skillGroups.map((g) => (
              <div key={g.group}>
                <dt>{g.group}</dt>
                <dd>
                  <ul>
                    {g.items.map((i) => (
                      <li key={i}>{i}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="contact" className="h-section h-contact h-wrap" aria-labelledby="contact-h">
          <SectionHead id="contact-h" index="05" label="Contact" title="Let’s talk" />
          <p className="h-contact__lede">
            I’m looking for software engineering roles in the US: backend first, plus data engineering and applied AI.
          </p>
          <a className="h-contact__email" href={`mailto:${profile.contact.email}`}>
            {profile.contact.email}
          </a>
          <div className="h-contact__links">
            <External href={profile.contact.linkedin} className="h-btn">
              LinkedIn <span aria-hidden className="h-dim">↗</span>
            </External>
            <External href={profile.contact.github} className="h-btn">
              GitHub <span aria-hidden className="h-dim">↗</span>
            </External>
            {resume && (
              <a className="h-btn" href={resume} download>
                Résumé <span className="h-dim">PDF</span>
              </a>
            )}
          </div>
        </section>
      </main>

      <footer className="h-foot">
        <div className="h-wrap h-foot__inner">
          <p>
            <span className="h-foot__name">{profile.name}</span> <span className="h-dim">· Backend software engineer · Los Angeles</span>
          </p>
          <nav aria-label="More ways to explore" className="h-foot__nav">
            <Link href="/world" prefetch={false}>
              3D workspace
            </Link>
            <Link href="/tour" prefetch={false}>
              3D project tour
            </Link>
            <Link href="/about">About</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
