/**
 * The widgets of the Digital Assembly and the page they build.
 *
 * The finished page is a wide browser window of 960 × 540 (mock pixels; 100 mock px = 1 scene unit),
 * centred on the origin. Each widget has its place in that page (`x, y, w, h`, top-left based, in
 * mock px) and where it floats in the exploded view (offsets in units, turns in radians).
 */
export type PartId = 'window' | 'nav' | 'hero' | 'board' | 'services' | 'quote' | 'video' | 'stat';

export interface PartSpec {
  id: PartId;
  x: number;
  y: number;
  w: number;
  h: number;
  /** slab thickness (units) and height above the page once docked (units) */
  depth: number;
  lift: number;
  /** exploded view: offset (units) and turn (radians) */
  dx: number;
  dy: number;
  dz: number;
  rx: number;
  ry: number;
  rz: number;
  /** on the opening timeline: when the widget sets off, how long it travels (s) */
  at: number;
  travel: number;
}

export const PAGE = { w: 960, h: 540 };
/** canvas pixels per mock pixel: the faces are drawn at twice the mock size */
export const DENSITY = 2;

export const PARTS: PartSpec[] = [
  { id: 'window', x: 0, y: 0, w: 960, h: 540, depth: 0.14, lift: 0, dx: 0, dy: -0.2, dz: -2.6, rx: 0, ry: 0, rz: 0, at: 0.2, travel: 1.3 },
  { id: 'nav', x: 20, y: 46, w: 920, h: 46, depth: 0.07, lift: 0.07, dx: 0, dy: 0.95, dz: 1.9, rx: -0.26, ry: 0, rz: 0.02, at: 0.45, travel: 1.05 },
  { id: 'hero', x: 20, y: 106, w: 540, h: 214, depth: 0.08, lift: 0.07, dx: -1.3, dy: 0.4, dz: 1.5, rx: 0, ry: 0.3, rz: -0.025, at: 0.6, travel: 1.1 },
  { id: 'board', x: 574, y: 106, w: 366, h: 214, depth: 0.08, lift: 0.07, dx: 1.35, dy: 0.45, dz: 2.0, rx: 0, ry: -0.32, rz: 0.03, at: 0.75, travel: 1.1 },
  { id: 'services', x: 20, y: 334, w: 920, h: 80, depth: 0.07, lift: 0.07, dx: -0.2, dy: -0.55, dz: 1.7, rx: 0.24, ry: 0, rz: -0.015, at: 0.9, travel: 1.1 },
  { id: 'quote', x: 20, y: 428, w: 454, h: 92, depth: 0.07, lift: 0.07, dx: -1.5, dy: -0.9, dz: 1.2, rx: 0, ry: 0.32, rz: 0.03, at: 1.05, travel: 1.1 },
  { id: 'video', x: 486, y: 428, w: 454, h: 92, depth: 0.07, lift: 0.07, dx: 1.45, dy: -0.95, dz: 1.8, rx: 0, ry: -0.3, rz: -0.03, at: 1.2, travel: 1.1 },
  { id: 'stat', x: 512, y: 248, w: 150, h: 92, depth: 0.08, lift: 0.46, dx: 2.0, dy: -0.15, dz: 2.4, rx: 0, ry: -0.42, rz: 0.06, at: 1.45, travel: 1.2 }
];

/** Centre of a widget in the finished page, in scene units (y up). */
export function restOf(p: PartSpec): [number, number, number] {
  const x = (p.x + p.w / 2) / 100 - PAGE.w / 200;
  const y = PAGE.h / 200 - (p.y + p.h / 2) / 100;
  const windowFront = 0.07;
  const z = p.id === 'window' ? 0 : windowFront + p.depth / 2 + p.lift;
  return [x, y, z];
}

/** Length of the opening timeline (s): the last widget docks, then the page settles. */
export const TIMELINE_LENGTH = Math.max(...PARTS.map((p) => p.at + p.travel)) + 0.45;
