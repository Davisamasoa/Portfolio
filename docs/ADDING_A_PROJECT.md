# Adicionar um projeto

1. Crie `src/projects/<slug>/`.
2. Coloque as imagens em `public/projects/<slug>/` (ou reutilize as de `public/work/`).
3. Escreva o texto do projeto em `src/content.ts` (desafio, solução, resultado, links, tecnologias).
4. Crie `src/projects/<slug>/project.ts`:

```ts
import type { ProjectDefinition } from "../../core/types";
import { fromContent } from "../base";

export const meuProjeto = {
  ...fromContent("<slug>"),
  order: 7,
  highlights: ["Fatos tirados da descrição real"],
  assets: { cover: "/projects/<slug>/capa.jpg" },
  theme: { background: "#0b0b0b", foreground: "#f2f2f2", accent: "#ff5500", muted: "#888888", colorScheme: "dark" },
  portal: { variant: "default", shape: "circle", color: "#ff5500", layers: ["/projects/<slug>/capa.jpg"] },
} satisfies ProjectDefinition;
```

5. Importe e adicione a `all` em `src/projects/registry.ts`.

Pronto: portal, posição no espaço, percurso da câmera, índice, rota `/projects/<slug>`, metadados, sitemap e anterior/próximo saem sozinhos. Sem `universe`, o projeto usa o template (`templates/DefaultUniverse.tsx`) com as cores do tema.

## Universo próprio

1. Crie `src/projects/<slug>/Universe.tsx` com `export default function (props: UniverseProps)`.
2. Registre em `src/projects/universes.tsx`: `"<slug>": () => import("./<slug>/Universe")`.
3. No `project.ts`: `universe: { component: "<slug>" }`.

O universo recebe `project` e `scroller` (o contêiner de rolagem dele). Estilos ficam escopados numa classe própria. A pista de saída no fim é do motor.

`npm test` valida as regras do registro (slug, cores, variante, links).
