/**
 * The camera's journey, derived from the portal layout. Pure: no three.js, so it is
 * testable and the same numbers drive the renderer, the scroll length and navigation.
 *
 * The journey is measured in "segments", one per portal. Inside segment i, the first
 * APPROACH share glides to a viewpoint in front of portal i; the rest flies past it, on
 * the side facing the axis, so scrolling only travels. Entering is a separate dive
 * (`diveTarget`), started by a click, never by the scroll.
 */
import type { PortalPlacement } from "../core/types";

export type Vec3 = [number, number, number];

export const APPROACH = 0.62;
/** Radius of a portal of scale 1, in world units (shared with the renderer). */
export const PORTAL_RADIUS = 2.3;

export interface CameraPose {
  position: Vec3;
  target: Vec3;
}

export interface Journey {
  start: Vec3;
  portals: PortalPlacement[];
  /** Total length in segments (one per portal). */
  length: number;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

export function createJourney(portals: PortalPlacement[], start: Vec3 = [0, 0.15, 10]): Journey {
  return { start, portals, length: portals.length };
}

/** Point in front of portal i where the approach ends and the dive begins. */
export function viewpoint(p: PortalPlacement): Vec3 {
  const [x, y, z] = p.position;
  return [x * 0.42, y * 0.42, z + 6.2 * p.scale];
}

/** Point beside portal i, at its depth, that the camera flies through to pass it. */
export function passPoint(p: PortalPlacement): Vec3 {
  const [x, y, z] = p.position;
  const len = Math.hypot(x, y);
  const [sx, sy] = len > 0.5 ? [-x / len, -y / len] : [1, 0];
  const off = PORTAL_RADIUS * p.scale * 2.2;
  return [x + sx * off, y + sy * off, z];
}

/** Where the camera is once it has passed portal i. */
export function exitPoint(p: PortalPlacement): Vec3 {
  const [x, y, z] = passPoint(p);
  return [x, y, z - 4];
}

/** Where a dive into portal i ends: just in front of its surface, centred. */
export function diveTarget(p: PortalPlacement): Vec3 {
  return [p.position[0], p.position[1], p.position[2] + 0.3];
}

/** Where segment i starts. */
function origin(j: Journey, i: number): Vec3 {
  return i === 0 ? j.start : exitPoint(j.portals[i - 1]);
}

function forward(from: Vec3): Vec3 {
  return [from[0] * 0.6, from[1] * 0.6, from[2] - 10];
}

/** Cubic Hermite between a and b with tangents ta, tb. */
function hermite(a: Vec3, b: Vec3, ta: Vec3, tb: Vec3, t: number): Vec3 {
  const t2 = t * t;
  const t3 = t2 * t;
  const h00 = 2 * t3 - 3 * t2 + 1;
  const h10 = t3 - 2 * t2 + t;
  const h01 = -2 * t3 + 3 * t2;
  const h11 = t3 - t2;
  return [0, 1, 2].map((k) => h00 * a[k] + h10 * ta[k] + h01 * b[k] + h11 * tb[k]) as Vec3;
}

/** Camera pose at journey progress t, in segments (0..length). */
export function poseAt(j: Journey, t: number): CameraPose {
  if (j.length === 0) return { position: j.start, target: forward(j.start) };
  const tc = Math.min(Math.max(t, 0), j.length);
  const i = Math.min(Math.floor(tc), j.length - 1);
  const u = tc - i;
  const p = j.portals[i];
  const a = origin(j, i);
  const v = viewpoint(p);
  const e = exitPoint(p);

  if (u < APPROACH) {
    const k = smooth(u / APPROACH);
    const dist = Math.abs(v[2] - a[2]);
    const ta: Vec3 = [0, 0, -dist * 0.9];
    const tb: Vec3 = [(e[0] - v[0]) * 0.5, (e[1] - v[1]) * 0.5, -dist * 0.5];
    const position = hermite(a, v, ta, tb, k);
    const target = lerp3(forward(a), p.position, smooth(clamp01(u / (APPROACH * 0.7))));
    return { position, target };
  }
  // Flying past: the portal slides by on one side while the view turns to what is next
  const k = (u - APPROACH) / (1 - APPROACH);
  const dist = Math.abs(e[2] - v[2]);
  const position = hermite(v, e, [(e[0] - v[0]) * 0.5, (e[1] - v[1]) * 0.5, -dist * 0.5], [0, 0, -dist * 0.9], smooth(k));
  return { position, target: lerp3(p.position, forward(e), smooth(clamp01(k * 1.2))) };
}

/** Journey progress at which portal i is in full view, waiting to be entered. */
export function viewProgress(i: number) {
  return i + APPROACH;
}

/**
 * Past the last portal the journey turns in place instead of moving on: one segment
 * looking up (about), one turned around (contact), with the portals passed behind it.
 */
export const TAIL = 2;

export type Turn = { pitch: number; yaw: number; lift: number; back: number; side: number };

/** Extra camera turn at progress t: pitch and yaw in radians; lift, back and side (world x, so the portals sit right of the text) in world units. */
export function turnAt(j: Journey, t: number): Turn {
  const s = t - j.length;
  if (s <= 0) return { pitch: 0, yaw: 0, lift: 0, back: 0, side: 0 };
  const up = smooth(clamp01(s / 0.75));
  const round = smooth(clamp01((s - 1) / 0.75));
  return { pitch: Math.PI * 0.46 * up * (1 - round), yaw: Math.PI * round, lift: 3 * up * (1 - round), back: 16 * round, side: 7 * round };
}

export type Section = "inicio" | "projetos" | "sobre" | "contato";
export const SECTIONS: Section[] = ["inicio", "projetos", "sobre", "contato"];

/** Section the camera is in at progress t. */
export function sectionAt(j: Journey, t: number): Section {
  if (t < 0.3) return "inicio";
  if (t < j.length + 0.5) return "projetos";
  if (t < j.length + 1.5) return "sobre";
  return "contato";
}

/** Progress at which a section is in full view. */
export function sectionProgress(j: Journey, id: Section): number {
  if (id === "inicio") return 0;
  if (id === "projetos") return j.length ? viewProgress(0) : 0;
  if (id === "sobre") return j.length + 0.9;
  return j.length + TAIL;
}

/** Index of the portal whose segment contains t. */
export function segmentAt(j: Journey, t: number) {
  return Math.min(Math.max(Math.floor(t), 0), Math.max(j.length - 1, 0));
}
