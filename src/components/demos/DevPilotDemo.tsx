"use client";

import { useEffect, useState } from "react";
import type { Project } from "@/data/types";
import { Card, Code, StepNav, Steps } from "./shared";

// Walkthrough of DevPilot's real API sequence (from its README), with
// illustrative sample responses. Nothing here talks to a server.

const STEPS = ["Authenticate", "Register a repo", "Index it", "Search"];
const REPO = "https://github.com/example/sample-api";

const SAMPLE_QUERIES = [
  {
    q: "where are JWT tokens validated",
    hits: [
      { path: "app/core/security.py", lines: "12–51", score: 0.81, snippet: "def decode_access_token(token: str) -> Claims:\n    payload = jwt.decode(token, key, algorithms=[\"HS256\"])\n    ..." },
      { path: "app/api/deps.py", lines: "20–59", score: 0.74, snippet: "async def current_user(creds = Depends(bearer)):\n    claims = decode_access_token(creds.credentials)\n    ..." },
      { path: "tests/test_auth.py", lines: "88–127", score: 0.66, snippet: "def test_rejects_alg_none(client):\n    ..." },
    ],
  },
  {
    q: "RATE_LIMIT_BURST",
    hits: [
      { path: "app/core/config.py", lines: "40–79", score: 0.77, snippet: "class Settings(BaseSettings):\n    rate_limit_burst: int = 20\n    ..." },
      { path: "app/middleware/limits.py", lines: "1–40", score: 0.7, snippet: "bucket = TokenBucket(settings.rate_limit_burst, ...)\n..." },
    ],
  },
  {
    q: "how are background jobs retried",
    hits: [
      { path: "app/worker/queue.py", lines: "30–69", score: 0.79, snippet: "SELECT ... FOR UPDATE SKIP LOCKED\n-- expired leases are reclaimed\n..." },
      { path: "app/services/indexing.py", lines: "110–149", score: 0.68, snippet: "if job.attempts >= job.max_attempts:\n    mark_failed(job)\n..." },
    ],
  },
];

export default function DevPilotDemo({ project }: { project: Project }) {
  const [step, setStep] = useState(0);
  return (
    <div>
      <p className="mb-4 max-w-2xl text-sm leading-relaxed text-slate-400">
        DevPilot is a backend API, currently at milestone 4. Step through the request sequence a client makes, from login to cited semantic search. The
        responses are illustrative samples shaped like the real ones.
      </p>
      <Steps steps={STEPS} current={step} onSelect={setStep} />
      <div className="mt-5">
        {step === 0 && <AuthStep />}
        {step === 1 && <RepoStep />}
        {step === 2 && <IndexStep />}
        {step === 3 && <SearchStep />}
      </div>
      <StepNav step={step} count={STEPS.length} onStep={setStep} />
      <p className="mt-6 text-xs text-slate-500">
        Not built yet ({project.roadmap.filter((m) => m.state === "planned").map((m) => m.label).join(", ")}): hybrid retrieval and LLM-written answers.
        DevPilot&apos;s own browser workspace runs locally and isn&apos;t hosted publicly, so this walkthrough uses sample responses instead.
      </p>
    </div>
  );
}

function AuthStep() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card title="Request">
        <Code>{`POST /api/v1/auth/login
{ "email": "you@example.com",
  "password": "a proper long passphrase" }`}</Code>
      </Card>
      <Card title="Response · 200" tag="Sample">
        <Code>{`{ "access_token": "eyJhbGciOi…(sample)",
  "token_type": "bearer" }`}</Code>
        <p className="mt-3 text-xs leading-relaxed text-slate-400">
          Argon2id password hashing. HS256 JWTs valid for 15 minutes with the algorithm pinned. Unknown emails and wrong passwords get the same 401 with
          the same amount of work.
        </p>
      </Card>
    </div>
  );
}

function RepoStep() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card title="Request">
        <Code>{`POST /api/v1/repositories
Authorization: Bearer <token>
{ "url": "${REPO}" }`}</Code>
      </Card>
      <Card title="Response · 201" tag="Sample">
        <Code>{`{ "id": "0192…",
  "url": "${REPO}",
  "index_status": "not_indexed" }`}</Code>
        <p className="mt-3 text-xs leading-relaxed text-slate-400">
          Only <code>https://github.com/owner/repo</code> URLs pass validation. Other schemes, hosts, embedded credentials and path tricks are rejected
          before anything touches the network.
        </p>
      </Card>
    </div>
  );
}

const JOB_STATES = ["queued", "running · cloning", "running · discovering files", "running · chunking + embedding", "succeeded"];

function IndexStep() {
  const [i, setI] = useState(0);
  const [started, setStarted] = useState(false);
  useEffect(() => {
    if (!started || i >= JOB_STATES.length - 1) return;
    const t = setTimeout(() => setI((n) => n + 1), 900);
    return () => clearTimeout(t);
  }, [started, i]);

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card title="Request">
        <Code>{`POST /api/v1/repositories/{id}/index   → 202
GET  /api/v1/repositories/{id}/jobs/{job_id}`}</Code>
        <button
          type="button"
          className="btn btn--small btn--primary mt-3"
          onClick={() => {
            setI(0);
            setStarted(true);
          }}
        >
          {started ? "Run again" : "Queue indexing job"}
        </button>
      </Card>
      <Card title="Job status (polled)" tag="Simulated">
        <ol className="space-y-1.5 font-mono text-xs" aria-live="polite">
          {JOB_STATES.map((s, n) => (
            <li key={s} className={n < i ? "text-slate-500" : n === i && started ? "text-cyan-300" : "text-slate-700"}>
              {n < i ? "✓" : n === i && started ? "›" : "·"} {s}
            </li>
          ))}
        </ol>
        <p className="mt-3 text-xs leading-relaxed text-slate-400">
          A separate worker claims jobs from a Postgres queue with <code>FOR UPDATE SKIP LOCKED</code> and renews a heartbeat lease. Files are split into
          40-line windows (10 overlapping) and embedded with jina-embeddings-v2-base-code into pgvector.
        </p>
      </Card>
    </div>
  );
}

function SearchStep() {
  const [qi, setQi] = useState(0);
  const sample = SAMPLE_QUERIES[qi];
  return (
    <div className="space-y-4">
      <Card title="Request">
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Sample queries">
          {SAMPLE_QUERIES.map((s, i) => (
            <button key={s.q} type="button" role="radio" aria-checked={qi === i} className={`chip chip--button ${qi === i ? "chip--active" : ""}`} onClick={() => setQi(i)}>
              {s.q}
            </button>
          ))}
        </div>
        <Code>{`POST /api/v1/repositories/{id}/search
{ "query": "${sample.q}", "top_k": 5 }`}</Code>
      </Card>
      <Card title="Ranked chunks with citations" tag="Illustrative sample">
        <ol className="space-y-3">
          {sample.hits.map((h) => (
            <li key={h.path} className="rounded-lg border border-white/5 p-3">
              <div className="flex items-baseline justify-between gap-2 font-mono text-xs">
                <span className="text-cyan-300">
                  {h.path} <span className="text-slate-500">L{h.lines}</span>
                </span>
                <span className="text-slate-500">cosine {h.score.toFixed(2)}</span>
              </div>
              <Code>{h.snippet}</Code>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-xs leading-relaxed text-slate-400">
          Searching an exact identifier like <code>RATE_LIMIT_BURST</code> is why hybrid (full-text + vector) retrieval is the next milestone.
        </p>
      </Card>
    </div>
  );
}
