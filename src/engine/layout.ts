/**
 * Procedural placement of portals. Pure and deterministic: the same ids in the same
 * order always land in the same places, and any number of projects gets a layout.
 *
 * Portals sit along a gentle helix that runs away from the camera (-z). Each one's angle
 * around the axis comes from a hash of its id, nudged so neighbours never sit on the same
 * side twice in a row, which keeps the view balanced. Depth spacing is constant, so the
 * length of the journey is simply count × spacing.
 */
import type { PortalPlacement } from "../core/types";

export interface LayoutOptions {
  /** Distance between consecutive portals along the journey. */
  spacing: number;
  /** How far from the axis portals sit. */
  radius: number;
  /** Depth of the first portal. */
  start: number;
  /** Vertical squash of the helix (the screen is wider than tall). */
  squash: number;
  /** Smallest allowed distance between two portal centres. */
  minDistance: number;
}

export const defaultLayout: LayoutOptions = { spacing: 14, radius: 5.4, start: -5, squash: 0.62, minDistance: 6 };

/** FNV-1a: a stable number in [0, 1) from a string. */
export function hash01(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0) / 4294967296;
}

export function layoutPortals(
  items: { id: string; featured?: boolean; scale?: number }[],
  opts: LayoutOptions = defaultLayout,
): PortalPlacement[] {
  const out: PortalPlacement[] = [];
  let prevAngle = Math.PI * 0.85;
  items.forEach((item, index) => {
    const h = hash01(item.id);
    // Swing to the other side of the axis, with a per-id offset so it never looks regular
    let angle = prevAngle + Math.PI * (0.72 + 0.5 * h);
    angle %= Math.PI * 2;
    prevAngle = angle;
    const r = opts.radius * (0.75 + 0.45 * hash01(item.id + "r"));
    const pos: [number, number, number] = [
      Math.cos(angle) * r,
      Math.sin(angle) * r * opts.squash,
      opts.start - index * opts.spacing,
    ];
    // Keep clear of every earlier portal (only matters if spacing is set very small)
    for (const p of out) {
      const dx = pos[0] - p.position[0];
      const dy = pos[1] - p.position[1];
      const dz = pos[2] - p.position[2];
      const d = Math.hypot(dx, dy, dz);
      if (d < opts.minDistance) pos[2] -= opts.minDistance - d;
    }
    const scale = item.scale ?? (item.featured ? 1.2 : 1);
    out.push({ id: item.id, index, position: pos, scale });
  });
  return out;
}
