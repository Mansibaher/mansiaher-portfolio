// Content for the scrolling homepage. Every claim traces back to the project's
// repository, its verification notes, the thesis notebooks or Mansi's resume;
// see CONTENT.md. Images are real screenshots or frames from real recordings.

export interface ShowcaseImage {
  /** Path without extension; `.webp` and `.jpg` both exist in /public. */
  base: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  /** A tighter crop served below 600px wide so the interface stays legible. */
  mobile?: { base: string; width: number; height: number };
  /** Show the whole image (letterboxed) instead of cropping it to the card. */
  fit?: "contain";
}

export interface ShowcaseLink {
  label: string;
  href: string;
  kind: "case" | "source" | "demo";
}

export interface Evidence {
  value: string;
  /** Essential context: what was measured, on what, and where it comes from. */
  label: string;
}

export interface FeaturedProject {
  id: string;
  title: string;
  kind: string;
  status?: string;
  /** One sentence: what it does. */
  what: string;
  /** At most two short bullets: Mansi's contribution. */
  built: string[];
  evidence: Evidence;
  tech: string[];
  /** A real screen recording, played inline (see DemoVideo). */
  video: { src: string; poster: string; width: number; height: number; caption?: string };
  links: ShowcaseLink[];
  accent: string;
}

export interface MoreProject {
  title: string;
  kind: string;
  what: string;
  detail: string;
  tech: string[];
  image?: ShowcaseImage;
  links: ShowcaseLink[];
  status?: string;
}

export const featured: FeaturedProject[] = [
  {
    id: "devpilot-ai",
    title: "DevPilot AI",
    kind: "Backend · Code search",
    status: "In development",
    what: "Ask a GitHub repository a question in plain English and get back the exact files and lines that answer it.",
    built: [
      "FastAPI service with a PostgreSQL job queue and a separate indexing worker.",
      "Code embeddings and pgvector search; every result cites its file, lines and commit.",
    ],
    evidence: { value: "144 tests", label: "Unit and integration tests, the integration suite against a real PostgreSQL database." },
    tech: ["Python", "FastAPI", "PostgreSQL", "pgvector", "Docker"],
    video: {
      src: "/media/devpilot-demo.mp4",
      poster: "/media/devpilot-demo-poster.jpg",
      width: 1280,
      height: 888,
    },
    links: [
      { label: "Case study", href: "/projects/devpilot-ai", kind: "case" },
      { label: "Code", href: "https://github.com/Mansibaher/devpilot", kind: "source" },
    ],
    accent: "#a78bfa",
  },
  {
    id: "dataguard",
    title: "DataGuard",
    kind: "Backend · Data pipelines",
    what: "Validates uploaded CSV data against versioned rules, quarantines bad rows, and lets you correct and replay them with an audit trail.",
    built: [
      "Batches commit their records, checkpoint and lease together, so an interrupted run resumes without duplicates.",
      "Quarantine, correction and replay workflow that keeps the original evidence.",
    ],
    evidence: {
      value: "0 duplicate writes",
      label: "after a processing run was hard-killed partway and resumed (2,000-row recovery test, local PostgreSQL).",
    },
    tech: ["FastAPI", "PostgreSQL", "Celery", "Redis", "Next.js"],
    video: {
      src: "/media/dataguard-demo.mp4",
      poster: "/media/dataguard-demo-poster.jpg",
      width: 1280,
      height: 800,
      caption: "Run locally with the project's synthetic demo data.",
    },
    links: [{ label: "Code", href: "https://github.com/Mansibaher/dataguard", kind: "source" }],
    accent: "#5ee7ff",
  },
  {
    id: "knowledge-copilot",
    title: "AI Knowledge Copilot",
    kind: "Applied AI · RAG",
    status: "Prototype",
    what: "Upload PDFs, ask questions in plain English, and get answers that cite the file and page they came from.",
    built: [
      "PDF ingestion with page-aware chunks and embeddings stored in ChromaDB.",
      "Layered FastAPI backend with a swappable model provider; a local model runs today.",
    ],
    evidence: { value: "6 endpoints · 11 tests", label: "REST API with an automated test suite. Answer quality has not been measured yet." },
    tech: ["Python", "FastAPI", "ChromaDB", "Hugging Face", "Streamlit"],
    video: {
      src: "/media/copilot-demo.mp4",
      poster: "/media/copilot-demo-poster.jpg",
      width: 1280,
      height: 720,
      caption: "The uploaded PDF is a fictional sample handbook. Runs locally with a small open model.",
    },
    links: [
      { label: "Case study", href: "/projects/knowledge-copilot", kind: "case" },
      { label: "Code", href: "https://github.com/Mansibaher/ai-knowledge-copilot", kind: "source" },
    ],
    accent: "#fbbf24",
  },
  {
    id: "water-leak",
    title: "AI-Enabled Water Leak Detection",
    kind: "Research · Machine learning",
    status: "M.S. thesis",
    what: "Machine learning that detects and locates leaks in simulated city water networks from pressure-sensor readings.",
    built: [
      "EPANET and WNTR simulation pipeline with controlled leaks, evaluated on the LeakDB benchmark.",
      "Compared Random Forest, XGBoost and SVM on pressure-residual features by recall and F1.",
    ],
    evidence: {
      value: "84.5%",
      label: "leak-node localization accuracy across 22 nodes of the Anytown network (Random Forest, macro-F1 0.85, thesis notebook).",
    },
    tech: ["Python", "scikit-learn", "XGBoost", "EPANET", "WNTR"],
    video: {
      src: "/media/aquatrace-demo.mp4",
      poster: "/media/aquatrace-demo-poster.jpg",
      width: 1280,
      height: 720,
      caption: "AquaTrace, an interactive lab built on my thesis network: simulated data and a separate demonstration model, not the thesis model.",
    },
    links: [
      { label: "Case study", href: "/projects/water-leak", kind: "case" },
      { label: "AquaTrace code", href: "https://github.com/Mansibaher/aquatrace", kind: "source" },
    ],
    accent: "#38bdf8",
  },
];

export const more: MoreProject[] = [
  {
    title: "Brain Tumor MRI Classifier",
    kind: "Deep learning · Explainable AI",
    what: "A ResNet18 transfer-learning model that labels brain MRI scans as tumor or no tumor, with a Grad-CAM heatmap showing which regions drove each prediction.",
    detail: "Streamlit app. No evaluation metrics have been recorded yet. Research prototype, not a medical device.",
    tech: ["PyTorch", "torchvision", "Grad-CAM", "Streamlit"],
    image: {
      base: "/media/stills/mri",
      fit: "contain",
      width: 600,
      height: 660,
      alt: "The MRI app's prediction “Tumor Detected” above a Grad-CAM heatmap overlaid on the scan.",
      caption: "Prediction and Grad-CAM map in the Streamlit app, run locally.",
    },
    links: [
      { label: "Case study", href: "/projects/brain-mri", kind: "case" },
      { label: "Source code", href: "https://github.com/Mansibaher/BrainTumorClassifier", kind: "source" },
    ],
  },
  {
    title: "RoleMatch",
    kind: "Search · Ranking",
    what: "Resume-based job discovery and application tracking that shows the resume line behind every match.",
    detail:
      "Ingests public Greenhouse and Lever boards with per-host rate limiting, and ranks openings with PostgreSQL full-text plus pgvector search. Evaluated on synthetic data with developer-written labels.",
    tech: ["FastAPI", "PostgreSQL", "pgvector", "Celery", "Next.js"],
    image: {
      base: "/media/stills/rolematch",
      width: 1360,
      height: 900,
      alt: "RoleMatch job feed listing demo postings ranked by qualification match, with the resume skills behind each match.",
      caption: "Job feed in a demo account with synthetic postings. Screenshot from the RoleMatch repository.",
    },
    links: [{ label: "Source code", href: "https://github.com/Mansibaher/rolematch", kind: "source" }],
  },
  {
    title: "ClosetWise",
    kind: "Recommendation · On-device ML",
    status: "In progress",
    what: "A private wardrobe and outfit planner with explainable recommendations for the occasion, the weather you choose and formality.",
    detail: "CLIP runs locally through ONNX Runtime to estimate clothing type, color and pattern from photos.",
    tech: ["Next.js", "FastAPI", "PostgreSQL", "ONNX Runtime"],
    links: [{ label: "Source code", href: "https://github.com/Mansibaher/closetwise", kind: "source" }],
  },
  {
    title: "Job Market Dashboard",
    kind: "Data analysis",
    what: "A Streamlit dashboard of current skill demand across Data Analyst and ML Engineer job listings.",
    detail: "Uses live search data and interactive charts.",
    tech: ["Python", "Streamlit", "SerpAPI"],
    links: [{ label: "Source code", href: "https://github.com/Mansibaher/Job-Market-Analytics", kind: "source" }],
  },
];

/** Condensed skill groups for the homepage; the full list lives on /about. */
export const skillGroups: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["Python", "TypeScript", "JavaScript", "Java", "SQL"] },
  { group: "Backend", items: ["FastAPI", "SQLAlchemy", "Celery", "REST APIs", "Node.js"] },
  { group: "Data", items: ["PostgreSQL", "pgvector", "Redis", "MySQL", "SQLite", "ChromaDB"] },
  { group: "AI / ML", items: ["PyTorch", "TensorFlow", "scikit-learn", "XGBoost", "RAG", "Hugging Face"] },
  { group: "Frontend", items: ["Next.js", "React", "Streamlit"] },
  { group: "Tooling", items: ["Docker", "GitHub Actions", "pytest", "Git", "GCP", "AWS (EC2, S3)"] },
];
