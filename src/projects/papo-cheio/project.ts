import type { ProjectDefinition } from "../../core/types";
import { fromContent } from "../base";

export const papoCheioProject = {
  ...fromContent("papo-cheio"),
  order: 6,
  highlights: [
    "Saldo que atualiza a cada gasto",
    "Categorias comparam o previsto com o real",
    "Cartões, parcelas e contas fixas entram na conta",
    "Funciona sem internet e sincroniza entre celulares",
    "O Joca, com 4 humores que reagem ao ritmo dos gastos",
  ],
  assets: { cover: "/work/papo-cheio.webp", gallery: ["/u/feliz.webp", "/u/tranquilo.webp", "/u/preocupado.webp", "/u/bravo.webp"] },
  theme: { background: "#f6efe6", foreground: "#1d1712", accent: "#ff8a1f", muted: "#8a7a6a", colorScheme: "light" },
  portal: { variant: "organic", shape: "circle", color: "#ff8a1f", color2: "#f6efe6", layers: ["/work/papo-cheio.webp"], figures: ["/u/feliz.webp", "/u/tranquilo.webp", "/u/preocupado.webp", "/u/bravo.webp"], intensity: 0.95 },
} satisfies ProjectDefinition;
