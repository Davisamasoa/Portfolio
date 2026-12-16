import type { ProjectDefinition } from "../../core/types";
import { fromContent } from "../base";

export const gebProject = {
  ...fromContent("geb"),
  order: 3,
  featured: true,
  highlights: [
    "Cada bloco lançado no pátio aparece no estoque, na venda e no painel",
    "Lançamento pelo celular sem internet",
    "Venda em dólar e relatório em PDF para o WhatsApp",
    "Volume, preço e cliente cifrados no próprio aparelho",
  ],
  assets: { cover: "/work/geb.webp" },
  theme: { background: "#d6d0c4", foreground: "#1b1916", accent: "#d9531e", muted: "#5d574e", colorScheme: "light" },
  portal: { variant: "lattice", shape: "circle", color: "#d9531e", color2: "#d6d0c4", layers: ["/work/geb.webp"], intensity: 0.8 },
} satisfies ProjectDefinition;
