# Portais

Cada portal é montado por `src/engine/portals/factory.ts` a partir de `PortalConfig`:

| Campo | O que faz |
|---|---|
| `variant` | Comportamento: `particles`, `poster`, `rift`, `lattice`, `editorial`, `organic`, `default` |
| `shape` | Contorno: `circle`, `arch`, `vesica`, `hex`, `rect`, `blob` |
| `color`, `color2` | Aro, brilho, luz nas estrelas; segunda cor das variantes que usam |
| `layers` | Fundos vistos através do portal (até 3), um de cada vez, com profundidade, redemoinho e desfoque. Com uma só imagem, cada vez mostra um trecho dela |
| `figures` | Opcional: recortes com transparência (até 4) que se revezam na frente do fundo |
| `cloud` | Opcional: nuvem de pontos (Float32 [formas, xyz de cada forma], raio 1) que vai de uma forma à outra |
| `intensity`, `scale` | Força da luz e tamanho |

## Como é desenhado

- Superfície: um plano com um único shader (`shaders.ts`). O contorno vem de uma função de distância por forma. As imagens ficam numa profundidade atrás da superfície (interior mapping), então a vista de dentro muda com a câmera.
- Em volta: pontos (órbita, confete, faíscas, bolhas) ou estrutura em linhas, conforme a variante.
- Luz: um halo aditivo e a luz que tinge as estrelas próximas. As estrelas atrás de um portal são empurradas para fora do disco (lente gravitacional) no shader das estrelas.

## Nível de detalhe

- Longe: invisível ou estático (o tempo do shader não avança).
- Perto (< 55 unidades) ou no segmento atual: animado.
- Texturas e nuvens carregam só quando o portal se aproxima.

## Nova variante

1. Acrescente o nome em `PortalVariant` (`core/types.ts`) e em `VARIANT_ID`.
2. Escreva o ramo dela no `surfaceFragment` e, se precisar, uma entrada em `VARIANTS` no `factory.ts` (pontos ou estrutura).
3. Adicione o nome à lista de `validate.ts`.
