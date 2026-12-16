import type { ProjectDefinition } from "../../core/types";
import { fromContent } from "../base";

export const sabbataiProject = {
  ...fromContent("sabbatai"),
  order: 1,
  featured: true,
  highlights: [
    "Página única em capítulos",
    "Nuvem de partículas em WebGL que vira cada commodity conforme o scroll",
    "Tabela periódica dos setores",
    "Redesign em preto e branco",
  ],
  assets: { cover: "/work/sabbatai-hero.webp" },
  theme: { background: "#000000", foreground: "#f4f4f2", accent: "#ffffff", muted: "#b0b0ae", colorScheme: "dark" },
  portal: { variant: "particles", shape: "circle", color: "#e9e6df", layers: ["/projects/sabbatai/portal.webp"], cloud: "/projects/sabbatai/specimen.bin", intensity: 0.55 },
  universe: { component: "sabbatai" },
} satisfies ProjectDefinition;
