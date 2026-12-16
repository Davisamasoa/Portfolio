import type { ProjectDefinition } from "../../core/types";
import { fromContent } from "../base";

export const passusProject = {
  ...fromContent("passus"),
  order: 5,
  highlights: ["Grade editorial de cases", "Imagens em destaque", "Tipografia refinada", "Navegação direta entre serviços e clientes"],
  assets: { cover: "/work/passus.webp" },
  theme: { background: "#f2efe8", foreground: "#141414", accent: "#b3261e", muted: "#57524b", colorScheme: "light" },
  portal: { variant: "editorial", shape: "circle", color: "#b3261e", color2: "#f2efe8", layers: ["/work/passus.webp"], intensity: 0.8 },
} satisfies ProjectDefinition;
