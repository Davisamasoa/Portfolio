import type { ProjectDefinition } from "../../core/types";
import { fromContent } from "../base";

export const nivelingProject = {
  ...fromContent("niveling"),
  order: 4,
  featured: true,
  highlights: [
    "Cada treino é um portal, cada exercício um monstro, cada série vira XP",
    "Ligas semanais e mensais com amigos, e duelos",
    "180 avatares",
    "Planos de treino gerados por IA",
    "Português, inglês e espanhol",
  ],
  assets: { cover: "/work/niveling.jpg", gallery: ["/u/niv/avatars/s1-f-long.webp"] },
  theme: { background: "#060c1a", foreground: "#dce8ff", accent: "#57d1ff", muted: "#7b8db3", colorScheme: "dark" },
  portal: { variant: "rift", shape: "circle", color: "#398aff", color2: "#57d1ff", layers: ["/work/niveling.jpg"], figures: ["/u/niv/avatars/s1-f-long.webp", "/u/niv/avatars/s4-m-beard.webp", "/u/niv/avatars/s3-f-braids.webp", "/u/niv/avatars/s5-m-curly.webp"], intensity: 0.6 },
} satisfies ProjectDefinition;
