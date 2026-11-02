// Registry of DOM label elements keyed by project id. The 3D scene writes
// screen positions to them every frame, so labels track their platforms
// without re-rendering React.
export const labelElements = new Map<string, HTMLElement>();
