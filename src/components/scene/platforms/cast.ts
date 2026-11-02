import type { Look } from "../primitives/Character";
import { palette } from "@/lib/theme";

// A small, reusable cast so the world feels populated by distinct people
// without bespoke models. Mix and match across platforms.
const [light, warm, tan, deep] = palette.skin;

export const cast = {
  maya: { shirt: "#38bdf8", hair: "#1c1917", hairStyle: "long", skin: tan } as Look,
  theo: { shirt: "#e2e8f0", hair: "#78350f", hairStyle: "short", skin: light, accessory: "headphones" } as Look,
  priya: { shirt: "#a78bfa", hair: "#0c0a09", hairStyle: "bun", skin: warm, accessory: "glasses" } as Look,
  sam: { shirt: "#94a3b8", hair: "#292524", hairStyle: "short", skin: deep } as Look,
  lena: { shirt: "#f59e0b", hair: "#a16207", hairStyle: "long", skin: light } as Look,
  omar: { shirt: "#334155", hair: "#0c0a09", hairStyle: "short", skin: tan, accessory: "glasses" } as Look,
  kai: { shirt: "#22d3ee", hair: "#1c1917", hairStyle: "none", skin: warm } as Look,
  // Lab researchers
  drAnya: { shirt: "#60a5fa", hair: "#1c1917", hairStyle: "bun", skin: warm, coat: true, accessory: "glasses" } as Look,
  drBen: { shirt: "#94a3b8", hair: "#57534e", hairStyle: "short", skin: light, coat: true } as Look,
  drIfe: { shirt: "#5eead4", hair: "#0c0a09", hairStyle: "short", skin: deep, coat: true } as Look,
  drMei: { shirt: "#c4b5fd", hair: "#1c1917", hairStyle: "long", skin: light, coat: true } as Look,
};
