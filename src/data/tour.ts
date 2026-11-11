import type { Project } from "./types";
import { getProject } from "./projects";

// Script for the /tour flight. Facts are pulled from projects.ts by key, so a
// renamed or removed entry fails the build rather than leaving stale copy here.

export interface TourBeat {
  kicker: string;
  title: string;
  body: string;
}

export interface TourZone {
  project: Project;
  name: string;
  /** Short location name for the HUD. */
  place: string;
  /** Plain-text steps, shown as the static diagram in calm mode. */
  steps: string[];
  /** What the animated scene is, and what it isn't. */
  sceneNote: string;
  beats: TourBeat[];
}

function need(id: string) {
  const project = getProject(id);
  if (!project) throw new Error(`Tour: unknown project "${id}"`);
  return project;
}

function find<T>(items: T[], match: (item: T) => boolean, what: string) {
  const item = items.find(match);
  if (!item) throw new Error(`Tour: missing ${what} in projects.ts`);
  return item;
}

const layer = (p: Project, name: string) =>
  find(p.architecture.layers, (l) => l.name === name, `layer "${name}"`).detail;
const decision = (p: Project, title: string) =>
  find(p.decisions, (d) => d.title === title, `decision "${title}"`).why;
const challenge = (p: Project, title: string) =>
  find(p.challenges, (c) => c.challenge === title, `challenge "${title}"`).solution;

const devpilot = need("devpilot-ai");
const water = need("water-leak");
const copilot = need("knowledge-copilot");
const mri = need("brain-mri");

export const TOUR_ZONES: TourZone[] = [
  {
    project: devpilot,
    name: devpilot.title,
    place: "The Code Foundry",
    steps: ["Public GitHub repository", "Job queue + worker", "pgvector index", "Ranked chunks with citations"],
    sceneNote: "The scene is an illustration of the flow, not captured output from DevPilot.",
    beats: [
      {
        kicker: "Ingest",
        title: "A repository enters the foundry",
        body: `DevPilot indexes public GitHub repositories. ${challenge(devpilot, "Cloning arbitrary repositories safely")}`,
      },
      {
        kicker: "Index",
        title: "A separate worker does the heavy lifting",
        body: `${layer(devpilot, "Worker + queue")} ${decision(devpilot, "Separate worker process")}`,
      },
      {
        kicker: "Search",
        title: "Ask a question. Get the exact lines.",
        body: `Results come back as ranked source chunks with citations to the exact files and line ranges. ${layer(devpilot, "Postgres + pgvector")}`,
      },
    ],
  },
  {
    project: water,
    name: water.title,
    place: "The Pressure Lab",
    steps: ["Simulated network with injected leaks", "Pressure residuals at each sensor", "Trained classifiers", "Leak detected and localized"],
    sceneNote: "The network and its readings are illustrative. They are not thesis data or model output.",
    beats: [
      {
        kicker: "Simulate",
        title: "Build a network, then break it on purpose",
        body: layer(water, "Hydraulic simulation"),
      },
      {
        kicker: "Sense",
        title: "Listen to the pressure",
        body: `${layer(water, "Pressure residuals")} ${decision(water, "Pressure residuals, not raw pressure")}`,
      },
      {
        kicker: "Detect",
        title: "Follow the evidence to the leak",
        body: `${layer(water, "Models")} ${layer(water, "Validation")}`,
      },
    ],
  },
  {
    project: copilot,
    name: copilot.title,
    place: "The Living Library",
    steps: ["Any PDF documents", "Chunks with page metadata", "Vector retrieval (top 4)", "Answer with citations"],
    sceneNote: "The documents and answer in the scene are illustrative, not real Copilot output.",
    beats: [
      {
        kicker: "Documents",
        title: "Any PDFs. Not one fixed corpus.",
        body: `It works with any set of PDFs, from handbooks and research papers to internal docs. ${layer(copilot, "Streamlit UI")}`,
      },
      {
        kicker: "Chunks",
        title: "Pages become searchable pieces",
        body: layer(copilot, "Ingestion"),
      },
      {
        kicker: "Retrieval",
        title: "The question finds its evidence",
        body: `${layer(copilot, "Retrieval")} ${decision(copilot, "LLM behind a provider interface")}`,
      },
      {
        kicker: "Answer",
        title: "An answer that shows its sources",
        body: `${layer(copilot, "Generation")} Each answer cites the source file, page and passage it came from, with a relevance score.`,
      },
    ],
  },
  {
    project: mri,
    name: mri.title,
    place: "The Imaging Bay",
    steps: ["Brain MRI scan", "Preprocessing", "Pretrained CNN", "Grad-CAM explanation"],
    sceneNote: "Synthetic illustration. Nothing here is a real MRI or real model output.",
    beats: [
      {
        kicker: "Scan",
        title: "It starts with the scan",
        body: `${layer(mri, "Preprocessing")} The project uses a public Kaggle brain-MRI dataset.`,
      },
      {
        kicker: "Model",
        title: "A pretrained network does the looking",
        body: `${layer(mri, "Model")} ${decision(mri, "Transfer learning")}`,
      },
      {
        kicker: "Explain",
        title: "Then it has to show its evidence",
        body: `${layer(mri, "Explanation")} ${decision(mri, "Explainability built in")}`,
      },
    ],
  },
];

export const zoneDomId = (zone: TourZone) => `zone-${zone.project.id}`;

// Every element marked data-stop in the page, in order. The camera path and
// the scroll engine both count in these units.
export type TourStop =
  | { kind: "gate" }
  | { kind: "title" | "debrief"; zone: number }
  | { kind: "beat"; zone: number; beat: number }
  | { kind: "finale" };

export const TOUR_STOPS: TourStop[] = [
  { kind: "gate" },
  ...TOUR_ZONES.flatMap((z, zone): TourStop[] => [
    { kind: "title", zone },
    ...z.beats.map((_, beat): TourStop => ({ kind: "beat", zone, beat })),
    { kind: "debrief", zone },
  ]),
  { kind: "finale" },
];

/** Stop index of each zone's title. */
export const ZONE_START = TOUR_ZONES.map((_, zone) =>
  TOUR_STOPS.findIndex((s) => s.kind === "title" && s.zone === zone),
);

export function stopZone(stop: TourStop | undefined) {
  return stop && "zone" in stop ? stop.zone : -1;
}
