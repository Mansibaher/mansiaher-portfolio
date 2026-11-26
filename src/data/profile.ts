import type { EducationItem, ExperienceItem, WorkbenchItem } from "./types";

// Personal content, taken from Mansi's resume (Oct and Nov 2026 versions) and project
// sources. See CONTENT.md for what is still missing or needs confirming.

export const profile = {
  name: "Mansi Aher",
  headline: "Backend software engineer · APIs, data pipelines & applied AI",
  location: "Los Angeles, California",
  about: [
    "I'm a backend-focused software engineer with a Master's in Computer Science from California State University, Los Angeles. I'm looking for a software engineering role in the US, primarily in backend engineering, with data engineering and applied AI as close second interests.",
    "I like the parts of a system that have to keep working when something goes wrong: database design, background jobs, authentication, failure recovery and the tests that prove it.",
    "My master's thesis focused on AI-enabled leak detection in urban water distribution networks, combining machine learning with simulation-based experimentation.",
    "I care about building software that goes beyond a working prototype: systems that are reliable, maintainable, thoughtfully designed, and grounded in real-world impact.",
    "I'm always exploring new technologies, experimenting with ideas, and finding better ways to build things.",
  ],
  /** True while the About text is a draft awaiting review. */
  aboutDraft: false,
  /** The resume in /public (November 2026 version). */
  resumeUrl: "/Mansi-Aher-Resume.pdf" as string | null,
  contact: {
    email: "mansiaher.work@gmail.com",
    github: "https://github.com/Mansibaher",
    linkedin: "https://www.linkedin.com/in/mansi-aher-3ab83021b",
  },
};

// Kept in step with the résumé: only skills shown in projects, coursework-backed
// work or experience. Removed pending confirmation: see CONTENT.md.
export const skills: { group: string; blurb: string; items: string[] }[] = [
  {
    group: "Backend & APIs",
    blurb: "Layered services, auth, background jobs and REST design",
    items: ["Python", "FastAPI", "Pydantic", "SQLAlchemy", "Alembic", "Celery", "REST APIs", "JWT & session auth (Argon2id)"],
  },
  {
    group: "Data",
    blurb: "Storage, search and pipelines",
    items: ["PostgreSQL (full-text, pgvector)", "Redis", "MySQL", "SQLite", "ChromaDB", "Pandas", "NumPy"],
  },
  {
    group: "Testing & ops",
    blurb: "Reproducible builds and tests that catch things",
    items: ["pytest", "Playwright", "Docker", "Docker Compose", "GitHub Actions", "Git", "Google Cloud Platform"],
  },
  {
    group: "Machine learning",
    blurb: "From classical models to retrieval",
    items: ["scikit-learn", "XGBoost", "PyTorch", "Hugging Face", "sentence-transformers", "RAG", "Grad-CAM"],
  },
  {
    group: "Frontend",
    blurb: "Enough to ship the whole product",
    items: ["TypeScript", "JavaScript", "Next.js", "Streamlit"],
  },
  {
    group: "Languages",
    blurb: "",
    items: ["Python", "SQL", "TypeScript", "JavaScript"],
  },
];

export const experience: ExperienceItem[] = [
  {
    role: "Research Assistant",
    org: "California State University, Los Angeles",
    period: "Aug 2025 – May 2026",
    location: "Los Angeles, CA",
    points: [
      "Built and maintained Python pipelines that ingest and preprocess 27,000+ acoustic and pressure sensor observations from Raspberry Pi-based water-leak monitoring systems, including denoising and time-series segmentation.",
      "Ran reproducible experiments benchmarking Random Forest, SVM, XGBoost and neural networks for leak detection and localization, choosing the final model by recall and F1.",
      "Analyzed detection reliability across leak sizes and pipe locations with faculty, which formed the core contributions of my master's thesis.",
    ],
  },
  {
    role: "Web Development Intern",
    org: "The Sparks Foundation",
    period: "Feb 2022 – Mar 2022",
    location: "Pune, India",
    points: [
      "Designed MySQL database schemas.",
      "Configured least-privilege IAM access controls on Google Cloud Platform.",
    ],
  },
];

export const education: EducationItem[] = [
  {
    degree: "M.S., Computer Science",
    school: "California State University, Los Angeles",
    period: "Aug 2024 – May 2026",
    details: ["GPA: 3.9/4.0", "Thesis: AI-Enabled Leak Detection in Simulated Urban Water Distribution Networks (advisor: Dr. Navid Amini)"],
  },
  {
    degree: "B.E., Computer Engineering",
    school: "Savitribai Phule Pune University",
    period: "Aug 2020 – May 2024",
    details: ["Graduated with Distinction"],
  },
];

export const workbench: WorkbenchItem[] = [
  {
    title: "Job Market Dashboard",
    summary:
      "A Streamlit dashboard that analyzes current skill demand across Data Analyst and ML Engineer job listings, using live search data and interactive charts.",
    stack: ["Python", "Streamlit", "SerpAPI"],
    links: [{ label: "GitHub", url: "https://github.com/Mansibaher/Job-Market-Analytics" }],
  },
  {
    title: "ClosetWise",
    summary:
      "A private wardrobe and outfit planner: recommendations constrained by occasion, the weather you choose and formality, with explainable single-item substitutions and feedback-based personalization. CLIP runs locally through ONNX Runtime to estimate clothing type, color and pattern from photos.",
    stack: ["Next.js", "TypeScript", "FastAPI", "SQLAlchemy", "PostgreSQL", "ONNX Runtime"],
    links: [{ label: "GitHub", url: "https://github.com/Mansibaher/closetwise" }],
    note: "In progress",
  },
];
