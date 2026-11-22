import type { EducationItem, ExperienceItem, WorkbenchItem } from "./types";

// Personal content, taken from Mansi's resume (Oct 2026 version) and project
// sources. See CONTENT.md for what is still missing or needs confirming.

export const profile = {
  name: "Mansi Aher",
  headline: "Software engineer · Backend, AI/ML & intelligent systems",
  location: "Los Angeles, California",
  about: [
    "I'm a software engineer with a Master's in Computer Science from California State University, Los Angeles, focused on backend engineering, AI/ML, and building intelligent systems.",
    "I enjoy turning complex problems into practical software, whether that's designing scalable backend services, developing AI-powered applications, or exploring machine learning through research.",
    "My master's thesis focused on AI-enabled leak detection in urban water distribution networks, combining machine learning with simulation-based experimentation.",
    "I care about building software that goes beyond a working prototype: systems that are reliable, maintainable, thoughtfully designed, and grounded in real-world impact.",
    "I'm always exploring new technologies, experimenting with ideas, and finding better ways to build things.",
  ],
  /** True while the About text is a draft awaiting review. */
  aboutDraft: false,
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
      "A fault-tolerant data-quality platform with CSV/HTTP ingestion, versioned validation rules, quarantine and replay, and an audit trail. Batches commit with durable checkpoints, worker leases and fencing tokens, so interrupted work resumes without duplicates.",
    stack: ["Next.js", "TypeScript", "FastAPI", "PostgreSQL", "Celery", "Redis", "Docker"],
    links: [{ label: "GitHub", url: "https://github.com/Mansibaher/dataguard" }],
    image: {
      src: "/media/dataguard-dashboard.jpg",
      alt: "DataGuard overview dashboard with accepted and quarantined record counts, a data quality chart and failing rules",
      width: 960,
      height: 560,
      caption: "Local demo with synthetic seeded data. Screenshot from the DataGuard repository.",
    },
  },
  {
    title: "RoleMatch",
    summary:
      "Resume-based job discovery and application tracking. Ingests public Greenhouse and Lever boards with per-host rate limiting and idempotent upserts, ranks openings with hybrid full-text + pgvector search and evidence-based reranking, and shows the resume line behind every match. Evaluated on synthetic data with developer-written labels.",
    stack: ["Python", "FastAPI", "PostgreSQL", "pgvector", "Celery", "Redis", "Next.js"],
    links: [{ label: "GitHub", url: "https://github.com/Mansibaher/rolematch" }],
    image: {
      src: "/media/rolematch-job-feed.jpg",
      alt: "RoleMatch job feed ranking demo postings by qualification match, with the resume skills behind each match",
      width: 960,
      height: 636,
      caption: "Demo account with synthetic postings. Screenshot from the RoleMatch repository.",
    },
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
