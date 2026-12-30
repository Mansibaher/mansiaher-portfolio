// Where platforms sit on the grid. Landscape screens get a ring; portrait
// screens get two columns. On screen, +x runs down-right and +z down-left.

export type LayoutMode = "ring" | "columns";

// Clockwise from top left, in the order of `projects`.
const RING: [number, number][] = [
  [-11, -1.7],
  [-1.7, -9.3],
  [9.4, -7.6],
  [11, 1.7],
  [1.7, 9.3],
  [-9.4, 7.6],
];

// Left, right, then the next row down.
const COLUMNS: [number, number][] = [
  [-13.8, -5.8],
  [-5.8, -13.8],
  [-4, 4],
  [4, -4],
  [5.8, 13.8],
  [13.8, 5.8],
];

export function platformPosition(index: number, mode: LayoutMode): [number, number] {
  return (mode === "ring" ? RING : COLUMNS)[index];
}

export function layoutFor(width: number, height: number): LayoutMode {
  return width / height < 0.9 ? "columns" : "ring";
}

/** Overview zoom that fits every platform with breathing room. */
export function overviewZoom(width: number, height: number, mode: LayoutMode) {
  return mode === "ring" ? Math.min(width / 33.5, height / 20) : Math.min(width / 22, height / 30);
}
