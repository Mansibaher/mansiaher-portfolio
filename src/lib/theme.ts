import { Color } from "three";

// Shared scene palette. Keep the lighting restrained: cyan + white,
// with violet/amber only as occasional accents.
export const palette = {
  background: "#05070a",
  grid: "#22d3ee",
  cyan: "#5ee7ff",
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
  cyan: palette.cyan,
  violet: palette.violet,
  amber: palette.amber,
  ice: palette.ice,
};

/**
 * HDR colour for emissive details. Values above 1 are what the bloom pass
 * picks up, so only things built with `glow()` actually glow.
 */
export function glow(hex: string, strength = 2.2) {
  return new Color(hex).multiplyScalar(strength);
}
