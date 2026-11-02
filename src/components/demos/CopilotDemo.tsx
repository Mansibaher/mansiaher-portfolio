"use client";

import { useMemo, useState } from "react";
import type { Project } from "@/data/types";
import { Card, StepNav, Steps } from "./shared";

// The RAG pipeline in miniature, entirely in the browser. The corpus is a
// tiny fictional sample. Retrieval uses word overlap (a stand-in for the real
// MiniLM embeddings + ChromaDB), and the "answer" is stitched together from
// the retrieved text (the real system generates it with flan-t5).

interface Chunk {
  doc: string;
  page: number;
  text: string;
}

const CORPUS: { name: string; pages: string[] }[] = [
  {
    name: "remote-work-policy.pdf",
    pages: [
      "Employees may work remotely up to three days per week with manager approval. Core collaboration hours are 10am to 3pm in the team's home time zone.",
      "Remote equipment requests are submitted through the IT portal. The company provides one monitor and a keyboard for home offices.",
    ],
  },
  {
    name: "expense-guidelines.pdf",
    pages: [
      "Travel expenses must be submitted within 30 days with itemized receipts. Economy class is required for flights under six hours.",
      "Home office purchases above the standard equipment allowance need written approval before purchase.",
    ],
  },
  {
    name: "onboarding-guide.pdf",
    pages: [
      "New hires receive laptop access on day one and complete security training in the first week.",
      "Each new hire is paired with an onboarding buddy for their first 30 days to answer questions about tools and process.",
    ],
  },
];

const QUESTIONS = [
  "How many days can I work remotely?",
  "When are travel expenses due?",
  "Who helps new hires get started?",
];

const STOP = new Set("a an the is are to of for in on with and or how what when who can i my do does be by up per".split(" "));
const words = (s: string) => s.toLowerCase().match(/[a-z0-9]+/g)?.filter((w) => !STOP.has(w)) ?? [];
const stem = (w: string) => w.replace(/(ing|es|s)$/, "");

const STEPS = ["Ingest", "Chunk + embed", "Retrieve", "Answer"];

export default function CopilotDemo({ project }: { project: Project }) {
  const [step, setStep] = useState(0);
  const [question, setQuestion] = useState(QUESTIONS[0]);

  const chunks: Chunk[] = useMemo(
    () => CORPUS.flatMap((d) => d.pages.map((text, i) => ({ doc: d.name, page: i + 1, text }))),
    [],
  );

  const ranked = useMemo(() => {
    const q = new Set(words(question).map(stem));
    return chunks
      .map((c) => {
        const w = words(c.text).map(stem);
        const hits = w.filter((x) => q.has(x)).length;
        return { c, score: q.size ? hits / Math.sqrt(w.length * q.size) : 0 };
      })
      .sort((a, b) => b.score - a.score);
  }, [chunks, question]);
  const top = ranked.slice(0, 3).filter((r) => r.score > 0);

  return (
    <div>
      <p className="mb-4 max-w-2xl text-sm leading-relaxed text-slate-400">
        Knowledge Copilot works on <strong className="text-slate-200">any PDF collection</strong>, not one fixed dataset. Here it runs on three short
        fictional documents so you can see each stage of the pipeline.
      </p>
      <Steps steps={STEPS} current={step} onSelect={setStep} />

      <div className="mt-5">
        {step === 0 && (
          <div className="grid gap-3 md:grid-cols-3">
            {CORPUS.map((d) => (
              <Card key={d.name} title={d.name} tag="Sample">
                <p className="text-xs text-slate-500">{d.pages.length} pages · text extracted per page with pypdf</p>
                <p className="mt-2 line-clamp-3 text-[13px] text-slate-400">{d.pages[0]}</p>
              </Card>
            ))}
          </div>
        )}

        {step === 1 && (
          <Card title={`${chunks.length} chunks, each with document + page metadata`}>
            <ul className="grid gap-2 md:grid-cols-2">
              {chunks.map((c) => (
                <li key={c.doc + c.page} className="rounded-lg border border-white/5 p-2.5 text-[12px] text-slate-400">
                  <span className="font-mono text-[10px] text-amber-300">
                    {c.doc} · p.{c.page}
                  </span>
                  <span className="mt-1 block">{c.text}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-slate-500">
              Real system: 800-character chunks with 150 overlap, embedded with all-MiniLM-L6-v2 and stored in ChromaDB.
            </p>
          </Card>
        )}

        {(step === 2 || step === 3) && (
          <div className="space-y-4">
            <Card title="Ask a question">
              <div className="flex flex-wrap gap-2">
                {QUESTIONS.map((q) => (
                  <button key={q} type="button" className={`chip chip--button ${question === q ? "chip--active" : ""}`} onClick={() => setQuestion(q)}>
                    {q}
                  </button>
                ))}
              </div>
              <label className="mt-3 block">
                <span className="sr-only">Your question</span>
                <input className="input" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ask about the sample documents…" />
              </label>
            </Card>

            {step === 2 && (
              <Card title="Top-k retrieved chunks" tag="Word-overlap stand-in">
                <ol className="space-y-2" aria-live="polite">
                  {ranked.slice(0, 4).map((r, i) => (
                    <li key={r.c.doc + r.c.page} className={`rounded-lg border p-2.5 text-[13px] ${i < 3 && r.score > 0 ? "border-amber-300/30" : "border-white/5 opacity-50"}`}>
                      <div className="flex justify-between font-mono text-[10px]">
                        <span className="text-amber-300">
                          {r.c.doc} · p.{r.c.page}
                        </span>
                        <span className="text-slate-500">score {r.score.toFixed(2)}</span>
                      </div>
                      <p className="mt-1 text-slate-400">{r.c.text}</p>
                    </li>
                  ))}
                </ol>
              </Card>
            )}

            {step === 3 && (
              <Card title="Answer with citations" tag="Assembled from retrieved text">
                {top.length ? (
                  <>
                    <p className="text-sm leading-relaxed text-slate-200">
                      {top[0].c.text.split(". ")[0].replace(/\.$/, "")}. <sup className="text-amber-300">[1]</sup>
                    </p>
                    <ol className="mt-3 space-y-1 text-xs text-slate-500">
                      {top.map((r, i) => (
                        <li key={r.c.doc + r.c.page}>
                          [{i + 1}] {r.c.doc}, page {r.c.page} · relevance {r.score.toFixed(2)}
                        </li>
                      ))}
                    </ol>
                  </>
                ) : (
                  <p className="text-sm text-slate-400">
                    Nothing relevant was retrieved, so the Copilot says it doesn't know rather than guessing.
                  </p>
                )}
                <p className="mt-3 text-xs text-slate-500">
                  Real system: the top-4 chunks go into a prompt that says to answer only from the context, using a local flan-t5 model. Hosted LLM
                  providers are planned.
                </p>
              </Card>
            )}
          </div>
        )}
      </div>
      <StepNav step={step} count={STEPS.length} onStep={setStep} />
      <p className="mt-6 text-xs text-slate-500">
        {project.title} has {project.results.find((r) => r.label === "REST endpoints")?.value} REST endpoints: upload, list and delete documents, ask, and
        chat history.
      </p>
    </div>
  );
}
