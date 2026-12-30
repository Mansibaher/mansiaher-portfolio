import type { Accent } from "@/lib/theme";

// Plain data shared by the homepage, the project pages and the 3D workspace.

export type ProjectStatus = "in-development" | "research" | "prototype" | "complete";

export interface Item {
  term: string;
  detail: string;
}

/** One piece of a case-study section. `steps` is for things that happen in order. */
export type Block =
  | { kind: "text"; text: string }
  | { kind: "list"; items: Item[] }
  | { kind: "steps"; items: Item[] }
  | { kind: "table"; caption: string; head: string[]; rows: string[][] };

export interface Section {
  title: string;
  blocks: Block[];
}

export interface Link {
  label: string;
  url: string;
}

export type DemoInfo =
  | { kind: "guided"; scenario: "devpilot" | "water-leak" | "copilot" | "mri"; dataNote: string }
  /** The project's own recording or screenshot. */
  | { kind: "capture" };

/** A screen recording of the project running. `caption` says how it was recorded. */
export interface ProjectVideo {
  src: string;
  poster: string;
  title: string;
  caption: string;
}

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
  status: ProjectStatus;
  /** One sentence: what it does. */
  summary: string;
  sections: Section[];
  stack: string[];
  /** What it doesn't do yet, or what hasn't been measured. */
  limits: string[];
  links: Link[];
  demo: DemoInfo;
  video?: ProjectVideo;
  /** Used when there is no recording. */
  screenshot?: ScreenshotInfo;
  accent: Accent;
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
