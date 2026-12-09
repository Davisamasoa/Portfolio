/** Joins class names, skipping falsy ones (the Astro `class:list` helper). */
export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}
