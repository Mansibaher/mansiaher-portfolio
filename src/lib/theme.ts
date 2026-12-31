import { Color } from "three";

// The color swatches set the main scene color. Reading it through getters keeps
// every `palette.cyan` in the scene on the chosen color; Experience remounts the
// platforms when it changes.
const LOOK_COLORS = {
  cyan: { main: "#5ee7ff", grid: "#22d3ee" },
  violet: { main: "#a78bfa", grid: "#8b5cf6" },
  amber: { main: "#fbbf24", grid: "#f59e0b" },
  mint: { main: "#4ade80", grid: "#22c55e" },
} as const;

export type SceneLook = keyof typeof LOOK_COLORS;

let look: SceneLook = "cyan";

export function setSceneLook(id: string | undefined): SceneLook {
  look = id && id in LOOK_COLORS ? (id as SceneLook) : "cyan";
  return look;
}

// Shared scene palette. Keep the lighting restrained: cyan + white,
// with violet/amber only as occasional accents.
export const palette = {
  background: "#05070a",
  get grid(): string {
    return LOOK_COLORS[look].grid;
  },
  get cyan(): string {
    return LOOK_COLORS[look].main;
  },
  water: "#38bdf8",
  white: "#e8f6ff",
  violet: "#a78bfa",
  amber: "#fbbf24",
  ice: "#bfe9ff",
  green: "#4ade80",
  red: "#f87171",
  platform: "#0d1218",
  platformTop: "#151d26",
  furniture: "#1b232d",
  furnitureLight: "#2a3542",
  metal: "#3b4756",
  labWhite: "#dfe8ee",
  skin: ["#f1d0b5", "#e0b393", "#c68e6a", "#8d5a3b"],
} as const;

export type Accent = "cyan" | "violet" | "amber" | "ice";

export const accentColor: Record<Accent, string> = {
  get cyan() {
    return palette.cyan;
  },
  violet: palette.violet,
  amber: palette.amber,
  ice: palette.ice,
};

/**
 * HDR color for emissive details. Values above 1 are what the bloom pass
 * picks up, so only things built with `glow()` actually glow.
 */
export function glow(hex: string, strength = 2.2) {
  return new Color(hex).multiplyScalar(strength);
}
