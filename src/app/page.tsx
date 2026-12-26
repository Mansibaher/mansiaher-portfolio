import type { Metadata } from "next";
import Link from "next/link";
import { education, profile } from "@/data/profile";
import { educationBrief, experienceBrief, featured, more, skillGroups } from "@/data/showcase";
import { FeaturedCard, MoreRow, SectionHead } from "@/components/home/HomeParts";
import { CursorGlow, HelloLoader } from "@/components/home/Ambient";
import { WorkRail } from "@/components/home/WorkRail";
import { WalkingGuide } from "@/components/home/WalkingGuide";
import { Chat } from "@/components/home/Chat";
import { AskNote } from "@/components/home/AskNote";
import { Looks } from "@/components/home/Looks";
import { ModelShowcase } from "@/components/home/ModelShowcase";
import Portfolio from "@/components/Portfolio";
import { SITE_TITLE, SITE_URL } from "@/lib/site";
import "./home.css";

const STOPS = [
  { id: "landing-title", say: "hi! click me to ask" },
  { id: "work", say: "my projects" },
  { id: "more", say: "more builds" },
  { id: "models", say: "tiny 3D models" },
  { id: "about", say: "a bit about me" },
  { id: "experience", say: "where I've been" },
  { id: "skills", say: "my toolkit" },
  { id: "contact", say: "say hello!" },
];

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
    <>
    <Portfolio embedded />
    <div className="h-root h-root--below">
      <HelloLoader />
      <CursorGlow />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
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
            <a href="#about" className="h-nav__wide">
              About
            </a>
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
        <WorkRail head={<SectionHead id="work-h" index="01" label="Projects" title="Selected work" />} ids={featured.map((p) => p.id)}>
          {featured.map((p, i) => (
            <FeaturedCard key={p.id} p={p} index={i} layout="wide" />
          ))}
        </WorkRail>

        <section id="more" className="h-section h-wrap" aria-labelledby="more-h">
          <SectionHead id="more-h" index="02" label="Workbench" title="More projects" />
          <div className="h-more-list">
            {more.map((p) => (
              <MoreRow key={p.title} p={p} />
            ))}
          </div>
        </section>

        <section id="models" className="h-section h-wrap" aria-labelledby="models-h">
          <SectionHead id="models-h" index="03" label="3D" title="Project models" />
          <ModelShowcase />
        </section>

        <section id="about" className="h-section h-wrap" aria-labelledby="about-h">
          <div className="h-about">
            <SectionHead id="about-h" index="04" label="About" title="About me" />
            <div className="h-about__text">
              {profile.about.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
        </section>

        <section id="experience" className="h-section h-wrap" aria-labelledby="experience-h">
          <SectionHead
            id="experience-h"
            index="05"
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

        <section id="skills" className="h-section h-wrap" aria-labelledby="skills-h">
          <SectionHead id="skills-h" index="06" label="Toolkit" title="Skills" />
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
          <SectionHead id="contact-h" index="07" label="Contact" title="Let’s talk" />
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
          <AskNote />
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
      <WalkingGuide stops={STOPS} />
      <Looks />
      <Chat />
    </div>
    </>
  );
}
