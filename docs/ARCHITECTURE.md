# Arquitetura: Multiple Dimensions

Um portfólio, múltiplas dimensões. O espaço conecta os projetos; cada portal leva a um universo com identidade própria.

Rotas: `/dimensoes` (o espaço) e `/projects/[slug]` (link direto para um universo). As duas renderizam o mesmo motor; a do projeto já começa dentro dele.

## Camadas

| Camada | Pasta | Responsabilidade |
|---|---|---|
| Application | `src/app/(pt)/dimensoes`, `src/app/(pt)/projects/[slug]`, `src/app/sitemap.ts`, `src/features/experience/Page.tsx` | Rotas, metadados, SEO, casca renderizada no servidor |
| Space Engine | `src/engine/layout.ts`, `src/engine/path.ts`, `src/engine/space/scene.ts`, `src/engine/portals/` | Estrelas, posição dos portais, câmera, luz, renderização, recursos WebGL |
| Experience Engine | `src/engine/machine.ts`, `src/engine/store.ts`, `src/features/experience/Experience.tsx`, `UniverseLayer.tsx` | Rolagem, estados, transições, entrada e saída, histórico, preload |
| Project Modules | `src/projects/<slug>/`, `src/projects/registry.ts`, `src/projects/universes.tsx`, `src/projects/templates/` | Conteúdo, tema, portal, universo de cada projeto |
| Shared UI | `src/features/experience/Hud.tsx`, `content.tsx` | Índice, navegação, contato, páginas sem WebGL |

O motor não importa nenhum projeto. Ele recebe `ProjectDefinition[]` (dados puros, `src/core/types.ts`) e conhece só variantes de portal genéricas.

## Fluxo de dados

1. `registry.ts` junta os módulos de projeto, valida (`validate.ts`) e ordena.
2. `layoutPortals()` calcula a posição de cada portal a partir da ordem e de um hash do id (determinístico).
3. `createJourney()` deriva o percurso da câmera dessas posições. Um segmento de rolagem por portal: aproximação até um ponto de vista, depois o mergulho pela superfície.
4. O comprimento da página é `nº de projetos × SEGMENT_VH`. Nada depende de quantos projetos existem hoje.

## Estado

- Máquina explícita em `machine.ts`: `initializing → space → approaching → entering → universe → exiting → space`. Toda mudança passa por `transition()`.
- `store.ts` guarda o estado da máquina (lido pelo React com `useSyncExternalStore`) e o objeto mutável `frame` (progresso da câmera, ponteiro, hover), lido a cada quadro sem rerender.

## Câmera

`poseAt(journey, t)` devolve posição e alvo para qualquer `t`. O render loop amortece a posição (lerp exponencial) e a orientação (slerp de quaternions), soma um deslocamento pequeno do cursor que some durante o mergulho, e abre o FOV no fim do mergulho.

## Transições

- Entrar: ao cruzar `enterProgress(i)` rolando para frente (ou ao fim de um voo pelo índice ou clique), a camada do universo abre como máscara circular a partir do contorno do portal na tela.
- Sair adiante: a pista no fim de cada universo fecha a máscara enquanto a câmera atravessa o portal e segue para o próximo.
- Voltar ao espaço (botão, Esc, voltar do navegador): a câmera recua até a frente do portal e a máscara se fecha seguindo o contorno dele.
- Voo longo: a rolagem é animada até o portal alvo; os portais do caminho são atravessados sem abrir. Mexer na roda cancela o voo.

## Renderização

Um único canvas WebGL. Os universos usam HTML e CSS (e, se quiserem, seu próprio canvas: o Sabbatai usa o espécime real). Enquanto um universo cobre a tela, o espaço para de renderizar.
