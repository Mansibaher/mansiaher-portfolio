// Shared flight state. The scroll engine writes `target`, the 3D camera eases
// `j` toward it. Everything is measured in stops (see TOUR_STOPS), so scene
// animation stays in step with whichever text block is on screen.
export const flight = {
  target: 0,
  j: 0,
  velocity: 0,
  warp: 0,
  started: false,
};

export function resetFlight() {
  flight.j = 0;
  flight.target = 0;
  flight.velocity = 0;
  flight.warp = 0;
  flight.started = false;
}
