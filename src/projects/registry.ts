/**
 * The single source of truth for projects. To add one: create its folder with a
 * project.ts and import it here (see docs/ADDING_A_PROJECT.md). Everything else (portals,
 * their places in space, the camera path, the index, routes, metadata, prev/next) is
 * derived from this list.
 */
import type { ProjectDefinition } from "../core/types";
import { federalFoliaProject } from "./federal-folia/project";
import { gebProject } from "./geb/project";
import { nivelingProject } from "./niveling/project";
import { papoCheioProject } from "./papo-cheio/project";
import { passusProject } from "./passus/project";
import { sabbataiProject } from "./sabbatai/project";
import { neighbours, sortProjects, validateProjects } from "./validate";

const all: ProjectDefinition[] = [
  sabbataiProject,
  federalFoliaProject,
  gebProject,
  nivelingProject,
  passusProject,
  papoCheioProject,
];

const errors = validateProjects(all);
if (errors.length) throw new Error("Invalid project registry:\n" + errors.join("\n"));

export const projects = sortProjects(all);

export const getProject = (slug: string) => projects.find((p) => p.slug === slug) ?? null;

export const getNeighbours = (slug: string) => neighbours(projects, slug);
