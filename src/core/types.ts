/**
 * Contracts shared by every layer. Plain data only: a ProjectDefinition crosses the
 * server/client boundary as props, so nothing here may hold a function or a component.
 */

/** How a portal looks. The engine knows these variants; it never knows project names. */
export type PortalVariant = "particles" | "poster" | "rift" | "lattice" | "editorial" | "organic" | "default";

/** Outline of a portal's surface. */
export type PortalShape = "circle" | "vesica" | "hex" | "rect" | "blob" | "arch";

export interface PortalConfig {
  variant: PortalVariant;
  shape: PortalShape;
  /** Main colour of the rim, the glow and the light it throws on the stars. */
  color: string;
  /** Second colour, used by variants that have one (rays, energy core). */
  color2?: string;
  /** Images seen through the portal (up to 3), shown in turn. One image alone is reframed in turn. */
  layers: string[];
  /** Cut-outs with transparency standing inside the portal (up to 4), shown in turn. */
  figures?: string[];
  /** 0..1, how bright the portal's light is. */
  intensity?: number;
  /** Point cloud inside the portal: Float32 [shapeCount, ...xyz per shape], radius 1. Morphs shape to shape. */
  cloud?: string;
  /** Size multiplier; featured projects default to 1.2. */
  scale?: number;
}

export interface UniverseTheme {
  background: string;
  foreground: string;
  accent: string;
  muted: string;
  colorScheme: "dark" | "light";
}

export interface ProjectLink {
  label: string;
  url: string;
}

export interface ProjectContent {
  /** One line that sums the project up. */
  line: string;
  challenge: string;
  solution: string;
  result: string;
}

export interface ProjectDefinition {
  id: string;
  slug: string;
  name: string;
  category: string;
  role: string;
  status?: string;
  year?: number;
  order: number;
  featured?: boolean;

  content: ProjectContent;
  /** Facts taken from the project's own description, used by the template universe. */
  highlights?: string[];
  stack: string[];
  links: ProjectLink[];
  assets: { cover: string; gallery?: string[] };

  theme: UniverseTheme;
  portal: PortalConfig;
  /** Key of a custom universe in `projects/universes.tsx`; without one, the template is used. */
  universe?: { component: string };

  seo: { title: string; description: string; image: string };
}

/** Where a portal sits in space, computed from the registry, never typed by hand. */
export interface PortalPlacement {
  id: string;
  index: number;
  position: [number, number, number];
  scale: number;
}

/** What every universe component receives. Its look is entirely its own. */
export interface UniverseProps {
  project: ProjectDefinition;
  /** The universe's own scroll container (for scroll-linked motion inside it). */
  scroller: HTMLElement | null;
}
