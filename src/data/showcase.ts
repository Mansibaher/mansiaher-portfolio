// Short homepage copy. The full write-ups are in projects.ts.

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
  what: string;
  /** One result, and what it was measured on. */
  result?: { value: string; context: string };
  /** A limit the reader should know before clicking through. */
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
      value: "Killed mid-run, resumed with 0 duplicates.",
      context: "A 2,000-row PostgreSQL run, stopped after 250 committed rows. This tests the processing code, not Celery delivery.",
    },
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
    what: "Search a GitHub repository in plain English and get the matching code with its file and line numbers.",
    result: {
      value: "Tested with two workers claiming jobs at once.",
      context: "The indexing queue is a PostgreSQL table with SKIP LOCKED and leases. Another test hands a stalled worker's job to a new one.",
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
      value: "Ranked better than keywords or embeddings alone.",
      context: "nDCG@10 of 0.96 against 0.84 and 0.79, on 36 synthetic postings that I wrote and labeled.",
    },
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
    what: "Detects leaks in simulated city water networks from pressure readings.",
    result: {
      value: "96.1% recall, 95.9% F1 with a Random Forest.",
      context: "Leak detection on the simulated LeakDB benchmark.",
    },
    note: "The recording is AquaTrace, a later demo with its own model.",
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
    note: "Answer quality not measured yet.",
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
    note: "Accuracy not measured yet.",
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
    what: "Outfit planner that explains its suggestions. CLIP runs locally to tag clothing from photos.",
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

export const experienceBrief = [
  {
    role: "Research Assistant",
    org: "California State University, Los Angeles",
    period: "Aug 2025 – May 2026",
    highlight: "Built a 5-stage Python pipeline for 27,000+ acoustic and pressure readings from Raspberry Pi sensors. Compared leak-detection models on a separate simulated benchmark for my thesis.",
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
