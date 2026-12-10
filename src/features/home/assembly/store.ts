/**
 * Shared state of the Digital Assembly, outside React (refs, not React state, for values that change
 * every frame). GSAP writes `intro` (the opening, replayed on a click) and `scatter` (the pinned
 * scroll); the pointer writes the drag; the scene's ticker reads them all and draws on demand.
 */
export class AssemblyStore {
  /** 0..1: the opening (0 = loose components, 1 = finished page); a click plays it again */
  intro = 0;
  /** 0..1: the hero scrolled past, the stage pinned: the page comes apart, and back on the way up */
  scatter = 0;
  /** pointer, -1..1 across the window (a little camera parallax) */
  px = 0;
  py = 0;
  /** the drag: turn of the page (radians) following the pointer, its speed on release */
  yaw = 0;
  pitch = 0;
  velYaw = 0;
  velPitch = 0;
  dragging = false;
  releasedAt = 0;
  /** false with reduced motion: the finished page, standing still */
  motion = true;
  parallax = true;
  /** development only: a fixed progress, to render the still image */
  fixed: number | null = null;
  /** the scene asks for a frame when something changed outside its ticker */
  wake: () => void = () => undefined;
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Frame-rate independent approach toward a target. */
export const damp = (current: number, target: number, lambda: number, dt: number) =>
  current + (target - current) * (1 - Math.exp(-lambda * dt));
