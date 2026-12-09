/**
 * Bridge to `src/content.ts`, which already holds every project's text. A project module
 * takes its words from there and adds only what the space needs: theme, portal, assets.
 */
import { dictionaries } from "../content";
import type { ProjectDefinition } from "../core/types";

type Base = Pick<ProjectDefinition, "slug" | "id" | "name" | "category" | "role" | "status" | "content" | "stack" | "links" | "seo">;

export function fromContent(slug: string): Base {
  const p = dictionaries.pt.work.projects.find((x) => x.slug === slug);
  if (!p) throw new Error(`content.ts has no project "${slug}"`);
  return {
    id: slug,
    slug,
    name: p.name,
    category: p.category,
    role: p.role,
    status: p.status,
    content: { line: p.line, challenge: p.challenge, solution: p.solution, result: p.result },
    stack: p.stack,
    links: p.links,
    seo: { title: `${p.name}, por Davi Machado`, description: p.line, image: p.image },
  };
}
