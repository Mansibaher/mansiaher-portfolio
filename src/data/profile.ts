import type { EducationItem, ExperienceItem, WorkbenchItem } from "./types";

// Personal content, taken from Mansi's resume and project sources.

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
  /** The resume in /public (December 2026 version). */
  resumeUrl: "/Mansi-Aher-Resume.pdf" as string | null,
  contact: {
    email: "mansiaher.work@gmail.com",
    github: "https://github.com/Mansibaher",
    linkedin: "https://www.linkedin.com/in/mansi-aher-3ab83021b",
  },
};

// Kept in step with the résumé: only skills shown in projects, coursework-backed
// work or experience.
export const skills: { group: string; blurb: string; items: string[] }[] = [
  {
    group: "Backend & APIs",
    blurb: "Layered services, auth, background jobs and REST design",
    items: ["Python", "FastAPI", "Pydantic", "SQLAlchemy", "Alembic", "Celery", "Kotlin / Ktor", "REST APIs", "Firebase", "JWT & session auth (Argon2id)"],
  },
  {
    group: "Data",
    blurb: "Storage, search and pipelines",
    items: ["PostgreSQL (full-text, pgvector)", "Redis", "MySQL", "MongoDB", "SQLite", "ChromaDB", "Pandas", "NumPy", "Jupyter", "Tableau"],
  },
  {
    group: "Testing & ops",
    blurb: "Reproducible builds and tests that catch things",
    items: ["pytest", "Playwright", "Docker", "Docker Compose", "GitHub Actions (CI/CD)", "Git", "Google Cloud Platform", "Azure ML", "Postman"],
  },
  {
    group: "Machine learning",
    blurb: "From classical models to retrieval",
    items: ["scikit-learn", "XGBoost", "PyTorch", "TensorFlow", "CNNs", "Hugging Face", "sentence-transformers", "RAG", "Grad-CAM"],
  },
  {
    group: "Frontend",
    blurb: "Enough to ship the whole product",
    items: ["TypeScript", "JavaScript", "React", "Next.js", "HTML/CSS", "Streamlit"],
  },
  {
    group: "CS fundamentals",
    blurb: "",
    items: ["Data Structures & Algorithms", "Object-Oriented Programming", "Database Design"],
  },
  {
    group: "Languages",
    blurb: "",
    items: ["Python", "SQL", "TypeScript", "JavaScript", "Java", "C++", "Kotlin"],
  },
];

export const experience: ExperienceItem[] = [
  {
    role: "Research Assistant",
    org: "California State University, Los Angeles",
    period: "Aug 2025 – May 2026",
    location: "Los Angeles, CA",
    points: [
      "Built a 5-stage Python ML pipeline for Raspberry Pi leak-monitoring hardware processing 27,000+ acoustic and pressure sensor observations, including denoising, normalization, segmentation and feature extraction.",
      "Reached 96.1% recall and 95.9% F1 with a Random Forest leak detector on simulated LeakDB data, ahead of XGBoost (59% F1) and SVM (58%).",
      "Analyzed detection reliability across leak sizes and pipe locations with faculty, which formed the core contributions of my master's thesis.",
    ],
  },
  {
    role: "Software Developer Intern",
    org: "The Sparks Foundation",
    period: "Feb 2022 – Mar 2022",
    points: [
      "Built a PHP/MySQL money-transfer web app with 3 workflows on a 2-table schema of accounts and transactions.",
      "Implemented fund transfers that log a timestamped ledger record and update both balances.",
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
    details: ["GPA: 3.8/4.0", "Distinction"],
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
