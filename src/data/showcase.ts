// Content for the scrolling homepage. Kept deliberately short: the longer
// explanations, architecture and verification details live on the case-study
// pages (src/data/projects.ts) and in each repository. Every claim traces back
// to a repository, its verification notes, the thesis notebooks or Mansi's
// resume; see CONTENT.md.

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
  result: { value: string; context: string };
  /** A qualifier that must stay next to the claim (prototype, synthetic data, demo model). */
  note?: string;
  tags: string[];
  /** A real screen recording, played inline (see DemoVideo). */
  video: { src: string; poster: string; width: number; height: number };
  links: ShowcaseLink[];
}

export interface MoreProject {
  title: string;
  what: string;
  note?: string;
  tags: string[];
  image?: ShowcaseImage;
  links: ShowcaseLink[];
}

export const featured: FeaturedProject[] = [
  {
    id: "devpilot-ai",
    title: "DevPilot AI",
    kind: "Code search",
    status: "In development",
    what: "Ask a GitHub repository a question in plain English and get back the exact files and lines that answer it.",
    result: {
      value: "Line-level citations",
      context: "Every search result links to its file, line range and the indexed commit on GitHub.",
    },
    tags: ["FastAPI", "PostgreSQL", "pgvector", "Docker"],
    video: { src: "/media/devpilot-demo.mp4?v=3", poster: "/media/devpilot-demo-poster.jpg?v=3", width: 1280, height: 800 },
    links: [
      { label: "Details", href: "/projects/devpilot-ai", kind: "details" },
      { label: "Code", href: "https://github.com/Mansibaher/devpilot", kind: "code" },
    ],
  },
  {
    id: "dataguard",
    title: "DataGuard",
    kind: "Data pipelines",
    what: "Validates CSV data against versioned rules, quarantines bad rows, and replays corrected records with a full audit trail.",
    result: {
      value: "0 duplicate writes",
      context: "after a processing run was force-killed at 250 committed rows and resumed (2,000-row recovery test, PostgreSQL).",
    },
    note: "Demo uses the project's synthetic data.",
    tags: ["FastAPI", "PostgreSQL", "Celery", "Redis"],
    video: { src: "/media/dataguard-demo.mp4?v=3", poster: "/media/dataguard-demo-poster.jpg?v=3", width: 1280, height: 800 },
    links: [{ label: "Code", href: "https://github.com/Mansibaher/dataguard", kind: "code" }],
  },
  {
    id: "knowledge-copilot",
    title: "AI Knowledge Copilot",
    kind: "Retrieval-augmented generation",
    status: "Prototype",
    what: "Ask questions across your PDFs and get answers that cite the file and page they came from.",
    result: {
      value: "Cited answers",
      context: "Each answer lists the file, page and passage it used, with a relevance score.",
    },
    note: "Runs on a small local model; answer quality not yet measured. The demo PDF is fictional.",
    tags: ["FastAPI", "ChromaDB", "Hugging Face", "Streamlit"],
    video: { src: "/media/copilot-demo.mp4?v=3", poster: "/media/copilot-demo-poster.jpg?v=3", width: 1280, height: 800 },
    links: [
      { label: "Details", href: "/projects/knowledge-copilot", kind: "details" },
      { label: "Code", href: "https://github.com/Mansibaher/ai-knowledge-copilot", kind: "code" },
    ],
  },
  {
    id: "water-leak",
    title: "AI-Enabled Water Leak Detection",
    kind: "Machine learning research",
    status: "M.S. thesis",
    what: "Machine learning that locates which node of a simulated city water network is leaking, from pressure readings alone.",
    result: {
      value: "84.5%",
      context: "leak-node localization accuracy on the 22-node Anytown benchmark network (simulated data, Random Forest).",
    },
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
    title: "Brain Tumor MRI Classifier",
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
    title: "RoleMatch",
    what: "Resume-based job discovery that ranks openings and shows the resume line behind every match.",
    note: "Evaluated on synthetic data.",
    tags: ["FastAPI", "pgvector", "Next.js"],
    image: {
      base: "/media/stills/rolematch",
      width: 1360,
      height: 900,
      alt: "RoleMatch job feed listing demo postings ranked by qualification match, with the resume skills behind each match.",
    },
    links: [{ label: "Code", href: "https://github.com/Mansibaher/rolematch", kind: "code" }],
  },
  {
    title: "ClosetWise",
    what: "Private outfit planner with explainable recommendations; CLIP runs on-device to tag clothing from photos.",
    note: "In progress.",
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
    highlight: "Built sensor-data pipelines (27,000+ observations) and benchmarked ML models for leak detection, the core of my M.S. thesis.",
  },
  {
    role: "Web Development Intern",
    org: "The Sparks Foundation",
    period: "Feb – Mar 2022",
    highlight: "Designed MySQL schemas and least-privilege IAM access on Google Cloud.",
  },
];

export const educationBrief = [
  {
    degree: "M.S., Computer Science",
    school: "California State University, Los Angeles",
    period: "2024 – 2026",
    highlight: "Thesis: AI-enabled leak detection in simulated water networks.",
  },
  {
    degree: "B.E., Computer Engineering",
    school: "Savitribai Phule Pune University",
    period: "2020 – 2024",
    highlight: "Graduated with Distinction.",
  },
];

/** Condensed skill groups for the homepage; the full list lives on /about. */
export const skillGroups: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["Python", "TypeScript", "Java", "SQL"] },
  { group: "Backend", items: ["FastAPI", "Celery", "REST APIs", "Node.js"] },
  { group: "Data", items: ["PostgreSQL", "pgvector", "Redis", "ChromaDB"] },
  { group: "AI / ML", items: ["PyTorch", "scikit-learn", "XGBoost", "RAG"] },
  { group: "Tooling", items: ["Docker", "GitHub Actions", "pytest", "GCP", "AWS"] },
];
