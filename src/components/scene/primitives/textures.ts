import { palette } from "@/lib/theme";
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";
import { seeded } from "@/lib/motion";

type Ctx = CanvasRenderingContext2D;

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

function toTexture(c: HTMLCanvasElement, scroll = false) {
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  if (scroll) {
    tex.wrapT = RepeatWrapping;
    tex.repeat.set(1, 0.5);
  }
  return tex;
}

// ---------------------------------------------------------------------------
// Small monitors
// ---------------------------------------------------------------------------

export type MonitorKind = "code" | "chart" | "chat" | "scan" | "topology" | "docs";

export function makeMonitorTexture(kind: MonitorKind, seed: number, accent: string) {
  const scroll = kind === "code" || kind === "chart" || kind === "chat";
  const [c, ctx] = canvas(256, scroll ? 320 : 160);
  const rand = seeded(seed);
  ctx.fillStyle = "#04121a";
  ctx.fillRect(0, 0, c.width, c.height);

  switch (kind) {
    case "code":
      codeLines(ctx, rand, 10, 8, c.width - 12, c.height, 12, accent);
      break;
    case "chart":
      for (let i = 0; i < 4; i++) {
        const y0 = 20 + i * 78;
        ctx.strokeStyle = i % 2 ? accent : palette.cyan;
        ctx.lineWidth = 3;
        sparkline(ctx, rand, 12, y0, 232, 46);
      }
      break;
    case "chat":
      for (let y = 10; y < c.height - 30; ) {
        const mine = rand() > 0.5;
        const w = 80 + rand() * 110;
        const h = 18 + Math.floor(rand() * 3) * 12;
        ctx.fillStyle = mine ? `${palette.cyan}40` : "rgba(255,255,255,0.08)";
        roundRect(ctx, mine ? 244 - w : 12, y, w, h, 6);
        ctx.fill();
        y += h + 10;
      }
      break;
    case "scan":
      ctx.fillStyle = "#020406";
      ctx.fillRect(0, 0, 256, 160);
      brainSlice(ctx, 128, 80, 62, seed, seed % 2 === 0);
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.7;
      ctx.fillRect(10, 10, 40, 4);
      ctx.globalAlpha = 1;
      break;
    case "topology":
      network(ctx, rand, 256, 160, accent);
      break;
    case "docs":
      for (let i = 0; i < 3; i++) {
        const x = 16 + i * 80;
        ctx.fillStyle = "#e8f6ff";
        ctx.globalAlpha = 0.85;
        ctx.fillRect(x, 24, 64, 84);
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#94a3b8";
        for (let l = 0; l < 7; l++) ctx.fillRect(x + 8, 36 + l * 10, 30 + rand() * 18, 3);
      }
      ctx.fillStyle = accent;
      ctx.fillRect(16, 124, 224, 6);
      ctx.fillStyle = "#1e3a4a";
      ctx.fillRect(16 + 224 * 0.62, 124, 224 * 0.38, 6);
      break;
  }
  return toTexture(c, scroll);
}

// ---------------------------------------------------------------------------
// Showcase previews (one per project)
// ---------------------------------------------------------------------------

export type PreviewKind = "devpilot" | "water-leak" | "copilot" | "mri";

const W = 1024;
const H = 576;

export function makePreviewTexture(kind: PreviewKind, title: string, accent: string, label: string) {
  const [c, ctx] = canvas(W, H);
  const rand = seeded(kind.length * 7);
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#06141c");
  bg.addColorStop(1, "#0a0f1c");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  chrome(ctx, title);

  switch (kind) {
    case "devpilot": {
      // Query box + ranked results with file:line citations.
      panel(ctx, 32, 80, 960, 54);
      ctx.fillStyle = "#94a3b8";
      ctx.font = "22px ui-monospace, monospace";
      ctx.fillText("POST /repositories/{id}/search", 52, 115);
      ctx.fillStyle = accent;
      ctx.fillText('"where are JWT tokens validated"', 470, 115);
      for (let i = 0; i < 3; i++) {
        const y = 156 + i * 112;
        panel(ctx, 32, y, 960, 96);
        ctx.fillStyle = palette.cyan;
        ctx.font = "600 20px ui-monospace, monospace";
        ctx.fillText(["core/security.py  L12–51", "api/deps.py  L20–59", "services/auth.py  L88–127"][i], 52, y + 32);
        ctx.fillStyle = "#64748b";
        ctx.fillText(`score ${(0.82 - i * 0.07).toFixed(2)}`, 860, y + 32);
        codeLines(ctx, rand, 52, y + 50, 900, y + 90, 14, accent, 6);
      }
      break;
    }
    case "water-leak": {
      panel(ctx, 32, 80, 600, 420);
      network(ctx, rand, 600, 420, accent, 32, 80, true);
      for (let i = 0; i < 4; i++) {
        const y = 80 + i * 106;
        panel(ctx, 656, y, 336, 92);
        ctx.fillStyle = "#94a3b8";
        ctx.font = "16px ui-monospace, monospace";
        ctx.fillText(`SENSOR S${i + 1} · pressure`, 672, y + 24);
        ctx.strokeStyle = i === 2 ? "#fbbf24" : palette.cyan;
        ctx.lineWidth = 3;
        sparkline(ctx, rand, 672, y + 36, 304, 44, i === 2);
      }
      break;
    }
    case "copilot": {
      // Sources column + chat with citations.
      panel(ctx, 32, 80, 260, 420);
      ctx.fillStyle = "#64748b";
      ctx.font = "15px ui-monospace, monospace";
      ctx.fillText("SOURCES", 52, 108);
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i === 1 ? accent : "#1e3a4a";
        ctx.fillRect(52, 128 + i * 52, 18, 24);
        ctx.fillStyle = "#334155";
        ctx.fillRect(82, 134 + i * 52, 120 + rand() * 60, 10);
      }
      panel(ctx, 316, 80, 676, 420);
      const bubbles = [
        { x: 600, w: 370, h: 52, me: true },
        { x: 336, w: 560, h: 150, me: false },
        { x: 640, w: 330, h: 52, me: true },
      ];
      let y = 104;
      for (const b of bubbles) {
        ctx.fillStyle = b.me ? `${palette.cyan}2e` : "rgba(255,255,255,0.06)";
        roundRect(ctx, b.x, y, b.w, b.h, 12);
        ctx.fill();
        if (!b.me) {
          for (let l = 0; l < 4; l++) {
            ctx.fillStyle = "#475569";
            ctx.fillRect(b.x + 20, y + 22 + l * 22, b.w - 80 - rand() * 120, 9);
          }
          ["[1]", "[2]"].forEach((t, i) => {
            ctx.fillStyle = accent;
            ctx.font = "600 16px ui-monospace, monospace";
            ctx.fillText(t, b.x + 20 + i * 44, y + b.h - 14);
          });
        }
        y += b.h + 22;
      }
      break;
    }
    case "mri": {
      panel(ctx, 32, 80, 430, 420);
      ctx.fillStyle = "#020406";
      ctx.fillRect(48, 96, 398, 388);
      brainSlice(ctx, 247, 290, 165, 3, true);
      panel(ctx, 486, 80, 506, 420);
      ctx.fillStyle = "#64748b";
      ctx.font = "15px ui-monospace, monospace";
      ctx.fillText("CLASS SCORES  ·  ILLUSTRATIVE", 506, 110);
      ["class A", "class B", "class C", "class D"].forEach((name, i) => {
        const y = 140 + i * 70;
        ctx.fillStyle = "#94a3b8";
        ctx.font = "18px ui-sans-serif, system-ui";
        ctx.fillText(name, 506, y + 18);
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(626, y + 4, 340, 18);
        ctx.fillStyle = i === 1 ? accent : "#334155";
        ctx.fillRect(626, y + 4, 340 * [0.12, 0.7, 0.1, 0.08][i], 18);
      });
      ctx.fillStyle = "#64748b";
      ctx.fillText("GRAD-CAM OVERLAY", 506, 440);
      ctx.fillStyle = "#f87171";
      ctx.fillRect(700, 430, 60, 12);
      break;
    }
  }

  banner(ctx, label);
  return toTexture(c);
}

// ---------------------------------------------------------------------------
// Drawing helpers
// ---------------------------------------------------------------------------

function chrome(ctx: Ctx, title: string) {
  ctx.fillStyle = "#0f1f2a";
  ctx.fillRect(0, 0, W, 56);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.arc(30 + i * 26, 28, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#e8f6ff";
  ctx.font = "600 26px ui-sans-serif, system-ui, sans-serif";
  ctx.fillText(title, 120, 37);
}

function banner(ctx: Ctx, text: string) {
  ctx.fillStyle = "rgba(251,191,36,0.14)";
  ctx.fillRect(32, H - 54, W - 64, 36);
  ctx.strokeStyle = "rgba(251,191,36,0.7)";
  ctx.lineWidth = 2;
  ctx.strokeRect(32, H - 54, W - 64, 36);
  ctx.fillStyle = "#fbbf24";
  ctx.font = "600 18px ui-monospace, monospace";
  ctx.fillText(text.toUpperCase(), 52, H - 30);
}

function panel(ctx: Ctx, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = "#0b1a24";
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
}

function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function codeLines(
  ctx: Ctx,
  rand: () => number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  lineH: number,
  accent: string,
  thickness = 5,
) {
  const colors = [palette.cyan, "#e8f6ff", "#7dd3fc", accent, "#64748b"];
  for (let y = y0; y < y1 - 4; y += lineH) {
    let x = x0 + Math.floor(rand() * 4) * 12;
    const tokens = 1 + Math.floor(rand() * 4);
    for (let t = 0; t < tokens && x < x1 - 20; t++) {
      const len = 14 + rand() * 60;
      ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
      ctx.globalAlpha = 0.55 + rand() * 0.45;
      ctx.fillRect(x, y, Math.min(len, x1 - x), thickness);
      x += len + 8;
    }
  }
  ctx.globalAlpha = 1;
}

function sparkline(ctx: Ctx, rand: () => number, x: number, y: number, w: number, h: number, dip = false) {
  ctx.beginPath();
  let v = 0.5;
  for (let i = 0; i <= 40; i++) {
    v += (rand() - 0.5) * 0.18;
    v = Math.min(0.9, Math.max(0.1, v));
    let vv = v;
    if (dip && i > 26) vv = Math.min(0.95, v + (i - 26) * 0.035);
    const px = x + (i / 40) * w;
    const py = y + vv * h;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
}

function network(
  ctx: Ctx,
  rand: () => number,
  w: number,
  h: number,
  accent: string,
  ox = 0,
  oy = 0,
  big = false,
) {
  const cols = big ? 5 : 4;
  const rows = big ? 4 : 3;
  const pts: [number, number][] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      pts.push([
        ox + ((c + 0.5) / cols) * w + (rand() - 0.5) * (w / cols) * 0.3,
        oy + ((r + 0.5) / rows) * h + (rand() - 0.5) * (h / rows) * 0.3,
      ]);
  ctx.lineWidth = big ? 5 : 3;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      ctx.strokeStyle = "rgba(56,189,248,0.55)";
      if (c < cols - 1) line(ctx, pts[i], pts[i + 1]);
      if (r < rows - 1 && (c + r) % 2 === 0) line(ctx, pts[i], pts[i + cols]);
    }
  const leak = Math.floor(pts.length * 0.6);
  pts.forEach(([x, y], i) => {
    ctx.fillStyle = i === leak ? "#fbbf24" : i % 3 === 0 ? accent : "#e8f6ff";
    ctx.beginPath();
    ctx.arc(x, y, big ? (i === leak ? 12 : 8) : 4, 0, Math.PI * 2);
    ctx.fill();
  });
}

function line(ctx: Ctx, a: [number, number], b: [number, number]) {
  ctx.beginPath();
  ctx.moveTo(a[0], a[1]);
  ctx.lineTo(b[0], b[1]);
  ctx.stroke();
}

/** Stylised axial brain slice (synthetic, not a real scan). */
export function brainSlice(ctx: Ctx, cx: number, cy: number, r: number, seed: number, heat: boolean) {
  const rand = seeded(seed + 101);
  // Skull
  ctx.strokeStyle = "rgba(226,232,240,0.85)";
  ctx.lineWidth = r * 0.06;
  ctx.beginPath();
  ctx.ellipse(cx, cy, r * 0.82, r, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Brain mass
  const g = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r * 0.9);
  g.addColorStop(0, "#9aa5b1");
  g.addColorStop(1, "#4b5563");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(cx, cy, r * 0.74, r * 0.91, 0, 0, Math.PI * 2);
  ctx.fill();
  // Gyri
  ctx.strokeStyle = "rgba(30,41,59,0.55)";
  ctx.lineWidth = Math.max(1, r * 0.025);
  for (let i = 0; i < 26; i++) {
    const a = rand() * Math.PI * 2;
    const d = 0.35 + rand() * 0.5;
    const x = cx + Math.cos(a) * r * 0.7 * d;
    const y = cy + Math.sin(a) * r * 0.86 * d;
    ctx.beginPath();
    ctx.arc(x, y, r * (0.06 + rand() * 0.08), a, a + Math.PI * (0.8 + rand()));
    ctx.stroke();
  }
  // Midline + ventricles
  ctx.beginPath();
  ctx.moveTo(cx, cy - r * 0.88);
  ctx.lineTo(cx, cy + r * 0.88);
  ctx.stroke();
  ctx.fillStyle = "#1f2937";
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + s * r * 0.1, cy - r * 0.05, r * 0.07, r * 0.22, s * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }
  if (heat) {
    const hx = cx + r * 0.32;
    const hy = cy - r * 0.28;
    const hg = ctx.createRadialGradient(hx, hy, 0, hx, hy, r * 0.42);
    hg.addColorStop(0, "rgba(255,80,60,0.85)");
    hg.addColorStop(0.45, "rgba(255,200,60,0.5)");
    hg.addColorStop(1, "rgba(56,189,248,0)");
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(hx, hy, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Paper-like document face used for floating documents. */
export function makeDocTexture(seed: number) {
  const [c, ctx] = canvas(96, 128);
  const rand = seeded(seed);
  ctx.fillStyle = "#e8f1f7";
  ctx.fillRect(0, 0, 96, 128);
  ctx.fillStyle = "#64748b";
  ctx.fillRect(10, 12, 50, 7);
  ctx.fillStyle = "#94a3b8";
  for (let y = 30; y < 118; y += 9) ctx.fillRect(10, y, 50 + rand() * 26, 3);
  return toTexture(c);
}
