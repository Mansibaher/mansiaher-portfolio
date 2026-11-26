import type { Accent } from "@/lib/theme";

// Content model. Everything here is plain data so it can be rendered by the
// 3D world, the Quick View overlay and the static SEO pages alike.
//
// Honesty rules baked into the model:
//  - `planned` items are never shown as implemented.
//  - Empty arrays / undefined fields render as visible "To be added" notes.
//  - Demos are either `live` (real URL) or `guided` (clearly labeled sample
//    data walkthrough) or `placeholder`.

export type ProjectStatus = "in-development" | "research" | "prototype" | "complete" | "live";

export interface StackGroup {
  group: string;
  items: string[];
}

export interface ArchitectureLayer {
  name: string;
  detail: string;
}

export interface Decision {
  title: string;
  why: string;
}

export interface Challenge {
  challenge: string;
  solution: string;
}

export interface Result {
  label: string;
  value?: string;
  /** Where the number comes from, e.g. "thesis notebook, LeakDB scenario". */
  source?: string;
}

export type MilestoneState = "done" | "in-progress" | "planned";

export interface Milestone {
  label: string;
  state: MilestoneState;
  detail?: string;
}

export interface Link {
  label: string;
  url: string;
}

export type DemoInfo =
  | { kind: "live"; url: string }
  | { kind: "guided"; scenario: "devpilot" | "water-leak" | "copilot" | "mri"; dataNote: string }
  | { kind: "placeholder"; note: string };

/** A screen recording of the real project running. `caption` says how it was recorded. */
export interface ProjectVideo {
  src: string;
  poster: string;
  /** Accessible name, e.g. "DevPilot AI demo recording". */
  title: string;
  caption: string;
}

/** A screenshot taken from the project's own repository. */
export interface ScreenshotInfo {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption: string;
}

export interface Project {
  id: string;
  title: string;
  shortTitle?: string;
  category: string;
  tagline: string;
  status: ProjectStatus;
  statusNote?: string;
  role?: string;
  overview: string;
  problem?: string;
  stack: StackGroup[];
  architecture: { summary?: string; layers: ArchitectureLayer[] };
  decisions: Decision[];
  challenges: Challenge[];
  results: Result[];
  /** Shown above results when results are pending or partial. */
  resultsNote?: string;
  roadmap: Milestone[];
  links: Link[];
  demo: DemoInfo;
  video?: ProjectVideo;
  /** A real screenshot, shown when there is no recording. */
  screenshot?: ScreenshotInfo;
  disclaimer?: string;
  accent: Accent;
  /** Content you still need to supply for this project. */
  missing: string[];
}

export interface ExperienceItem {
  role: string;
  org: string;
  period: string;
  location?: string;
  points: string[];
}

export interface EducationItem {
  degree: string;
  school: string;
  period: string;
  details?: string[];
}

export interface WorkbenchItem {
  title: string;
  summary: string;
  stack: string[];
  links: Link[];
  note?: string;
  image?: ScreenshotInfo;
}
