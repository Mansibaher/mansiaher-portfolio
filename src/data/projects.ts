import type { Block, Item, Project } from "./types";

const text = (t: string): Block => ({ kind: "text", text: t });
const list = (...items: [string, string][]): Block => ({ kind: "list", items: items.map(toItem) });
const steps = (...items: [string, string][]): Block => ({ kind: "steps", items: items.map(toItem) });
const toItem = ([term, detail]: [string, string]): Item => ({ term, detail });

// In the order the homepage and the 3D workspace show them.
export const projects: Project[] = [
  {
    id: "dataguard",
    title: "DataGuard",
    category: "Backend · Data pipelines",
    status: "complete",
    summary: "Validates uploaded data against versioned rules, quarantines the rows that fail, and resumes interrupted runs without writing anything twice.",
    sections: [
      {
        title: "Resuming an interrupted run",
        blocks: [
          text("Batch jobs stop halfway. A simple retry either loses rows or writes them twice, so recovery shaped most of the design. PostgreSQL holds all the state; Celery and Redis only deliver the work."),
          steps(
            ["A batch commits", "250 rows at a time. Accepted records, failures, counters, the checkpoint and the worker's lease renewal go into one transaction."],
            ["The worker dies", "Anything from the unfinished batch rolls back, so a batch is either fully saved or not there."],
            ["The lease runs out", "After 15 seconds without a renewal, a scheduled scan finds the run and queues it again."],
            ["Another worker continues", "It starts from the checkpoint. A fencing token stops the first worker from committing if it comes back late."],
          ),
          text("As a last guard, each dataset has unique business keys in the database, so a repeated delivery can't create a second accepted record. Delivery is at least once; the constraints are what make that safe."),
        ],
      },
      {
        title: "What I measured",
        blocks: [
          {
            kind: "table",
            caption: "Local runs on PostgreSQL 16 on a shared laptop, not production capacity figures.",
            head: ["Check", "Result"],
            rows: [
              ["2,000-row run, process killed after 250 committed rows, then resumed", "2,000 accepted, 0 duplicates"],
              ["100,000-row run with 4 seeded failures", "99,996 accepted, 4 quarantined"],
              ["The same 100,000-row run delivered two more times", "0 extra writes"],
              ["Backend tests", "23 passed"],
              ["Browser tests against the full Docker Compose stack", "2 passed"],
            ],
          },
        ],
      },
      {
        title: "A rollback test that failed on SQLite",
        blocks: [
          text("The test for a half-finished batch failed during development on SQLite. The cause was the older transaction handling in Python's sqlite3 driver, and explicit BEGIN statements fixed it. SQLite also has no row locks, so the concurrency tests only run on PostgreSQL."),
        ],
      },
      {
        title: "Correcting rejected rows",
        blocks: [
          text("A rejected row keeps its original values and the reason it failed. Someone can correct it and replay it, and both steps go into the audit trail. Rule sets are versioned and never edited in place, so a replay runs against the same rules as the first attempt."),
        ],
      },
    ],
    stack: ["Python", "FastAPI", "PostgreSQL", "SQLAlchemy", "Alembic", "Celery", "Redis", "Next.js", "TypeScript", "pytest", "Playwright", "Docker Compose"],
    limits: [
      "The kill test covers the processing code. The version that kills the Celery worker is written but hasn't been run on this setup.",
      "It runs locally on synthetic data and isn't hosted.",
    ],
    links: [{ label: "GitHub", url: "https://github.com/Mansibaher/dataguard" }],
    demo: { kind: "capture" },
    video: {
      src: "/media/dataguard-demo-full.mp4",
      poster: "/media/dataguard-demo-full-poster.jpg",
      title: "DataGuard demo recording",
      caption: "Recorded locally with a synthetic file: upload, 32 accepted and 8 rejected, correct a record, replay it, check the audit trail.",
    },
    accent: "cyan",
  },
  {
    id: "devpilot-ai",
    title: "DevPilot AI",
    category: "Backend · Code search",
    status: "in-development",
    summary: "Search a public GitHub repository in plain English and get the matching code with its file and line numbers.",
    sections: [
      {
        title: "Cloning repositories safely",
        blocks: [
          text("DevPilot runs git on addresses that users type in, so the import step is locked down. Only https://github.com/owner/repo is accepted. Git runs without a shell, with a clean environment, HTTPS only and a timeout. Clones are shallow, go into a temporary folder and are always deleted afterwards."),
          text("Dependency folders, lockfiles, binaries and files that look like secrets are skipped before anything is indexed."),
        ],
      },
      {
        title: "Indexing in the background",
        blocks: [
          text("Indexing takes minutes, so it runs in its own process: if embedding a large repository runs out of memory, the API stays up. The queue is a PostgreSQL table claimed with SKIP LOCKED, which avoids adding Redis for one job type. Workers renew a lease while they run, and a job whose lease goes stale returns to the queue."),
          text("Re-indexing is skipped when the repository's HEAD hasn't moved, and otherwise only changed files are processed."),
        ],
      },
      {
        title: "Search and citations",
        blocks: [
          text("Code is split into chunks, embedded with a code-specific model and searched with pgvector. Each result links to the exact lines on GitHub at the commit that was indexed, so the link still matches after the branch moves on."),
          list(
            ["HNSW index", "It can grow as repositories are added. IVFFlat needs data to train on first."],
            ["Embeddings in their own table", "Changing the model means re-embedding, without touching the stored code."],
          ),
        ],
      },
      {
        title: "Tests",
        blocks: [
          text("196 backend tests passed against PostgreSQL in September 2026. They include two workers claiming jobs at the same time and a job being picked up again after its worker's lease expired. The same generic 401 covers an unknown email and a wrong password, with equal work in both paths."),
        ],
      },
    ],
    stack: ["Python", "FastAPI", "PostgreSQL", "pgvector", "SQLAlchemy (async)", "Alembic", "sentence-transformers", "pytest", "mypy", "Docker Compose", "GitHub Actions"],
    limits: [
      "Four of nine planned milestones are done. Next are hybrid search, then generated answers.",
      "Search quality hasn't been measured: the evaluation set exists but hasn't been run.",
      "It runs locally and isn't hosted.",
    ],
    links: [{ label: "GitHub", url: "https://github.com/Mansibaher/devpilot" }],
    demo: {
      kind: "guided",
      scenario: "devpilot",
      dataNote: "A walkthrough of the real API flow with sample responses. Nothing here calls a live server.",
    },
    video: {
      src: "/media/devpilot-demo-full.mp4",
      poster: "/media/devpilot-demo-full-poster.jpg",
      title: "DevPilot AI demo recording",
      caption: "A real search in DevPilot's local browser workspace, over my BrainTumorClassifier repository.",
    },
    accent: "violet",
  },
  {
    id: "rolematch",
    title: "RoleMatch",
    category: "Backend · Search and ranking",
    status: "complete",
    summary: "Ranks job postings by how well a résumé documents each requirement, and shows the résumé line behind every match.",
    sections: [
      {
        title: "Matching requirements to evidence",
        blocks: [
          text("Counting keywords gives false matches: a naive search finds “java” inside “javascript”. Comparing embeddings of a whole résumé and a whole posting gives one score with no explanation."),
          text("RoleMatch reads the individual requirements out of a posting instead. Full-text search and pgvector narrow down the postings, then each requirement is marked supported, partly supported, not shown or unclear, with the résumé text it relied on. Those marks decide the final order."),
        ],
      },
      {
        title: "Evaluation",
        blocks: [
          {
            kind: "table",
            caption: "nDCG@10, higher is better. Five synthetic résumés and 36 fictional postings, split in half.",
            head: ["Ranking method", "Tuning half", "Held-out half"],
            rows: [
              ["Keywords", "0.68", "0.84"],
              ["Embeddings only", "0.83", "0.79"],
              ["RoleMatch", "0.93", "0.96"],
            ],
          },
          text("The first run found only 27 of 32 requirements in the development postings, which exposed bugs in the extraction step. I wrote a second set of labeled postings before fixing them. After the fixes, all 19 requirements in that second set were found."),
          text("I wrote the relevance labels myself, which favors my own idea of a good match. I also looked at one résumé's ranking across all 36 postings while fixing two bugs, so the held-out half isn't fully independent. I use this as a regression check. It says nothing about hiring outcomes."),
        ],
      },
      {
        title: "Keeping postings up to date",
        blocks: [
          list(
            ["Repeat imports", "Postings are keyed by their source ID, so importing twice doesn't duplicate them."],
            ["Closing a job", "Only after two complete listings in a row leave it out. A failed or partial fetch never closes anything."],
            ["Rate limits", "Requests are limited per host, and retries respect Retry-After."],
          ),
        ],
      },
      {
        title: "Reading résumés",
        blocks: [
          text("PDF and DOCX files are checked by content and parsed in a separate process with resource limits. Each item in the resulting profile keeps its position in the original file, which is what makes the evidence links possible. An audit of 716 of those links found none pointing at the wrong text."),
        ],
      },
    ],
    stack: ["Python", "FastAPI", "PostgreSQL", "pgvector", "SQLAlchemy", "Alembic", "Celery", "Redis", "Next.js", "TypeScript", "pytest", "Playwright"],
    limits: [
      "The Greenhouse and Lever adapters are tested on fixtures built from the documented formats, not on live job boards.",
      "It runs locally and isn't hosted.",
    ],
    links: [{ label: "GitHub", url: "https://github.com/Mansibaher/rolematch" }],
    demo: { kind: "capture" },
    screenshot: {
      src: "/media/stills/rolematch-evidence-page.jpg",
      alt: "RoleMatch job page labelled “Fictional demo profile · synthetic résumé and job postings”: each required qualification of a synthetic Backend Software Engineer posting is marked Supported with the résumé lines behind it, beside the match score breakdown.",
      width: 1360,
      height: 850,
      caption: "RoleMatch running locally with a fictional résumé and postings.",
    },
    accent: "violet",
  },
  {
    id: "water-leak",
    title: "AI-Enabled Water Leak Detection",
    shortTitle: "Water Leak Detection",
    category: "Applied ML research",
    status: "research",
    summary: "My master's thesis: detecting leaks in simulated city water networks from pressure readings.",
    sections: [
      {
        title: "Research question",
        blocks: [
          text("A leak changes the pressure around it, but so does normal demand. The thesis asks how well classical machine learning can tell the two apart using only pressure sensors, across many leak sizes and positions."),
          text("“AI-Enabled Leak Detection in Simulated Urban Water Distribution Networks and Prospects for Residential-Level Usage”, California State University, Los Angeles, 2026. Advisor: Dr. Navid Amini."),
        ],
      },
      {
        title: "Method",
        blocks: [
          list(
            ["Simulation", "Water networks modeled in EPANET and WNTR with leaks added at known points, plus benchmark scenarios from the published LeakDB dataset."],
            ["Features", "The difference between the no-leak pressure and the measured pressure at each sensor. Subtracting the baseline removes most of the normal demand pattern."],
            ["Models", "Random Forest, XGBoost and SVM, compared on recall and F1. Missing a leak costs more than a false alarm, so accuracy alone would mislead."],
          ),
        ],
      },
      {
        title: "Detection results",
        blocks: [
          {
            kind: "table",
            caption: "Leak detection on simulated LeakDB data, not field measurements.",
            head: ["Model", "F1"],
            rows: [
              ["Random Forest", "95.9% (recall 96.1%)"],
              ["XGBoost", "59%"],
              ["SVM", "58%"],
            ],
          },
        ],
      },
      {
        title: "AquaTrace",
        blocks: [
          text("The recording shows AquaTrace, a small lab I built later on one of the thesis networks. You choose a leak, demand and sensor noise, then see the pressure change. It uses its own demonstration model, so its predictions are not thesis results."),
        ],
      },
    ],
    stack: ["Python", "scikit-learn", "XGBoost", "EPANET", "WNTR", "pandas", "NumPy"],
    limits: [
      "These results are for detecting a leak. I don't publish a figure for locating one.",
      "Everything here is simulated. Testing on physical pipes is future work.",
    ],
    links: [{ label: "AquaTrace code", url: "https://github.com/Mansibaher/aquatrace" }],
    demo: {
      kind: "guided",
      scenario: "water-leak",
      dataNote: "A small synthetic network with a simple teaching rule. It uses neither the thesis data nor the thesis model.",
    },
    video: {
      src: "/media/aquatrace-demo-full.mp4",
      poster: "/media/aquatrace-demo-full-poster.jpg",
      title: "AquaTrace water leak lab demo recording",
      caption: "AquaTrace running locally on simulated EPANET data, with its own demonstration model.",
    },
    accent: "cyan",
  },
  {
    id: "knowledge-copilot",
    title: "AI Knowledge Copilot",
    shortTitle: "Knowledge Copilot",
    category: "Applied AI · Document Q&A",
    status: "prototype",
    summary: "Answers questions about a set of PDFs and cites the file and page each answer came from.",
    sections: [
      {
        title: "Citing the page",
        blocks: [
          text("Text is extracted one page at a time, so every chunk knows its file and page. A question is matched to the four closest chunks, and the model is told to answer only from those. The answer comes back with the chunks, their pages and their relevance scores, so a reader can check it."),
        ],
      },
      {
        title: "Changing the model",
        blocks: [
          text("The language model sits behind a small interface. Today the only implementation is a local flan-t5 model, which needs no API key. Models load on first use, which keeps the tests fast."),
        ],
      },
    ],
    stack: ["Python", "FastAPI", "ChromaDB", "sentence-transformers", "Hugging Face", "SQLAlchemy", "SQLite", "Streamlit", "Docker Compose", "pytest", "GitHub Actions"],
    limits: [
      "Answer quality hasn't been measured, and the local model is small.",
      "Hosted models are planned, not built. The 11 tests cover chunking, PDF reading, storage and API health.",
    ],
    links: [{ label: "GitHub", url: "https://github.com/Mansibaher/ai-knowledge-copilot" }],
    demo: {
      kind: "guided",
      scenario: "copilot",
      dataNote: "A walkthrough on a tiny built-in sample. It scores by word overlap in your browser and doesn't run the real model.",
    },
    video: {
      src: "/media/copilot-demo-full.mp4",
      poster: "/media/copilot-demo-full-poster.jpg",
      title: "AI Knowledge Copilot demo recording",
      caption: "The API and Streamlit app running locally with the default models. The PDF is a fictional handbook.",
    },
    accent: "amber",
  },
  {
    id: "brain-mri",
    title: "Brain Tumor MRI Classifier",
    shortTitle: "Brain MRI Classifier",
    category: "Deep learning",
    status: "prototype",
    summary: "Labels brain MRI scans as tumor or no tumor, with a heatmap of the areas that influenced each prediction.",
    sections: [
      {
        title: "Transfer learning on a small dataset",
        blocks: [
          text("The model is a ResNet18 pretrained on ImageNet, with a new two-class output layer. Starting from pretrained weights suits a dataset this small: the public Kaggle set has 253 scans, and the saved model was trained on 143 of them."),
        ],
      },
      {
        title: "Showing what influenced a prediction",
        blocks: [
          text("A Streamlit app takes a scan and returns the label with a Grad-CAM heatmap over the image. Grad-CAM weights the last convolutional layer by the gradient of the predicted class, which shows whether the model is looking at a plausible area."),
          text("The first version of that step read the gradient without running a backward pass, so the app crashed when it drew the heatmap. It now backpropagates the predicted class first."),
        ],
      },
    ],
    stack: ["Python", "PyTorch", "torchvision", "Grad-CAM", "Streamlit"],
    limits: [
      "Accuracy hasn't been measured. 36 scans were set aside for validation, but the training script doesn't evaluate on them yet.",
      "The loader skipped files ending in uppercase .JPG, which left 179 of the 253 scans usable.",
      "This is a learning project. It is not a medical device and must not be used for diagnosis.",
    ],
    links: [{ label: "GitHub", url: "https://github.com/Mansibaher/BrainTumorClassifier" }],
    demo: {
      kind: "guided",
      scenario: "mri",
      dataNote: "Every scan, score and heatmap here is a synthetic illustration drawn in your browser.",
    },
    video: {
      src: "/media/mri-demo.mp4",
      poster: "/media/mri-demo-poster.jpg",
      title: "Brain MRI classifier demo recording",
      caption: "The Streamlit app running locally. The scans may have been used in training, so this shows the app working, not its accuracy.",
    },
    accent: "ice",
  },
];

export const statusLabel: Record<Project["status"], string> = {
  "in-development": "In development",
  research: "Research",
  prototype: "Prototype",
  complete: "Complete",
};

export function getProject(id: string | null | undefined) {
  return projects.find((p) => p.id === id) ?? null;
}

export function projectIndex(id: string) {
  return projects.findIndex((p) => p.id === id);
}
