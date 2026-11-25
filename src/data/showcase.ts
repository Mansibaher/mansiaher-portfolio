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
  label: string;
  source: string;
}

export interface FeaturedProject {
  id: string;
  title: string;
  kind: string;
  status?: string;
  what: string;
  problem: string;
  built: string[];
  evidence: Evidence;
  note?: string;
  tech: string[];
  image: ShowcaseImage;
  /** A real screen recording. Autoplays inline on the homepage (see DemoVideo). */
  video?: { src: string; poster: string; width: number; height: number; caption: string };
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
    problem:
      "Chat assistants answer questions about code from memory and rarely say where an answer came from. DevPilot only returns results grounded in the repository's real source.",
    built: [
      "A layered FastAPI service with a durable PostgreSQL job queue and a separate indexing worker, so indexing a large repository can't take the API down.",
      "Code chunking, code embeddings and pgvector (HNSW) semantic search. Every result cites its file, line range and commit.",
      "Hardened repository cloning (GitHub HTTPS URLs only, no shell, timeouts) and a browser workspace to import, index and search a repo.",
    ],
    evidence: {
      value: "144 tests",
      label: "78 unit and 66 integration tests, the integration tests against a real PostgreSQL database.",
      source: "Counted in the public repository",
    },
    note: "Milestone 4 of 9. LLM-written answers and hybrid retrieval are planned.",
    tech: ["Python", "FastAPI", "PostgreSQL", "pgvector", "SQLAlchemy", "Docker", "GitHub Actions"],
    image: {
      base: "/media/stills/devpilot",
      mobile: { base: "/media/stills/devpilot-m", width: 660, height: 600 },
      width: 1440,
      height: 900,
      alt: "DevPilot's browser workspace: the question “Where is the dataset split into training and validation data?” and the matching lines of src/utils.py with a similarity score.",
      caption: "The browser workspace searching an indexed repository. Screenshot from the DevPilot repository.",
    },
    video: {
      src: "/media/devpilot-demo.mp4",
      poster: "/media/devpilot-demo-poster.jpg",
      width: 1280,
      height: 888,
      caption: "A real search in DevPilot's local browser workspace. Recording from the DevPilot repository.",
    },
    links: [
      { label: "Case study", href: "/projects/devpilot-ai", kind: "case" },
      { label: "Source code", href: "https://github.com/Mansibaher/devpilot", kind: "source" },
    ],
    accent: "#a78bfa",
  },
  {
    id: "dataguard",
    title: "DataGuard",
    kind: "Backend · Data pipelines",
    what: "Upload a CSV, validate it against versioned rules, quarantine the bad rows, correct them and replay them, with an audit trail.",
    problem:
      "Batch jobs fail halfway and can silently drop or duplicate records, and once a row is rejected the evidence of why is often lost.",
    built: [
      "Batch processing where each batch commits its records, failures, checkpoint and lease together. Fencing tokens and unique constraints block duplicate writes.",
      "A quarantine and replay workflow that keeps original values, lets users correct rejected rows and records every outcome in an audit trail.",
      "A Next.js interface, FastAPI API and Celery workers on PostgreSQL and Redis, started with Docker Compose.",
    ],
    evidence: {
      value: "0 duplicate writes",
      label: "after a processing run was hard-killed at 250 committed rows and resumed to 2,000 accepted rows.",
      source: "Recovery test in the repository's verification notes, local PostgreSQL",
    },
    tech: ["Next.js", "TypeScript", "FastAPI", "PostgreSQL", "Celery", "Redis", "Docker"],
    image: {
      base: "/media/stills/dataguard",
      mobile: { base: "/media/stills/dataguard-m", width: 326, height: 520 },
      width: 1440,
      height: 900,
      alt: "DataGuard's overview dashboard: 538 accepted records, 24 in quarantine, 6 pipeline runs, a data-quality chart and the validation rules failing most often.",
      caption: "The overview dashboard with synthetic seeded data. Screenshot from the DataGuard repository.",
    },
    links: [{ label: "Source code", href: "https://github.com/Mansibaher/dataguard", kind: "source" }],
    accent: "#5ee7ff",
  },
  {
    id: "knowledge-copilot",
    title: "AI Knowledge Copilot",
    kind: "Applied AI · RAG",
    status: "Prototype",
    what: "Upload PDFs, ask questions in plain English, and get answers that cite the file, page and passage they came from.",
    problem:
      "Keyword search misses meaning and a plain language model invents answers. Retrieval-augmented generation finds the relevant passages first and answers only from them.",
    built: [
      "An ingestion pipeline: per-page PDF extraction, overlapping chunks and sentence-transformer embeddings stored in ChromaDB with page metadata.",
      "A layered FastAPI backend with the language model behind a provider interface. A local flan-t5 model runs today; hosted providers are planned.",
      "A Streamlit interface that shows every answer with its sources and relevance scores.",
    ],
    evidence: {
      value: "6 endpoints · 11 tests",
      label: "Upload, list, delete, ask and chat-history API, with a pytest suite that skips loading the models.",
      source: "Public repository. Answer quality has not been measured yet",
    },
    tech: ["Python", "FastAPI", "ChromaDB", "sentence-transformers", "Hugging Face", "Streamlit", "Docker"],
    image: {
      base: "/media/stills/copilot",
      mobile: { base: "/media/stills/copilot-m", width: 660, height: 440 },
      width: 920,
      height: 640,
      alt: "Knowledge Copilot answering “How quickly must a crew isolate a burst main?” with “within 2 hours”, citing page 2 of the uploaded handbook with a score of 0.6473.",
      caption: "Answering a question about a fictional sample handbook, with the cited page. Frame from a local recording.",
    },
    video: {
      src: "/media/copilot-demo.mp4",
      poster: "/media/copilot-demo-poster.jpg",
      width: 1280,
      height: 720,
      caption: "Uploading a fictional sample handbook and asking two questions, run locally with the default local models. The uploaded PDF was written for the recording.",
    },
    links: [
      { label: "Case study", href: "/projects/knowledge-copilot", kind: "case" },
      { label: "Source code", href: "https://github.com/Mansibaher/ai-knowledge-copilot", kind: "source" },
    ],
    accent: "#fbbf24",
  },
  {
    id: "water-leak",
    title: "AI-Enabled Water Leak Detection",
    kind: "Research · M.S. thesis",
    what: "Machine learning that detects and localizes leaks in simulated city water networks using only pressure-sensor readings.",
    problem:
      "Leaks waste water and are hard to find. Pressure changes spread through complex hydraulics, so a model has to tell which node is leaking from small changes at a few sensors.",
    built: [
      "A simulation pipeline in EPANET and WNTR with controlled leak injection, evaluated on the published LeakDB benchmark.",
      "Pressure-residual features (baseline minus observed pressure at each sensor) and models compared by recall and F1: Random Forest, XGBoost and SVM.",
      "AquaTrace, an interactive lab built from my original two-zone network, with a separately trained demonstration model.",
    ],
    evidence: {
      value: "84.5%",
      label: "leak-node localization accuracy across the 22 nodes of the Anytown network (macro-F1 0.85).",
      source: "Random Forest result printed in the thesis notebook",
    },
    note: "Thesis, California State University, Los Angeles (advisor: Dr. Navid Amini). The thesis PDF is not yet available.",
    tech: ["Python", "scikit-learn", "XGBoost", "EPANET", "WNTR", "pandas"],
    image: {
      base: "/media/stills/aquatrace",
      mobile: { base: "/media/stills/aquatrace-m", width: 896, height: 1000 },
      width: 1600,
      height: 1000,
      alt: "AquaTrace water leak lab: a large leak injected at Zone 1, Sensor 2 of a two-zone network, with pressure readings at each sensor.",
      caption: "AquaTrace with a large leak injected at Zone 1 · Sensor 2. It uses a separate demonstration model, not the thesis model.",
    },
    video: {
      src: "/media/aquatrace-demo.mp4",
      poster: "/media/aquatrace-demo-poster.jpg",
      width: 1280,
      height: 720,
      caption: "AquaTrace run locally: injecting a leak, replaying the sensor pressures and saving the experiment. It uses a separate demonstration model, not the thesis model.",
    },
    links: [
      { label: "Case study", href: "/projects/water-leak", kind: "case" },
      { label: "AquaTrace source", href: "https://github.com/Mansibaher/aquatrace", kind: "source" },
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
