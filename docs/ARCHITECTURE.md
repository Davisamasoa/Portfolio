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

- Seções (navbar flutuante, `SpaceNav`): Início, Projetos, Sobre mim e Contato. Início e Projetos ficam na trilha dos portais. Sobre e Contato são estações fora dela (`stations`): o Sobre fica bem acima, junto a um astro de partículas; o Contato fica abaixo e além do último portal, olhando de volta para todos. Rolando, a câmera segue até elas em arco (`viewAt`). Pela navbar, quando uma das pontas é uma estação, a câmera voa direto em arco (`travelTo`) e o painel só aparece na chegada.
- Rolar só navega: a câmera para diante de cada portal e passa ao lado dele, nunca por dentro.
- Clicar num portal, rótulo ou item do índice leva até a frente dele, sem entrar. Clicar no portal que já está em foco (o rótulo mostra "Entrar") faz o mergulho (`frame.dive`) e abre o universo como máscara a partir do contorno do portal.
- Fim do universo: rolando até o fim, o conteúdo sobe e revela o espaço por trás, com a câmera recuando para a frente do portal.
- Voltar ao espaço (botão, Esc, voltar do navegador): a câmera recua até a frente do portal e a máscara se fecha seguindo o contorno dele.
- Voo longo: a rolagem é animada até a frente do portal alvo, passando pelos outros. Mexer na roda cancela o voo.

## Renderização

Um único canvas WebGL, em três passes: o fundo (céu e estrelas) numa textura; a composição, que curva esse fundo em volta dos portais e espalha a luz deles; e o primeiro plano (portais, poeira, marcos). O céu distante (faixa da galáxia, poeira escura, duas camadas de estrelas) é desenhado uma vez num cube map ao carregar. Estrelas com paralaxe e poeira que acompanha a câmera dão a sensação de movimento; com velocidade, a poeira vira rastro, o FOV abre um pouco e a câmera inclina de leve nas curvas. Os universos usam HTML e CSS (e, se quiserem, seu próprio canvas: o Sabbatai usa o espécime real). Enquanto um universo cobre a tela, o espaço para de renderizar.
