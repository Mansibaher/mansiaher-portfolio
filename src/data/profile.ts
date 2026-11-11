import type { EducationItem, ExperienceItem, WorkbenchItem } from "./types";

// Personal content, taken from Mansi's resume (Oct 2026 version) and project
// sources. See CONTENT.md for what is still missing or needs confirming.

export const profile = {
  name: "Mansi Aher",
  headline: "Software engineer · Backend, AI/ML & intelligent systems",
  location: "Los Angeles, California",
  about: [
    "I'm a Computer Science graduate (M.S., Cal State LA, 2026) who builds backend systems and applied AI: services with clean architecture, data pipelines, retrieval systems and machine-learning models I can measure and explain.",
    "My master's research used machine learning to detect and localize leaks in water distribution networks. My recent projects range from a code-search backend with a durable job queue and pgvector to a general-purpose RAG platform and an explainable medical-imaging classifier.",
    "I care about the unglamorous parts that make software trustworthy: tests, honest metrics, secure defaults and documentation someone else can follow.",
  ],
  /** The About text is drafted from the resume; flip to false once reviewed. */
  aboutDraft: true,
  /** Set to "/resume.pdf" after placing the file in /public. */
  resumeUrl: null as string | null,
  contact: {
    email: "mansiaher.work@gmail.com",
    github: "https://github.com/Mansibaher",
    linkedin: "https://www.linkedin.com/in/mansi-aher-3ab83021b",
  },
};

export const skills: { group: string; blurb: string; items: string[] }[] = [
  {
    group: "Backend & APIs",
    blurb: "Layered services, auth, queues and REST design",
    items: ["Python", "FastAPI", "SQLAlchemy", "Celery", "Java", "Kotlin / Ktor", "REST APIs", "JWT auth"],
  },
  {
    group: "AI / ML",
    blurb: "From classical models to retrieval and deep learning",
    items: ["PyTorch", "TensorFlow", "scikit-learn", "XGBoost", "RAG", "Vector embeddings", "CNNs & transfer learning", "Grad-CAM", "CLIP", "ONNX Runtime"],
  },
  {
    group: "Data",
    blurb: "Storage, search and analysis",
    items: ["PostgreSQL (pgvector, full-text)", "MySQL", "SQLite", "MongoDB", "ChromaDB", "Redis", "Pandas", "NumPy", "Tableau"],
  },
  {
    group: "Frontend",
    blurb: "Enough to ship the whole product",
    items: ["TypeScript", "JavaScript", "Next.js", "React", "Streamlit"],
  },
  {
    group: "Infrastructure & quality",
    blurb: "Reproducible builds and tests that catch things",
    items: ["Docker / Compose", "Kubernetes", "GitHub Actions CI/CD", "pytest", "Playwright", "GCP", "Azure ML", "Firebase"],
  },
  {
    group: "Languages",
    blurb: "",
    items: ["Python", "TypeScript", "JavaScript", "Java", "Kotlin", "SQL", "C++", "C"],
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
    details: ["Thesis: AI-Enabled Leak Detection in Simulated Urban Water Distribution Networks (advisor: Dr. Navid Amini)"],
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
    title: "Parley",
    summary:
      "A Windows desktop assistant that transcribes microphone and system audio in real time, understands chosen screenshots and streams AI answers. Built security-first: sandboxed renderer, strict CSP, validated IPC, encrypted credentials.",
    stack: ["Electron", "React 19", "TypeScript", "Vite", "zod", "Vitest", "OpenAI SDK"],
    links: [],
  },
  {
    title: "DataGuard",
    summary:
      "A fault-tolerant data-quality platform with CSV/HTTP ingestion, versioned validation rules, quarantine and replay, and audit history. Uses transactional checkpoints, worker leases and fencing tokens.",
    stack: ["Next.js", "FastAPI", "PostgreSQL", "Celery", "Redis", "Docker"],
    links: [{ label: "GitHub", url: "https://github.com/Mansibaher/dataguard" }],
  },
  {
    title: "RoleMatch",
    summary:
      "Explainable job matching and an application tracker. Greenhouse/Lever ingestion with rate limiting and idempotent upserts, plus pgvector-based matching evaluated on a self-labeled benchmark.",
    stack: ["Python", "FastAPI", "PostgreSQL", "pgvector", "Celery", "Next.js"],
    links: [{ label: "GitHub", url: "https://github.com/Mansibaher/rolematch" }],
  },
  {
    title: "ClosetWise",
    summary:
      "A wardrobe and outfit planner that runs CLIP locally through ONNX Runtime to tag category, color and pattern, with weather- and occasion-based suggestions.",
    stack: ["Next.js", "TypeScript", "FastAPI", "SQLAlchemy", "ONNX Runtime"],
    links: [{ label: "GitHub", url: "https://github.com/Mansibaher/closetwise" }],
    note: "In progress",
  },
];
