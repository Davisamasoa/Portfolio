/** Checks a registry before anything renders it. Returns problems; empty means valid. */
import type { ProjectDefinition } from "../core/types";

const VARIANTS = ["particles", "poster", "rift", "lattice", "editorial", "organic", "default"];
const SHAPES = ["circle", "vesica", "hex", "rect", "blob", "arch"];
const HEX = /^#[0-9a-f]{6}$/i;
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function validateProjects(list: ProjectDefinition[]): string[] {
  const errors: string[] = [];
  const seen = new Set<string>();
  for (const p of list) {
    const at = `"${p.slug}"`;
    if (!SLUG.test(p.slug)) errors.push(`${at}: slug must be kebab-case`);
    if (seen.has(p.slug)) errors.push(`${at}: duplicate slug`);
    seen.add(p.slug);
    if (!p.name?.trim()) errors.push(`${at}: missing name`);
    if (!p.content?.line?.trim()) errors.push(`${at}: missing content.line`);
    if (!Number.isFinite(p.order)) errors.push(`${at}: order must be a number`);
    if (!VARIANTS.includes(p.portal?.variant)) errors.push(`${at}: unknown portal variant "${p.portal?.variant}"`);
    if (!SHAPES.includes(p.portal?.shape)) errors.push(`${at}: unknown portal shape "${p.portal?.shape}"`);
    if (!HEX.test(p.portal?.color ?? "")) errors.push(`${at}: portal.color must be #rrggbb`);
    if (!p.portal?.layers?.length) errors.push(`${at}: portal needs at least one layer image`);
    for (const k of ["background", "foreground", "accent", "muted"] as const)
      if (!HEX.test(p.theme?.[k] ?? "")) errors.push(`${at}: theme.${k} must be #rrggbb`);
    for (const l of p.links ?? []) if (!/^https?:\/\//.test(l.url)) errors.push(`${at}: link "${l.label}" must be absolute`);
  }
  return errors;
}

/** Stable order: by `order`, then by name. */
export function sortProjects<T extends Pick<ProjectDefinition, "order" | "name">>(list: T[]): T[] {
  return [...list].sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}

export function neighbours<T extends { slug: string }>(list: T[], slug: string) {
  const i = list.findIndex((p) => p.slug === slug);
  if (i < 0) return { prev: null, next: null };
  return { prev: list[i - 1] ?? null, next: list[i + 1] ?? null };
}
