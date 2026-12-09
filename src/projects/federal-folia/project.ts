import type { ProjectDefinition } from "../../core/types";
import { fromContent } from "../base";

export const federalFoliaProject = {
  ...fromContent("federal-folia"),
  order: 2,
  featured: true,
  highlights: [
    "Vídeo no topo, line up dos blocos, galeria e aftermovies",
    "Preços, lotes e pacotes esgotados lidos da plataforma de ingressos",
    "Dados estruturados de evento para o Google",
    "Tela inicial que se ajusta a qualquer aparelho",
  ],
  assets: {
    cover: "/u/folia/hero-poster.jpg",
    gallery: [
      "/u/folia/festa-ouro-loco.webp",
      "/u/folia/festa-federal-fantasy.webp",
      "/u/folia/festa-baile-da-igrejinha.webp",
      "/u/folia/festa-submundo-do-federal.webp",
      "/u/folia/festa-neon-white-party.webp",
    ],
  },
  theme: { background: "#9030d8", foreground: "#f2e9be", accent: "#fabf0a", muted: "#ff30a8", colorScheme: "dark" },
  portal: {
    variant: "poster",
    shape: "circle",
    color: "#c13cff",
    color2: "#fabf0a",
    layers: ["/u/folia/festa-ouro-loco.webp", "/u/folia/festa-neon-white-party.webp", "/u/folia/festa-baile-da-igrejinha.webp"],
    intensity: 1.1,
  },
  universe: { component: "federal-folia" },
} satisfies ProjectDefinition;
