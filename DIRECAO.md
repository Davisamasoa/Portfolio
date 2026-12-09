# Direção artística: Altered Reality

Proposta de 2026-12-09 para avaliação. Substitui o conceito "Ouro Preto" (`CONCEITO.md`), que sai junto com o minério, o ASCII e todo o vocabulário de pedra e ouro.

## 1. O que fica do site atual

| Fica | Por quê |
|---|---|
| `src/content.ts` (textos, projetos, links, PT e EN) | Conteúdo real e já revisado. Ganha campos novos, não perde nenhum |
| Lenis com GSAP ScrollTrigger | Base de scroll e de pin que já funciona |
| Troca de atmosfera entre capítulos (`stage.tsx`) | É o que dá continuidade de luz; muda só a paleta |
| Padrão do WebGL próprio (pausa fora da tela, DPR limitado, versão parada com movimento reduzido) | Leve, sem biblioteca; serve para tratar fotografia |
| Contato: e-mail grande, copiar e-mail, currículo, hora local | Funciona e você pediu para preservar |
| Cursor com rótulo, links com linha, foco visível, textos sem JavaScript | Acessibilidade e acabamento |

| Sai | Por quê |
|---|---|
| Shader de minério, ASCII do rosto, laboratório de lapidação, paleta ouro | Metáfora abandonada |
| Nome gigante como imagem principal do topo | No conceito novo a imagem principal é a fotografia |
| Uma cor de fundo por projeto em tela cheia | Vira outra regra (ver 4) |

## 2. Conceito visual

**Toda imagem começa real e é alterada pelo olhar.**

O site trabalha com fotografia de verdade e altera essa fotografia com técnicas de câmera e laboratório, nunca com efeitos digitais: longa exposição, dupla exposição, distorção de lente, foco, negativo. Quem faz a alteração é o visitante: o scroll funciona como obturador e o cursor como lente.

Há um único elemento que atravessa o site inteiro: **o quadro**. É um retângulo de fotografia que muda de proporção e de função a cada movimento: janela para a rua na abertura, retrato na percepção, folha de contato e moldura dos projetos na transformação, instrumento no laboratório. Na resolução ele se fecha. A continuidade vem dele, não de títulos.

Ninguém lê a palavra "realidade" no site. O conceito fica na direção, não no texto.

## 3. Sistemas

### Tipografia
- **Texto e interface:** Geist (já aprovada), pesos leves, entrelinha generosa.
- **Legendas:** Geist Mono pequena, como metadado de fotografia (local, hora, lente). Uso contido: uma legenda por imagem, nada de painel.
- **Display (proposta, preciso mostrar antes):** uma serifa editorial usada pouco, em momentos de pausa, de preferência em itálico. Opção gratuita: Newsreader (variável, com italic de verdade). Opções pagas, se quiser investir: PP Editorial New ou GT Sectra. Evito Instrument Serif e Fraunces: viraram marca de site gerado por IA.
- **Aviso:** em 2026-12-07 você reprovou uma serifa display. A direção agora é outra, mas só adoto com um espécime aprovado. Plano B: só Geist, com o contraste vindo de escala e de peso.
- **Escala:** sem título gigante em todo capítulo. Tamanho grande só em três momentos: abertura, o projeto mais intenso e o fechamento.

### Paleta
| Papel | Cor |
|---|---|
| Preto (base noturna) | `#0a0a09` |
| Grafite | `#1d1e1c` |
| Verde acinzentado (sombras, texto secundário) | `#6e786f` |
| Marfim (texto e capítulos claros) | `#ebe6da` |
| Vermelho pontual (um sinal por tela: estado ativo, marca de seleção) | `#b5241c` |

Regra: **o mundo é dessaturado e só o trabalho tem cor.** As fotos do site ficam quase monocromáticas. As telas dos projetos aparecem com a cor original dentro do quadro e se tornam a coisa mais viva da página. A individualidade cromática dos projetos continua, só que como informação.

### Fotografia
- Urbana, noturna, real: rua vazia com luz de poste, vidro com chuva e reflexo, faróis em longa exposição, escada ou corredor com luz dura, neblina.
- Luz direcional, sombra profunda, grão analógico discreto aplicado no shader (igual em todas as fotos, para unificar).
- Tratamento: dessaturação forte, preto levantado de leve, vermelho preservado quando existir na cena.
- Nada de pessoas posando, nada de stock genérico, nada gerado por IA.

### Composição
- Grade de 12 colunas, assimétrica. Duas proporções de quadro: 2,39:1 (cinema) e 4:5 (retrato).
- Espaço negativo como pausa: capítulos com uma imagem e quase nenhum texto alternam com capítulos densos.
- Alternância de luz: escuro → escuro → claro → (cada projeto) → escuro → claro.

## 4. Storyboard do scroll

| Movimento | O que se vê | Movimento e técnica | Luz |
|---|---|---|---|
| **1. Abertura** | Tela preta. Uma fresta horizontal de luz se abre como obturador e revela uma rua à noite no quadro 2,39:1. Nome e função pequenos no canto, uma frase objetiva. | Abertura do obturador (máscara). O cursor é uma lente que refrata a foto onde passa. Rolando, a foto ganha longa exposição: as luzes se arrastam na direção do scroll. | Escuro |
| **Transição 1→2** | A rua não some: entra no retrato. | **Dupla exposição** por luminância: a cidade aparece dentro da silhueta do rosto (técnica de câmera, sem montagem óbvia). O quadro muda de 2,39:1 para 4:5. | |
| **2. Percepção** | Retrato em dupla exposição, uma bio curta (3 linhas), como você trabalha e o que você faz em lista enxuta. | Contemplativo: quase parado, só a segunda exposição respira com o scroll. | Escuro |
| **Transição 2→3** | O retrato vira negativo e depois cópia: a página inteira passa do preto ao marfim. | **Revelação de laboratório** (inversão gradual, não glitch). | Escuro → claro |
| **3. Transformação** (projetos) | Começa por uma **folha de contato** em marfim: seis quadros com marca vermelha de lápis de cera nos escolhidos. Serve de índice e de navegação. Ao rolar, a câmera entra num quadro, que cresce até a tela cheia, e começa o projeto. | Cada projeto tem uma linguagem própria (tabela abaixo). Entre um e outro: corte seco, panorâmica rápida com rastro, puxada de foco. Ao fim de cada um, volta-se à folha de contato com o próximo quadro marcado. | Claro como base, cada projeto com a sua luz |
| **Transição 3→4** | A folha de contato sai de foco até virar só luz. | **Puxada de foco.** | Claro → escuro |
| **4. Experimentação** (Lab) | Uma câmara escura em tela cheia: o visitante altera a realidade com três instrumentos. | Ver seção 6. | Escuro |
| **Transição 4→5** | O quadro fecha como diafragma até restar um ponto de luz. | **Fechamento de diafragma.** | |
| **5. Resolução** | O ponto vira o ponto vermelho do contato. E-mail grande, copiar e-mail, currículo, links, hora local. Calmo, marfim, muito espaço. | Quase sem animação: depois da intensidade, silêncio. | Claro |

Nenhum padrão de animação se repete entre movimentos: obturador, dupla exposição, revelação, câmera entrando no quadro, foco, diafragma.

## 5. Os projetos, um a um

A estrutura título + screenshot + descrição + tecnologias sai. Cada projeto conta a si mesmo, e a ficha técnica (papel, tecnologias, links, desafio e solução) fica num rodapé de crédito compacto e igual em todos, porque informação profissional precisa ser fácil de achar.

| Projeto | Direção | Movimento próprio |
|---|---|---|
| **Federal Folia** | O momento mais intenso e o único com muita cor. Ritmo de festa. | Cortes secos no compasso do scroll entre três enquadramentos do site (vídeo do topo, line up, pacotes). Luzes da foto em longa exposição. Nome grande, aqui sim. |
| **Sabbatai** | Contemplativo, preto e branco, precisão. | Aproximação lenta e contínua da câmera sobre a tela (push-in). Texto mínimo aparecendo em silêncio. Quase nada se mexe além da câmera. |
| **GEB** | Documental: o caminho do bloco. | Sequência horizontal fixa em quatro planos: pátio (celular sem sinal) → estoque → venda → painel. O scroll avança de plano em plano, como um travelling lateral. Mostra engenharia: offline, cifrado no aparelho, funções. |
| **Agência Passus** | Revista. | Página dupla com dobra central; a imagem vira a página em perspectiva 3D real (não esfera, papel). Tipografia de revista. |
| **Niveling** | Produto, não jogo. Nada de estética gamer. | Telas do app em sequência no celular, trocadas pelo scroll como quadros de um filme. Fundo neutro, foco no fluxo. |
| **Papo Cheio** | Número e tempo. | Uma coluna estreita, como um extrato, e um saldo que muda conforme o mês passa no scroll. A cor laranja do app é o único ponto quente. |

Preciso de material para isso: telas extras de cada projeto (detalhes abaixo).

## 6. Laboratório

Câmara escura em tela cheia, com uma imagem e três instrumentos que alteram a realidade. Usam o mesmo motor de shader do site, para mostrar domínio técnico de verdade:

1. **Longa exposição:** o cursor arrasta a luz da foto, que demora a assentar.
2. **Dupla exposição:** arrastar mistura duas fotos por luminância; dá para escolher a segunda.
3. **Slit-scan:** cada coluna da imagem é um instante diferente. Com permissão, usa a câmera do visitante e mostra o próprio visitante distorcido no tempo. Sem permissão, usa um vídeo da rua.

O experimento de peso tipográfico atual pode ficar como nota de rodapé do laboratório, ou sair.

## 7. Assets necessários

| Asset | Quantidade | De onde |
|---|---|---|
| Fotos urbanas noturnas (rua, vidro com chuva, faróis, corredor, neblina) | 5 a 8, em boa resolução | **Ideal: fotos suas.** É sua linguagem e torna o site impossível de copiar. Alternativa: Unsplash ou Pexels (licença livre) como provisórias |
| Retrato | 1 (o atual serve: luz direcional, fundo escuro) | Já existe |
| Vídeo curto da rua (5 a 10 s, sem som) | 1 | Seu celular, à noite |
| Telas extras dos projetos | 2 a 3 por projeto: Folia (topo, line up, pacotes), GEB (celular no pátio, estoque, venda, painel), Niveling (4 a 6 telas do app), Papo Cheio (tela do mês), Sabbatai (2 capítulos), Passus (2 páginas) | Capturo dos sites no ar; as do app você me manda |
| Fonte display | 1 família | Newsreader (grátis) ou licença paga |

## 8. Implementação e performance

- Mesma base: Next.js, Tailwind, GSAP com ScrollTrigger e Lenis. **Sem Three.js:** tudo é tratamento de imagem 2D, que um WebGL próprio faz com menos peso.
- Um canvas WebGL fixo desenha o quadro; os capítulos só mudam o que ele mostra e qual técnica aplica. Por baixo de cada imagem existe um `<img>` real: sem JavaScript ou sem WebGL, o site continua completo.
- Imagens em AVIF/WebP com tamanhos por tela; a foto da abertura carrega como imagem normal (boa para o LCP) e o efeito entra depois.
- Celular: menos amostras de blur, DPR limitado, pins mais curtos, laboratório com toque. Movimento reduzido: fotos já tratadas e paradas, transições viram corte.
- Meta: Lighthouse acima de 90 no celular, 60 fps em celular médio, teclado e leitor de tela navegando os projetos pela folha de contato.

## 9. Ordem de construção

1. Espécime tipográfico e duas fotos tratadas, para aprovar a aparência.
2. Abertura, dupla exposição e percepção, prontas e animando.
3. Folha de contato e os seis projetos.
4. Laboratório.
5. Resolução, celular, acessibilidade, performance.
