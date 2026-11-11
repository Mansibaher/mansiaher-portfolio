import type { Project } from "./types";

// Flagship projects. Every claim here traces back to the project's own
// README/source, the thesis decks/notebooks, or Mansi's resume — see
// CONTENT.md for sources and for what still needs confirming.

export const projects: Project[] = [
  {
    id: "devpilot-ai",
    title: "DevPilot AI",
    category: "Backend · Code intelligence",
    tagline: "Ask questions about a GitHub repository and get answers grounded in its actual source.",
    status: "in-development",
    statusNote: "Milestone 4 of 9: semantic search with citations, plus a browser workspace served by the API. LLM answers and hybrid retrieval are planned.",
    role: "Sole engineer",
    overview:
      "DevPilot indexes public GitHub repositories and lets you search them in natural language. Results come back as ranked source chunks with citations to the exact files and line ranges. The backend is a layered FastAPI service with a durable Postgres job queue, a separate indexing worker and pgvector semantic search. A browser workspace served by the API lets you sign in, import a public repository, index it and follow each citation to the indexed commit on GitHub.",
    problem:
      "Generic chat assistants answer questions about a codebase from memory and rarely say where an answer came from. DevPilot grounds every result in the repository's real source and points to the lines it used.",
    stack: [
      { group: "API", items: ["Python 3.12", "FastAPI", "Pydantic v2", "structlog"] },
      { group: "Data", items: ["PostgreSQL 16", "pgvector (HNSW)", "SQLAlchemy 2 (async)", "Alembic"] },
      { group: "ML", items: ["sentence-transformers", "jina-embeddings-v2-base-code"] },
      { group: "Security", items: ["Argon2id", "PyJWT (HS256)"] },
      { group: "Quality & ops", items: ["pytest", "mypy (strict)", "ruff", "Docker Compose", "GitHub Actions"] },
    ],
    architecture: {
      summary: "Clean layering in one direction only. Providers sit behind ports, so models and services can be swapped by configuration.",
      layers: [
        { name: "API routes", detail: "Parse, authenticate and delegate. No business logic." },
        { name: "Services", detail: "All logic, no HTTP or SQL, so IndexingService runs unchanged inside the worker." },
        { name: "Repositories", detail: "The only layer that emits SQL. Every user table is owner-scoped." },
        { name: "Providers", detail: "Ports and adapters for embeddings, LLM and VCS. Tests use a deterministic fake embedder." },
        { name: "Worker + queue", detail: "A Postgres table claimed with FOR UPDATE SKIP LOCKED, with heartbeat leases and reclaim." },
        { name: "Postgres + pgvector", detail: "Chunks and embeddings in separate tables. HNSW index, cosine similarity." },
      ],
    },
    decisions: [
      { title: "Postgres as the job queue", why: "Indexing takes minutes. SKIP LOCKED gives a durable, restartable queue without adding Redis." },
      { title: "Separate worker process", why: "An out-of-memory error while embedding a large repo must not take down the API." },
      { title: "HNSW over IVFFlat", why: "HNSW builds incrementally, which suits repositories that keep arriving. IVFFlat needs training data and retuning." },
      { title: "Embeddings split from chunks", why: "You can re-embed with a new model without touching chunk text, and the ANN index stays on a narrow table." },
      { title: "Discard clones after indexing", why: "Persisted working trees grow without bound and buy nothing." },
    ],
    challenges: [
      {
        challenge: "Cloning arbitrary repositories safely",
        solution:
          "Only https://github.com/owner/repo URLs are accepted, validated with urllib.parse. git runs with shell=False, a scrubbed environment, https-only protocol and a timeout. Clones are shallow and blobless into a temp directory that is always removed.",
      },
      {
        challenge: "Keeping the index clean and cheap",
        solution:
          "Discovery filters skip dependency and build folders, secrets, lockfiles and binaries (null-byte sniff). Re-indexing is skipped when HEAD is unchanged, and only changed files are re-chunked.",
      },
      {
        challenge: "Authentication that can't be used to enumerate accounts",
        solution: "One generic 401 for an unknown email or a wrong password, with equal work in both paths. JWT decoding pins the algorithm.",
      },
    ],
    results: [
      { label: "Automated tests", value: "144", source: "Counted in the public repository: 19 test files, 78 unit and 66 integration tests against real Postgres" },
      { label: "Milestones complete", value: "4 / 9", source: "Project README roadmap" },
      { label: "Retrieval eval harness", value: "Built", source: "15 hand-labeled queries, recall@1/5/10 and MRR. Not yet run." },
    ],
    resultsNote: "No retrieval-quality metrics yet: the evaluation harness exists but hasn't been run, so none are shown.",
    roadmap: [
      { label: "M1–M2", state: "done", detail: "Service skeleton, auth" },
      { label: "M3", state: "done", detail: "Durable job queue, worker, hardened cloning" },
      { label: "M4", state: "done", detail: "Chunking, code embeddings, pgvector semantic search" },
      { label: "Browser workspace", state: "done", detail: "Sign in, import and index a repo, ask, follow citations to GitHub" },
      { label: "M5", state: "planned", detail: "Hybrid retrieval (vector + full-text, RRF)" },
      { label: "M6", state: "planned", detail: "Tree-sitter AST-aware chunking" },
      { label: "M7", state: "planned", detail: "Chat with LLM answers, SSE streaming, citations" },
      { label: "M8", state: "planned", detail: "React frontend" },
      { label: "M9", state: "planned", detail: "Test hardening and docs" },
    ],
    links: [{ label: "GitHub", url: "https://github.com/Mansibaher/devpilot" }],
    demo: {
      kind: "guided",
      scenario: "devpilot",
      dataNote:
        "Guided walkthrough of the real API flow with illustrative sample responses. DevPilot isn't hosted publicly, so nothing here calls a live server.",
    },
    accent: "violet",
    missing: ["Screenshots or a short recording of the browser workspace", "Retrieval eval numbers once run"],
  },
  {
    id: "water-leak",
    title: "AI-Enabled Water Leak Detection",
    shortTitle: "Water Leak Detection",
    category: "Master's thesis · Machine learning",
    tagline: "Detecting and localizing leaks in simulated urban water networks from pressure-sensor data.",
    status: "research",
    statusNote: "M.S. thesis, California State University, Los Angeles (advisor: Dr. Navid Amini).",
    role: "Researcher (M.S. thesis) and Research Assistant",
    overview:
      "My master's thesis, “AI-Enabled Leak Detection in Simulated Urban Water Distribution Networks and Prospects for Residential-Level Usage”, studies how well classical machine learning can detect a leak, identify the affected zone and localize the leaking node, using only pressure-sensor readings.",
    problem:
      "Leaks waste water and are hard to find: pressure changes propagate through complex hydraulics, and a model has to generalize across many leak scenarios and locations.",
    stack: [
      { group: "Simulation", items: ["EPANET", "WNTR"] },
      { group: "ML", items: ["scikit-learn", "Random Forest", "XGBoost", "SVM", "Logistic Regression"] },
      { group: "Data", items: ["Python", "pandas", "NumPy"] },
      { group: "Analysis", items: ["matplotlib", "seaborn", "Google Colab"] },
    ],
    architecture: {
      summary: "From a simulated network to a localized leak.",
      layers: [
        { name: "Hydraulic simulation", detail: "EPANET/WNTR networks with controlled leak injection. Benchmark scenarios come from LeakDB." },
        { name: "Pressure residuals", detail: "Features are ΔP = P(baseline) − P(leak) at each sensor node, e.g. X = (ΔP₁ … ΔP₂₂)." },
        { name: "Models", detail: "Random Forest plus baseline classifiers (XGBoost, SVM) for detection and node localization." },
        { name: "Validation", detail: "5-fold cross-validation, scenario holdout and noise-robustness tests (0–20% noise)." },
      ],
    },
    decisions: [
      { title: "Pressure residuals, not raw pressure", why: "Subtracting the no-leak baseline isolates the leak's signature from normal demand patterns." },
      { title: "Benchmark on LeakDB", why: "A published benchmark (Vrachimis et al., 2020) makes results comparable and reproducible." },
      { title: "Choose models by recall and F1", why: "A missed leak costs more than a false alarm, so accuracy alone is misleading." },
    ],
    challenges: [
      {
        challenge: "Weak signal at some nodes",
        solution: "Per-node analysis showed which locations are hard to localize (nodes 14, 17, 21 and 22 on Anytown), guiding where sensors and features matter most.",
      },
      {
        challenge: "Generalizing beyond one scenario",
        solution: "Scenario-holdout validation and injected sensor noise test whether the model learns hydraulics rather than memorizing cases.",
      },
    ],
    results: [
      { label: "Leak-node localization, Anytown (22 nodes)", value: "84.5% accuracy", source: "Random Forest, macro-F1 0.85. Printed in the thesis notebook." },
      { label: "Leak detection, LeakDB (21,120 samples)", value: "96.4% accuracy", source: "Random Forest. Reported in the Spring 2026 defense slides." },
      { label: "Precision / recall / F1 (same run)", value: "95.8% / 96.1% / 95.9%", source: "Spring 2026 defense slides" },
    ],
    resultsNote: "Each number shows its source. Detection and localization are different tasks, so they aren't directly comparable.",
    roadmap: [
      { label: "Simulation pipeline", state: "done", detail: "EPANET network with controlled leak injection" },
      { label: "LeakDB evaluation", state: "done", detail: "Detection and node localization" },
      { label: "Hardware testbed", state: "planned", detail: "Real sensors and sensor-noise modeling" },
      { label: "Sequence models", state: "planned", detail: "CNN/LSTM on pressure time series" },
      { label: "Monitoring dashboard", state: "planned", detail: "Real-time view of network sensors" },
    ],
    links: [{ label: "AquaTrace lab (separate demo model)", url: "https://github.com/Mansibaher/aquatrace" }],
    demo: {
      kind: "guided",
      scenario: "water-leak",
      dataNote:
        "Interactive demo on a small synthetic network. Pressures come from a simple illustrative model, not the thesis data, and the localization rule is a teaching heuristic, not the thesis model.",
    },
    accent: "cyan",
    missing: [
      "Thesis PDF or link (final document not found locally)",
      "Confirm the 96.4% LeakDB result and its notebook",
      "Testbed (3-fold CV) results if they should appear",
      "Any figures you'd like shown (confusion matrix, network diagram)",
    ],
  },
  {
    id: "knowledge-copilot",
    title: "AI Knowledge Copilot",
    shortTitle: "Knowledge Copilot",
    category: "Applied AI · RAG",
    tagline: "A reusable retrieval-augmented generation (RAG) platform: upload any PDFs, ask questions, get cited answers.",
    status: "prototype",
    statusNote: "Working end to end with a local model. Hosted LLM providers are planned.",
    role: "Sole engineer",
    overview:
      "Knowledge Copilot is a document question-answering platform. It works with any set of PDFs, from handbooks and research papers to internal docs, not one fixed corpus. Each answer cites the source file, page and passage it came from, with a relevance score.",
    problem:
      "Teams have knowledge locked inside PDFs. Keyword search misses meaning, and a plain LLM invents answers. RAG retrieves the relevant passages first and answers only from them.",
    stack: [
      { group: "API", items: ["Python", "FastAPI", "SQLAlchemy 2", "SQLite"] },
      { group: "Retrieval", items: ["ChromaDB", "sentence-transformers", "all-MiniLM-L6-v2"] },
      { group: "Generation", items: ["transformers", "google/flan-t5-base (local)"] },
      { group: "UI & ops", items: ["Streamlit", "pypdf", "Docker Compose", "pytest", "GitHub Actions"] },
    ],
    architecture: {
      summary: "Two services, a layered backend and a pluggable LLM provider.",
      layers: [
        { name: "Streamlit UI", detail: "Upload PDFs, ask questions and inspect citations. Talks to the API over HTTP." },
        { name: "Ingestion", detail: "Per-page PDF extraction, then character chunks (800 chars, 150 overlap), then embeddings, then ChromaDB with document/page metadata." },
        { name: "Retrieval", detail: "Embed the question and take the top-4 chunks by cosine similarity." },
        { name: "Generation", detail: "A prompt that says to answer only from the retrieved context, using a local flan-t5 model behind an LLMProvider interface." },
        { name: "Storage", detail: "ChromaDB for vectors, SQLite for document metadata and chat history." },
      ],
    },
    decisions: [
      { title: "LLM behind a provider interface", why: "The local model works today, and hosted models can be added without touching the pipeline." },
      { title: "Page-level citations", why: "Answers are only trustworthy if a reader can jump to the exact source passage." },
      { title: "Lazy model loading", why: "Tests and CI don't pay the cost of loading embedding and generation models." },
    ],
    challenges: [
      {
        challenge: "Grounding answers in the documents",
        solution: "The prompt restricts the model to the retrieved context, and each answer ships with its supporting chunks and scores.",
      },
      {
        challenge: "Keeping it general-purpose",
        solution: "Nothing is specific to one corpus. Documents can be added or deleted through the API, and retrieval spans everything uploaded.",
      },
    ],
    results: [
      { label: "REST endpoints", value: "6", source: "Health, document upload/list/delete, ask, chat history" },
      { label: "Automated tests", value: "11", source: "Chunking, PDF service, repository and API health" },
    ],
    resultsNote: "No answer-quality metrics have been measured yet.",
    roadmap: [
      { label: "PDF ingestion + cited Q&A", state: "done" },
      { label: "Hosted LLM providers", state: "planned", detail: "OpenAI / Anthropic behind the existing interface" },
      { label: "Hybrid search + re-ranking", state: "planned" },
      { label: "Async ingestion worker", state: "planned" },
      { label: "Auth, multi-tenancy, Postgres", state: "planned" },
      { label: "DOCX / TXT / HTML", state: "planned" },
    ],
    links: [{ label: "GitHub", url: "https://github.com/Mansibaher/ai-knowledge-copilot" }],
    demo: {
      kind: "guided",
      scenario: "copilot",
      dataNote:
        "Step-by-step walkthrough of the RAG pipeline over a tiny built-in sample corpus. Retrieval runs in your browser with simple word-overlap scoring. Answers are assembled from the retrieved text, not generated by the real model.",
    },
    accent: "amber",
    missing: ["A screenshot of the Streamlit UI", "Answer-quality evaluation, if you run one"],
  },
  {
    id: "brain-mri",
    title: "Brain Tumor MRI Classifier",
    shortTitle: "Brain MRI Classifier",
    category: "Deep learning · Explainable AI",
    tagline: "A ResNet18 transfer-learning classifier that labels brain MRI scans as tumor or no tumor, and explains each prediction with Grad-CAM.",
    status: "complete",
    statusNote: "Research and educational prototype. Not clinically validated.",
    role: "Sole engineer",
    overview:
      "This project fine-tunes an ImageNet-pretrained ResNet18 on a public Kaggle brain-MRI dataset of 253 images (tumor / no tumor). A Streamlit app runs the model on an uploaded scan and adds a Grad-CAM heatmap, so every prediction shows which regions of the scan influenced it.",
    problem:
      "Image classifiers are hard to trust when they are black boxes. Grad-CAM makes the model's evidence visible, which matters for any medical-imaging research.",
    stack: [
      { group: "Modeling", items: ["Python", "PyTorch", "torchvision ResNet18", "Transfer learning"] },
      { group: "Explainability", items: ["Grad-CAM"] },
      { group: "App", items: ["Streamlit"] },
      { group: "Data", items: ["Kaggle brain MRI dataset (tumor / no tumor)"] },
    ],
    architecture: {
      summary: "From a scan to a prediction with an explanation.",
      layers: [
        { name: "Preprocessing", detail: "Resize each scan to 224×224 and normalize it." },
        { name: "Model", detail: "An ImageNet-pretrained ResNet18 with a new two-class output layer (tumor / no tumor)." },
        { name: "Explanation", detail: "Grad-CAM saliency maps overlaid on the input scan." },
        { name: "Inference", detail: "A Streamlit app: upload a scan, see the prediction and its Grad-CAM overlay." },
      ],
    },
    decisions: [
      { title: "Transfer learning", why: "A pretrained backbone learns well from a modest public dataset." },
      { title: "Explainability built in", why: "Grad-CAM shows whether the model looks at plausible regions, not artifacts." },
    ],
    challenges: [
      {
        challenge: "Limited data",
        solution: "Starting from ImageNet-pretrained weights, the network only has to adapt to MRI scans rather than learn vision from 253 images.",
      },
    ],
    results: [],
    resultsNote: "The repository doesn't record evaluation metrics yet, so none are shown.",
    roadmap: [],
    links: [{ label: "GitHub", url: "https://github.com/Mansibaher/BrainTumorClassifier" }],
    demo: {
      kind: "guided",
      scenario: "mri",
      dataNote:
        "Every scan, score and heatmap in this demo is a synthetic illustration drawn in your browser. Nothing is a real MRI or real model output.",
    },
    disclaimer:
      "Research and educational project only. It is not a medical device, is not clinically validated, and must not be used for diagnosis.",
    accent: "ice",
    missing: [
      "Evaluation metrics and the train/test split (the repo's notebook is empty and train.py only logs loss)",
      "Real sample predictions + Grad-CAM images you're comfortable publishing (and dataset license check)",
    ],
  },
];

export const statusLabel: Record<Project["status"], string> = {
  "in-development": "In development",
  research: "Research",
  prototype: "Prototype",
  complete: "Complete",
  live: "Live",
};

export function getProject(id: string | null | undefined) {
  return projects.find((p) => p.id === id) ?? null;
}

export function projectIndex(id: string) {
  return projects.findIndex((p) => p.id === id);
}
