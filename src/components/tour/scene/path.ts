import { CatmullRomCurve3, Vector3 } from "three";
import { TOUR_STOPS, TOUR_ZONES, ZONE_START, stopZone } from "@/data/tour";
import { accentColor, palette } from "@/lib/theme";

type V3 = [number, number, number];
interface Key {
  p: V3;
  l: V3;
}

const SPACING = 70;

/** World position of the gate, each zone, then the finale. */
export const CENTERS: V3[] = [
  [0, 0, 0],
  [-14, 0, -SPACING],
  [16, 0, -SPACING * 2],
  [-12, 0, -SPACING * 3],
  [12, 0, -SPACING * 4],
  [0, 0, -SPACING * 5],
];

// Camera per stop, relative to the zone centre: title, each beat, debrief.
const ZONE_KEYS: Key[][] = [
  [
    { p: [0, 5.5, 21], l: [0, 3, 0] },
    { p: [-7, 5, 10], l: [-5.5, 3.2, 0] },
    { p: [1.5, 5.5, 12], l: [0.8, 2.6, 0] },
    { p: [8.5, 6.5, 13.5], l: [6.5, 4.2, 0.5] },
    { p: [0, 11, 23], l: [0, 3, 0] },
  ],
  [
    { p: [0, 15, 21], l: [0, 0, 0] },
    { p: [-9, 8, 14], l: [-2.5, 0.5, -0.5] },
    { p: [7, 3.5, 12.5], l: [1, 1.6, 0] },
    { p: [8.5, 8, 11.5], l: [3.5, 0.6, 1.75] },
    { p: [0, 17, 23], l: [0, 0, 0] },
  ],
  [
    { p: [0, 6.5, 22], l: [0, 3, 0] },
    { p: [-9.5, 5, 10], l: [-5.5, 3, 0] },
    { p: [-1.2, 4.5, 11.5], l: [-1.2, 3.4, 0] },
    { p: [4, 6, 11.5], l: [4.2, 3.5, 0] },
    { p: [8.5, 5.5, 10.5], l: [8.2, 4.4, 2] },
    { p: [1, 9.5, 24], l: [1, 3, 0] },
  ],
  [
    { p: [0, 5.5, 21], l: [0, 3.5, 0] },
    { p: [-9, 4.5, 10.5], l: [-5, 3.5, 0] },
    { p: [2, 6.5, 12.5], l: [2, 3.5, 0] },
    { p: [7, 4.5, 9.5], l: [6.5, 3.5, 1] },
    { p: [0, 9.5, 22], l: [0, 3.5, 0] },
  ],
];

const add = (c: V3, v: V3): V3 => [c[0] + v[0], c[1] + v[1], c[2] + v[2]];

// Build one continuous path, with a fast "warp" key between each pair of zones.
const js: number[] = [];
const positions: Vector3[] = [];
const looks: Vector3[] = [];
const push = (j: number, p: V3, l: V3) => {
  js.push(j);
  positions.push(new Vector3(...p));
  looks.push(new Vector3(...l));
};

push(0, [0, 3, 24], [0, 3.2, 0]);
// Straight through the middle of the gate.
push(0.35, [0, 3.1, 3], add(CENTERS[1], [4, 3, 0]));

ZONE_KEYS.forEach((keys, zone) => {
  if (keys.length !== TOUR_ZONES[zone].beats.length + 2) {
    throw new Error(`Tour: zone ${zone} needs one camera key per stop`);
  }
  const c = CENTERS[zone + 1];
  const start = ZONE_START[zone];
  keys.forEach((k, i) => push(start + i, add(c, k.p), add(c, k.l)));

  const last = keys[keys.length - 1];
  const next = CENTERS[zone + 2];
  const nextP = zone + 1 < ZONE_KEYS.length ? ZONE_KEYS[zone + 1][0].p : ([0, 3, 18] as V3);
  const a = add(c, last.p);
  const b = add(next, nextP);
  push(start + keys.length - 0.5, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 1.5, (a[2] + b[2]) / 2], add(next, [0, 3, 0]));
});

push(TOUR_STOPS.length - 1, add(CENTERS[5], [0, 3.2, 18]), add(CENTERS[5], [0, 3.2, 0]));

const posCurve = new CatmullRomCurve3(positions, false, "centripetal");
const lookCurve = new CatmullRomCurve3(looks, false, "centripetal");

function toU(j: number) {
  const clamped = Math.min(js[js.length - 1], Math.max(0, j));
  let i = 0;
  while (i < js.length - 2 && js[i + 1] <= clamped) i++;
  const frac = (clamped - js[i]) / (js[i + 1] - js[i]);
  return (i + frac) / (js.length - 1);
}

export function samplePath(j: number, pos: Vector3, look: Vector3) {
  const u = toU(j);
  posCurve.getPoint(u, pos);
  lookCurve.getPoint(u, look);
}

// Which side of the screen the subject sits on: text left means subject right.
const SIDES = TOUR_STOPS.map((s) => {
  if (s.kind === "beat") return s.beat % 2 === 0 ? 1 : -1;
  if (s.kind === "debrief") return -1;
  return 0;
});

export function sideAt(j: number) {
  const a = Math.max(0, Math.min(SIDES.length - 1, Math.floor(j)));
  const b = Math.min(SIDES.length - 1, a + 1);
  const f = Math.max(0, Math.min(1, j - a));
  const eased = f * f * (3 - 2 * f);
  return SIDES[a] + (SIDES[b] - SIDES[a]) * eased;
}

/** 0 at a stop's zone, 1 in the middle of the hop between two different zones. */
export function hopAt(j: number) {
  const a = Math.max(0, Math.min(TOUR_STOPS.length - 1, Math.floor(j)));
  const b = Math.min(TOUR_STOPS.length - 1, a + 1);
  if (a === b || stopZone(TOUR_STOPS[a]) === stopZone(TOUR_STOPS[b])) return 0;
  return Math.sin(Math.PI * (j - a));
}

export function zoneColorAt(j: number) {
  const stop = TOUR_STOPS[Math.max(0, Math.min(TOUR_STOPS.length - 1, Math.round(j)))];
  const zone = stopZone(stop);
  return zone >= 0 ? accentColor[TOUR_ZONES[zone].project.accent] : palette.cyan;
}
