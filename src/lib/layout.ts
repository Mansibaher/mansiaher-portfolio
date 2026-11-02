// Where platforms sit on the grid. Landscape screens get a balanced diamond;
// portrait screens get a column along the isometric "down" diagonal, which
// reads as a vertical stack on screen.

export type LayoutMode = "diamond" | "column";

const DIAMOND: [number, number][] = [
  [-5.5, -5.5], // top
  [5.5, -5.5], // right
  [-5.5, 5.5], // left
  [5.5, 5.5], // bottom
];

const COLUMN_STEP = 9.4;

export function platformPosition(index: number, count: number, mode: LayoutMode): [number, number] {
  if (mode === "diamond" && count <= DIAMOND.length) return DIAMOND[index];
  const k = (index - (count - 1) / 2) * COLUMN_STEP;
  return [k, k];
}

export function layoutFor(width: number, height: number): LayoutMode {
  return width / height < 0.9 ? "column" : "diamond";
}

/** Overview zoom that fits the whole composition with breathing room. */
export function overviewZoom(width: number, height: number, mode: LayoutMode) {
  return mode === "diamond"
    ? Math.min(width / 27, height / 17.5)
    : Math.min(width / 10.5, height / 31);
}
