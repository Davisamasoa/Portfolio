# Conceito: Ouro Preto

Reformulação de 2026-12-09. Substitui a direção "freela confiável" do `PRODUCT.md` antigo pela de desenvolvedor criativo.

## A ideia

Ouro Preto ganhou o nome porque o ouro saía da terra coberto de óxido de ferro: parecia pedra preta e só mostrava o que era depois de lapidado.

É a mesma relação entre lógica e arte no trabalho do Davi. O código é o minério: bruto, rigoroso, invisível para quem usa. A experiência é o ouro que ele revela. O site conta essa lapidação do começo ao fim, e o visitante participa dela com o cursor.

A ideia nasce da cidade onde ele vive e estuda, por isso não serve para mais ninguém.

## Direção de arte

- **Cor.** Preto quente de pedra (`#0b0a09`), osso (`#ece6da`) e um único ouro (`#c9a25a`). O ouro aparece só onde algo foi "lapidado": interação, links, o que responde ao usuário. Nada de gradiente decorativo.
- **Tipografia.** Geist variável (já aprovada) em escala monumental para a arte; Geist Mono pequena para a lógica: legendas, dados, código. O peso variável da Geist vira matéria-prima de animação.
- **Composição.** Grade de 12 colunas quebrada de propósito: nome sangrando a tela, textos em colunas estreitas deslocadas, imagens que invadem margens. Sem cards, sem bordas arredondadas.
- **Atmosfera.** O site começa em pedra escura, atravessa os universos dos projetos (cada um com a cor da própria marca), desce para o laboratório técnico e termina claro, lapidado.

## Storyboard

| # | Capítulo | O que acontece | Atmosfera |
|---|---|---|---|
| 1 | Introdução | Shader em WebGL de minério escuro com veios de ouro. O cursor (ou o dedo) lapida a superfície e o ouro aparece por onde passa. Nome em escala de tela. | Pedra, quase preta |
| 2 | Entre a lógica e a arte | Capítulo fixo na tela. O próprio código GLSL do topo da página corre em caracteres, se organiza no rosto do Davi e, no fim do scroll, vira a foto. Quatro frases contam a história do ouro preto. | Escuro com luz quente vindo da esquerda (a mesma luz do retrato) |
| 3 | Trabalhos selecionados | Cada projeto é um capítulo de tela inteira, com a cor, a composição e um detalhe de movimento próprios. O fundo da página muda de cor na passagem. | Folia: magenta e amarelo. Sabbatai: preto e branco. GEB: pedra clara e laranja. Passus: papel editorial. Niveling: azul de sistema com barra de XP. Papo Cheio: preto e laranja |
| 4 | Laboratório | Três experimentos vivos: tipografia que muda de peso com o cursor, campo de fluxo com partículas, o shader do topo com controle de lapidação. | Escuro técnico, legendas em mono |
| 5 | E agora? | O fundo clareia: a pedra foi lapidada. E-mail em escala monumental, copiar e-mail, links, currículo, hora local em Ouro Preto. | Osso claro com ouro |

## Movimento

- Momento principal: a lapidação do topo e a transformação código → rosto → foto.
- Scroll suave com Lenis; capítulos com GSAP ScrollTrigger (scrub, pin).
- Revelação de imagens por `clip-path` com parallax interno. Troca de cor do fundo entre capítulos.
- Só `transform`, `opacity`, `clip-path`, cor de fundo e canvas. WebGL pausa fora da tela.
- `prefers-reduced-motion`: sem scroll suave, sem pin, shader parado num quadro, conteúdo direto.
- Sem JavaScript: todo texto, imagem e link continua na página.
