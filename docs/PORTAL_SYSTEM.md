# Portais

Cada portal é montado por `src/engine/portals/factory.ts` a partir de `PortalConfig`:

| Campo | O que faz |
|---|---|
| `variant` | Comportamento: `particles`, `poster`, `rift`, `lattice`, `editorial`, `organic`, `default` |
| `shape` | Contorno: `circle`, `arch`, `vesica`, `hex`, `rect`, `blob` |
| `color`, `color2` | Filamento, vórtice, luz espalhada; segunda cor das variantes que usam |
| `layers` | Fundos vistos através do portal (até 3), um de cada vez, com profundidade, redemoinho e desfoque. Com uma só imagem, cada vez mostra um trecho dela |
| `figures` | Opcional: recortes com transparência (até 4) que se revezam na frente do fundo |
| `cloud` | Opcional: nuvem de pontos (Float32 [formas, xyz de cada forma], raio 1) que vai de uma forma à outra |
| `intensity`, `scale` | Força da luz e tamanho |

## Como é desenhado

Um portal é uma fenda no espaço, não uma moldura.

- Abertura: um plano com um único shader (`shaders.ts`). O contorno vem de uma função de distância por forma; formas duras (arco, hexágono, retângulo) são arredondadas em direção a um rasgo, e o contorno é corroído por ruído em movimento (`edge`).
- Interior: as imagens ficam numa profundidade atrás da superfície (interior mapping), em duotom da cor do projeto com um traço das cores reais, e somem numa garganta escura perto da borda. Todos os projetos usam a forma `circle`, a mesma linguagem do Sabbatai.
- Borda: um filamento fino de luz curvada na cor do projeto, que pisca e se quebra em trechos. A força da cor vem de `intensity`; um projeto de cor quase branca (Sabbatai) fica branco.
- Em volta: um vórtice de matéria tênue (`twist`, `spin`) e partículas sugadas em espiral até a borda (`inflow`).
- Constelação (`space/constellation.ts`): cada tecnologia dos projetos vira uma estrela perto dos portais onde foi usada, ligada a eles por fios de luz; aparece perto da estação Sobre e acende com `frame.litTech`.
- Acesos por fora: `frame.lit` (índices) faz portais brilharem e os outros recuarem; o Sobre usa isso ao passar o mouse numa tecnologia.
- Lente: na composição final (`space/shaders.ts`), o céu e as estrelas atrás de cada portal são curvados como por uma massa (anel de Einstein), e a cor dele se espalha na poeira quando a câmera se aproxima. Não há halo circular.

O caráter de cada variante (instabilidade, vórtice, quantidade de partículas) é dado em `VARIANTS` no `factory.ts`.

## Nível de detalhe

- Longe: invisível ou estático (o tempo do shader não avança).
- Perto (< 55 unidades) ou no segmento atual: animado.
- Texturas e nuvens carregam só quando o portal se aproxima.

## Nova variante

1. Acrescente o nome em `PortalVariant` (`core/types.ts`) e em `VARIANT_ID`.
2. Escreva o ramo do interior dela no `surfaceFragment` e uma entrada em `VARIANTS` no `factory.ts` (borda, vórtice, partículas).
3. Adicione o nome à lista de `validate.ts`.
