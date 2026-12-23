// Content for the scrolling homepage. Kept deliberately short: the longer
// explanations, architecture and verification details live on the case-study
// pages (src/data/projects.ts) and in each repository. Every claim traces back
// to a repository, its verification notes, the thesis notebooks or Mansi's
// resume.

export interface ShowcaseImage {
  /** Path without extension; `.webp` and `.jpg` both exist in /public. */
  base: string;
  width: number;
  height: number;
  alt: string;
  /** Show the whole image (letterboxed) instead of cropping it to the frame. */
  fit?: "contain";
}

export interface ShowcaseLink {
  label: string;
  href: string;
  kind: "details" | "code" | "demo";
}

export interface FeaturedProject {
  id: string;
  title: string;
  /** Short category shown above the name. */
  kind: string;
  status?: string;
  /** One plain-language sentence, under 25 words. */
  what: string;
  /** One verified result, with the minimum context needed to read it correctly. */
  result?: { value: string; context: string };
  /** A qualifier that must stay next to the claim (prototype, synthetic data, demo model). */
  note?: string;
  tags: string[];
  /** A real screen recording, played inline (see DemoVideo). */
  video?: { src: string; poster: string; width: number; height: number };
  /** A real screenshot, for projects without a recording yet. */
  image?: ShowcaseImage;
  links: ShowcaseLink[];
}

export interface MoreProject {
  title: string;
  /** Maturity label shown beside the name, e.g. "Prototype", "In progress". */
  status?: string;
  what: string;
  note?: string;
  tags: string[];
  image?: ShowcaseImage;
  links: ShowcaseLink[];
}

export const featured: FeaturedProject[] = [
  {
    id: "dataguard",
    title: "DataGuard",
    kind: "Backend · Data pipelines",
    what: "Validates uploaded data against versioned rules, quarantines bad rows, and replays corrected records with an audit trail.",
    result: {
      value: "0 duplicate records in a crash-recovery test.",
      context: "2,000-row run on PostgreSQL: the processing process was hard-killed after 250 rows had committed, then the run resumed from its checkpoint once the worker lease expired.",
    },
    note: "Runs locally on synthetic demo data.",
    tags: ["FastAPI", "PostgreSQL", "Celery", "Redis"],
    video: { src: "/media/dataguard-demo.mp4?v=3", poster: "/media/dataguard-demo-poster.jpg?v=3", width: 1280, height: 800 },
    links: [
      { label: "Details", href: "/projects/dataguard", kind: "details" },
      { label: "Code", href: "https://github.com/Mansibaher/dataguard", kind: "code" },
    ],
  },
  {
    id: "devpilot-ai",
    title: "DevPilot AI",
    kind: "Backend · Code search",
    status: "In development",
    what: "Search GitHub repositories in plain English and retrieve relevant code with file and line references.",
    result: {
      value: "Tested concurrent job claiming and crash recovery.",
      context: "Workers claim indexing jobs from PostgreSQL with SKIP LOCKED and renew a heartbeat lease. Integration tests run two concurrent claimers and requeue a job whose lease went stale, simulating a crashed worker.",
    },
    tags: ["FastAPI", "PostgreSQL", "pgvector", "Docker"],
    video: { src: "/media/devpilot-demo.mp4?v=3", poster: "/media/devpilot-demo-poster.jpg?v=3", width: 1280, height: 800 },
    links: [
      { label: "Details", href: "/projects/devpilot-ai", kind: "details" },
      { label: "Code", href: "https://github.com/Mansibaher/devpilot", kind: "code" },
    ],
  },
  {
    id: "rolematch",
    title: "RoleMatch",
    kind: "Backend · Search & ranking",
    what: "Ranks job postings by how well a résumé documents each requirement, and cites the résumé line behind every match.",
    result: {
      value: "Improved ranking on a synthetic benchmark.",
      context: "Evidence-based ranking scored above keyword-only and vector-only baselines on a held-out split. Method and numbers are on the project page.",
    },
    note: "Synthetic postings and labels I wrote; not evidence about hiring outcomes. Live Greenhouse and Lever calls not yet verified.",
    tags: ["FastAPI", "PostgreSQL", "pgvector", "Celery"],
    image: {
      base: "/media/stills/rolematch-evidence",
      width: 1280,
      height: 800,
      alt: "RoleMatch job page labelled “Fictional demo profile · synthetic résumé and job postings”, for a synthetic Backend Software Engineer posting whose first required qualification is marked Supported with the résumé line behind it.",
    },
    links: [
      { label: "Details", href: "/projects/rolematch", kind: "details" },
      { label: "Code", href: "https://github.com/Mansibaher/rolematch", kind: "code" },
    ],
  },
  {
    id: "water-leak",
    title: "AI-Enabled Water Leak Detection",
    kind: "Applied ML research",
    status: "M.S. thesis",
    what: "Machine learning that locates which node of a simulated city water network is leaking, from pressure readings alone.",
    note: "Demo: AquaTrace, a lab built on my thesis network with a separate demonstration model, not the thesis model.",
    tags: ["Python", "scikit-learn", "EPANET", "WNTR"],
    video: { src: "/media/aquatrace-demo.mp4?v=3", poster: "/media/aquatrace-demo-poster.jpg?v=3", width: 1280, height: 800 },
    links: [
      { label: "Details", href: "/projects/water-leak", kind: "details" },
      { label: "AquaTrace code", href: "https://github.com/Mansibaher/aquatrace", kind: "code" },
    ],
  },
];

export const more: MoreProject[] = [
  {
    title: "AI Knowledge Copilot",
    status: "Prototype",
    what: "Retrieval-augmented Q&A over your PDFs: answers cite the file and page they came from.",
    note: "Runs on a small local model; answer quality not measured.",
    tags: ["FastAPI", "ChromaDB", "Hugging Face"],
    image: {
      base: "/media/stills/copilot",
      width: 920,
      height: 640,
      alt: "AI Knowledge Copilot answering a question about a fictional leak-response handbook, with the cited page and relevance score.",
    },
    links: [
      { label: "Details", href: "/projects/knowledge-copilot", kind: "details" },
      { label: "Code", href: "https://github.com/Mansibaher/ai-knowledge-copilot", kind: "code" },
    ],
  },
  {
    title: "Brain Tumor MRI Classifier",
    status: "Prototype",
    what: "ResNet18 model that labels brain MRI scans as tumor or no tumor, with a Grad-CAM map of what drove each prediction.",
    note: "No evaluation metrics recorded yet. Not a medical device.",
    tags: ["PyTorch", "Grad-CAM", "Streamlit"],
    image: {
      base: "/media/stills/mri",
      fit: "contain",
      width: 600,
      height: 660,
      alt: "The MRI app's prediction “Tumor Detected” above a Grad-CAM heatmap overlaid on the scan.",
    },
    links: [
      { label: "Details", href: "/projects/brain-mri", kind: "details" },
      { label: "Code", href: "https://github.com/Mansibaher/BrainTumorClassifier", kind: "code" },
    ],
  },
  {
    title: "ClosetWise",
    status: "In progress",
    what: "Private outfit planner with explainable recommendations; CLIP runs on-device to tag clothing from photos.",
    tags: ["Next.js", "FastAPI", "ONNX Runtime"],
    links: [{ label: "Code", href: "https://github.com/Mansibaher/closetwise", kind: "code" }],
  },
  {
    title: "Job Market Dashboard",
    what: "Streamlit dashboard of current skill demand across Data Analyst and ML Engineer job listings.",
    tags: ["Python", "Streamlit", "SerpAPI"],
    links: [{ label: "Code", href: "https://github.com/Mansibaher/Job-Market-Analytics", kind: "code" }],
  },
];

/** One line per role; the résumé has the full detail. */
export const experienceBrief = [
  {
    role: "Research Assistant",
    org: "California State University, Los Angeles",
    period: "Aug 2025 – May 2026",
    highlight: "Built a 5-stage Python ML pipeline processing 27,000+ acoustic and pressure sensor observations; on simulated LeakDB data, the Random Forest leak detector reached 96.1% recall and 95.9% F1.",
  },
  {
    role: "Software Developer Intern",
    org: "The Sparks Foundation",
    period: "Feb – Mar 2022",
    highlight: "Built a PHP/MySQL money-transfer web app and configured least-privilege IAM access on Google Cloud.",
  },
];

export const educationBrief = [
  {
    degree: "M.S., Computer Science",
    school: "California State University, Los Angeles",
    period: "2024 – 2026",
    highlight: "GPA 3.9/4.0. Thesis: AI-enabled leak detection in simulated water networks.",
  },
  {
    degree: "B.E., Computer Engineering",
    school: "Savitribai Phule Pune University",
    period: "2020 – 2024",
    highlight: "GPA 3.8/4.0, Distinction.",
  },
];

/** Condensed skill groups for the homepage; the full list lives on /about. */
export const skillGroups: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["Python", "SQL", "TypeScript", "JavaScript", "Java", "C++", "Kotlin"] },
  { group: "Frontend", items: ["React", "Next.js", "HTML/CSS", "Streamlit"] },
  { group: "Backend", items: ["FastAPI", "SQLAlchemy", "Alembic", "Celery", "REST APIs", "JWT", "Firebase"] },
  { group: "Data", items: ["PostgreSQL", "pgvector", "Redis", "MySQL", "MongoDB", "Pandas", "Tableau"] },
  { group: "Testing & ops", items: ["pytest", "Playwright", "Docker", "GitHub Actions (CI/CD)", "GCP", "Azure ML"] },
  { group: "ML / AI", items: ["scikit-learn", "XGBoost", "PyTorch", "TensorFlow", "Hugging Face", "RAG"] },
  { group: "CS fundamentals", items: ["Data Structures & Algorithms", "Object-Oriented Programming", "Database Design"] },
];
