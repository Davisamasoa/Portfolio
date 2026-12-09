# Desempenho

## Estratégias

- Um canvas WebGL; three.js carregado sob demanda (fora do bundle inicial).
- Universos com code splitting (`projects/universes.tsx`), pré-carregados quando a câmera se aproxima do portal. Só o universo ativo fica montado.
- Estrelas num único `Points` com atributos; luz e lente calculadas no shader.
- Texturas carregadas por proximidade; portais distantes não animam.
- Render loop pausa com a aba oculta e enquanto um universo cobre a tela.
- DPR limitado por nível e reduzido em tempo real quando os quadros passam de 24 ms.
- Nenhum estado React por quadro: câmera e ponteiro vivem em `frame` (objeto mutável).
- Perda de contexto WebGL leva ao modo sem WebGL.

## Níveis (`engine/quality.ts`)

| Nível | Estrelas | DPR máx. |
|---|---|---|
| high | 16.000 (+600 por portal, até 2,2×) | 2 |
| medium | 9.000 | 1,5 |
| low | 4.000 | 1 |
| fallback | sem WebGL: índice e páginas HTML | n/a |

O nível vem da GPU (nome do renderizador), núcleos e memória, nunca da largura da tela. `?quality=low` (ou `medium`, `high`, `fallback`) força um nível para teste.

## Medições

Ambiente: MacBook (Apple Silicon), Chrome do painel do app, servidor de desenvolvimento (`next dev`), viewport 1440×900.

| Cenário | Mediana por quadro | p95 |
|---|---|---|
| 24 projetos (18 fictícios), câmera no meio da viagem | 16,7 ms | 17,6 ms |

Ainda não medido: Lighthouse (precisa de build de produção e da ferramenta instalada), celular real, INP e LCP.

## Limitações conhecidas

- Testes de integração e e2e (Playwright) ainda não existem; os unitários cobrem layout, percurso, estados e validação.
- O hero não tem uma imagem estática de fallback para LCP: o texto é o LCP.

## Custo dos efeitos

- O céu distante é assado uma vez num cube map (1024, 768 ou 512 por face conforme o nível): por quadro custa só uma amostra.
- O fundo é desenhado numa textura de tela (escala 1, 0,85 ou 0,75) e composto com a lente dos até 4 portais mais próximos.
- Poeira: 1400, 800 ou 400 partículas, desenhadas como pontos e como rastros.
- Partículas sugadas pelos portais escalam com `extras` do nível.

## Economias sem perda de qualidade

- Portal com opacidade zero não é desenhado (antes passava pelo shader inteiro, invisível).
- No shader do portal, o ruído caro só é calculado onde aparece: o tremor perto do contorno, o filamento perto da borda e o redemoinho até onde ainda passa de um degrau de cor de 8 bits. A borda vazia do plano é descartada.
- Imagens dos portais decodificadas fora da thread principal (`ImageBitmapLoader`) e enviadas à GPU ao chegar, antes de o portal aparecer.
- Estilos do DOM (rótulos dos portais, cor do espaço) só são escritos quando mudam.
