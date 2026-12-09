/**
 * Everything the site says, in both languages. Components only lay it out:
 * edit text, links and projects here.
 */

export type Locale = "pt" | "en";

export const profile = {
  name: "Davi Machado",
  email: "davisamasoa@gmail.com",
  github: "https://github.com/Davisamasoa",
  linkedin: "https://www.linkedin.com/in/davisamasoa/",
  photo: "/portrait.webp",
};

/** Each project is its own universe: colours and a layout of its own. */
export type Theme = {
  bg: string;
  fg: string;
  accent: string;
  muted: string;
};

export type Project = {
  slug: string;
  name: string;
  image: string;
  layout: "carnival" | "mono" | "stone" | "editorial" | "system" | "ledger";
  theme: Theme;
  links: { label: string; url: string }[];
  stack: string[];
  category: string;
  role: string;
  status?: string;
  /** Steps a thing goes through, drawn as a flow (GEB). */
  flow?: string[];
  /** One line that sums the project up. */
  line: string;
  challenge: string;
  solution: string;
  result: string;
};

const themes: Record<string, Theme> = {
  "federal-folia": { bg: "#2a0a2c", fg: "#fff4d6", accent: "#ffd23f", muted: "#d9a7cf" },
  sabbatai: { bg: "#000000", fg: "#f2f2f2", accent: "#ffffff", muted: "#8c8c8c" },
  geb: { bg: "#d6d0c4", fg: "#1b1916", accent: "#d9531e", muted: "#5d574e" },
  passus: { bg: "#f2efe8", fg: "#141414", accent: "#b3261e", muted: "#6b665e" },
  niveling: { bg: "#060c1a", fg: "#dce8ff", accent: "#57d1ff", muted: "#7b8db3" },
  "papo-cheio": { bg: "#0d0b09", fg: "#f6efe6", accent: "#ff8a1f", muted: "#9b8f82" },
};

const pt = {
  locale: "pt" as Locale,
  htmlLang: "pt-BR",
  meta: {
    title: "Davi Machado | Desenvolvedor criativo",
    description:
      "Davi Machado, desenvolvedor criativo em Ouro Preto, MG. Sites, aplicações web e experiências interativas onde a lógica do código vira experiência.",
  },
  nav: {
    home: "Início",
    work: "Trabalhos",
    lab: "Lab",
    contact: "Contato",
    switchLabel: "EN",
    switchHref: "/en",
    switchAria: "Read in English",
    skip: "Pular para o conteúdo",
  },
  chapters: ["Introdução", "Entre a lógica e a arte", "Trabalhos", "Lab", "E agora?"],
  hero: {
    role: "Desenvolvedor criativo",
    location: "Ouro Preto, MG",
    statement: "Lógica bruta, lapidada até virar experiência.",
    hint: "Passe o cursor para lapidar",
    hintTouch: "Arraste o dedo para lapidar",
    scroll: "Role",
  },
  manifest: {
    title: "Entre a lógica e a arte",
    lines: [
      "Em Ouro Preto, o ouro saía da terra coberto de óxido de ferro.",
      "Parecia pedra preta. Só lapidado mostrava o que era.",
      "Código é parecido. A lógica vem primeiro: rigorosa, invisível.",
      "A arte é o que ela deixa aparecer.",
    ],
    caption: "Os caracteres acima são o shader que desenha o topo desta página.",
    photoAlt: "Retrato de Davi Machado",
    bio: "Sempre fui curioso com tecnologia, mas programar parecia coisa de outro mundo. Até que, de tanto assistir programador no YouTube, resolvi tentar. Isso foi em 2021, e não parei mais.",
    bio2: "Sou meio oito ou oitenta: tem dia que não paro quieto, tem dia que quase não falo. No meio disso tem uma guitarra, muito Pink Floyd e o Galo. E uma sobrancelha arrepiada de nascença que nunca obedeceu ninguém.",
    person: {
      now: { title: "Agora", text: "Aprendendo Java, de olho em cibersegurança e criptografia" },
    },
    logic: { title: "Lógica", items: ["TypeScript", "React e Next.js", "Supabase e PostgreSQL", "React Native e Expo", "Three.js e WebGL"] },
    art: { title: "Arte", items: ["Direção de interface", "Motion e interação", "Tipografia", "Design no Figma"] },
    stacks: {
      title: "Tecnologias",
      hint: "Passe o mouse ou toque: os portais onde usei acendem.",
      usedIn: "Usei em",
    },
    study: {
      title: "Onde estudo",
      course: "Ciência da Computação",
      school: "UFOP, Universidade Federal de Ouro Preto",
      since: 2025,
      code: 2021,
      sinceLabel: "na UFOP desde",
      codeLabel: "programando desde",
      now: "hoje",
    },
    makes: {
      title: "O que eu faço",
      items: ["Sites institucionais e landing pages", "Aplicações web sob medida", "Experiências interativas"],
    },
  },
  work: {
    title: "Trabalhos selecionados",
    intro: "Seis projetos, seis universos. Cada um pediu uma linguagem diferente.",
    labels: {
      role: "Papel",
      category: "Tipo",
      stack: "Tecnologias",
      challenge: "Desafio",
      solution: "Solução",
      result: "Resultado",
      more: "Como foi feito",
      own: "Produto próprio",
    },
    projects: [
      {
        slug: "federal-folia",
        name: "Federal Folia",
        image: "/work/federalfolia.jpg",
        layout: "carnival",
        theme: themes["federal-folia"],
        links: [{ label: "Visitar federalfolia.com", url: "https://www.federalfolia.com" }],
        stack: ["Next.js", "TypeScript", "Tailwind CSS", "Vercel"],
        category: "Landing page de evento",
        role: "Design e desenvolvimento",
        line: "O Carnaval de Ouro Preto inteiro numa página, com preços que se atualizam sozinhos.",
        challenge:
          "O Federal Folia vende pacotes completos para o Carnaval de Ouro Preto, com hospedagem, open bar, festas e os principais blocos. O site precisava ter a energia da festa, explicar com clareza o que cada pacote inclui e levar o visitante até a compra.",
        solution:
          "Desenvolvi uma landing page fiel à identidade visual da marca, com vídeo no topo, line up dos blocos, galeria e aftermovies, e uma tela inicial que se ajusta a qualquer aparelho. Os preços, lotes e pacotes esgotados são lidos automaticamente da plataforma de ingressos, e o SEO técnico inclui dados estruturados de evento para o Google.",
        result:
          "Site no ar em federalfolia.com, com os preços sempre atualizados sem edição manual e a página reconhecida pelo Google como evento, apta a aparecer com data e preço nos resultados de busca.",
      },
      {
        slug: "sabbatai",
        name: "Sabbatai",
        image: "/work/sabbatai-hero.jpg",
        layout: "mono",
        theme: themes.sabbatai,
        links: [{ label: "Visitar sabbatai.in", url: "https://sabbatai.in" }],
        stack: ["Next.js", "TypeScript", "Tailwind CSS", "Three.js", "Motion", "Lenis", "Vercel"],
        category: "Site institucional",
        role: "Design e desenvolvimento",
        line: "Uma nuvem de partículas em WebGL que vira minério, ouro, petróleo e café conforme o scroll.",
        challenge:
          "A Sabbatai é uma consultoria em commodities que atende uma clientela de alto padrão com um serviço exclusivo. O site precisava estar à altura desse posicionamento: moderno, sofisticado e sem nada de genérico.",
        solution:
          "Desenhei e desenvolvi o site do zero e, no redesign, levei a marca para o preto e branco: uma página única em capítulos em que uma nuvem de partículas em WebGL se transforma, conforme o scroll, em cada commodity com que a empresa trabalha (minério, ouro, petróleo, café, soja…), ao lado de uma tabela periódica dos setores.",
        result:
          "O cliente voltou a me contratar para o redesign do site e passou a me indicar para outros contatos do seu círculo.",
      },
      {
        slug: "geb",
        name: "GEB",
        image: "/work/geb.jpg",
        layout: "stone",
        theme: themes.geb,
        links: [{ label: "Abrir demonstração", url: "https://geb-estoque.pages.dev" }],
        stack: ["React", "Vite", "TypeScript", "Tailwind CSS", "Supabase", "PWA", "Cloudflare Pages"],
        category: "SaaS de estoque de blocos de rocha",
        role: "Produto e desenvolvimento, com um sócio",
        status: "Demonstração no ar",
        flow: ["Pátio", "Estoque", "Venda", "Painel"],
        line: "Do pátio da pedreira ao painel da diretoria, funcionando sem sinal e com os dados cifrados no aparelho.",
        challenge:
          "Numa pedreira, cada bloco de rocha passa pelo pátio, pelo estoque e pela venda, e a diretoria depende de planilha para ver o mês. Quem lança os blocos está no pátio, de celular na mão e muitas vezes sem sinal, e quem usa o sistema não é da área de tecnologia.",
        solution:
          "Com um sócio, desenvolvi um sistema web em React e Supabase em que cada bloco lançado no pátio aparece no estoque, na venda e no painel da diretoria. O lançamento pelo celular funciona sem internet, a venda aceita dólar, o relatório sai em PDF pronto para o WhatsApp e cada pessoa vê só o que a função dela precisa. Volume, preço e cliente são cifrados no próprio aparelho: nem o servidor consegue ler.",
        result:
          "Demonstração no ar em geb-estoque.pages.dev. O sistema nasceu para a GEB e foi construído como SaaS, pensado para atender outras pedreiras e serrarias.",
      },
      {
        slug: "passus",
        name: "Agência Passus",
        image: "/work/passus.png",
        layout: "editorial",
        theme: themes.passus,
        links: [{ label: "Visitar passus.in", url: "https://passus.in" }],
        stack: ["Next.js", "TypeScript", "Tailwind CSS", "Motion", "Vercel"],
        category: "Site institucional",
        role: "Desenvolvimento",
        line: "Um site em que o trabalho da agência fala primeiro: grade editorial, imagens grandes, tipografia refinada.",
        challenge:
          "A Passus precisava apresentar seus serviços e os clientes que já atendeu, de uma forma tão elegante quanto as campanhas que assina.",
        solution:
          "Desenvolvi um site em que o trabalho da agência é o protagonista: grade editorial de cases com imagens em destaque, tipografia refinada e navegação direta entre serviços e clientes.",
        result:
          "Feedback extremamente positivo, vindo do mesmo cliente que já havia confiado a mim o projeto da Sabbatai.",
      },
      {
        slug: "niveling",
        name: "Niveling",
        image: "/work/niveling.jpg",
        layout: "system",
        theme: themes.niveling,
        links: [{ label: "Abrir site do app", url: "https://niveling.vercel.app" }],
        stack: ["React Native", "Expo", "TypeScript", "Supabase", "Zustand", "Astro", "Vercel"],
        category: "Produto próprio, app Android",
        role: "Produto e desenvolvimento",
        status: "Em lançamento",
        line: "A academia como um RPG: cada treino é um portal, cada série vira XP.",
        challenge:
          "Manter a constância na academia é difícil. A proposta do Niveling é transformar o treino num RPG: cada treino é um portal, cada exercício é um monstro e cada série vira XP, rank e recompensa.",
        solution:
          "Concebi e desenvolvi o produto inteiro: app Android em React Native com backend no Supabase, login com Google, backup na nuvem, ligas semanais e mensais com amigos, duelos, 180 avatares, planos de treino gerados por IA, assinatura Premium, versões em português, inglês e espanhol, e o site de divulgação.",
        result:
          "Em fase de lançamento na Google Play. É um produto completo, do conceito à loja, conduzido de ponta a ponta por mim.",
      },
      {
        slug: "papo-cheio",
        name: "Papo Cheio",
        image: "/work/papo-cheio.jpg",
        layout: "ledger",
        theme: themes["papo-cheio"],
        links: [{ label: "Abrir site do app", url: "https://papo-cheio.vercel.app" }],
        stack: ["React Native", "Expo", "TypeScript", "Supabase", "Zustand", "Astro", "Vercel"],
        category: "Produto próprio, app de orçamento",
        role: "Produto e desenvolvimento",
        status: "Uso pessoal",
        line: "Não quanto você gastou: quanto ainda pode gastar até o fim do mês.",
        challenge:
          "Planilha dá trabalho e o extrato do banco só mostra o passado: diz quanto você gastou, não quanto ainda pode gastar até o fim do mês. Cartões, parcelas e contas fixas embaralham a conta.",
        solution:
          "Criei um app de orçamento do mês em React Native com Supabase: o saldo atualiza a cada gasto, as categorias comparam o previsto com o real, e cartões, parcelas e contas fixas entram na conta. Funciona sem internet e sincroniza entre celulares. Na tela do mês fica o Joca, um joão-pinto com 4 humores que reagem ao ritmo dos gastos. A landing foi feita em Astro, com tema claro e escuro.",
        result:
          "Em uso no meu dia a dia para organizar o orçamento do mês. Um produto completo, do app à landing, conduzido de ponta a ponta por mim.",
      },
    ] satisfies Project[],
  },
  lab: {
    title: "Lab",
    intro: "Experimentos vivos, feitos para este site. Mexa neles.",
    items: [
      {
        name: "Peso",
        text: "A Geist é uma fonte variável. Aqui, o peso de cada letra responde à distância do cursor.",
        word: "lógica arte",
      },
      {
        name: "Fluxo",
        text: "Partículas seguindo um campo de ruído. Toque para gerar outro campo.",
      },
      {
        name: "Lapidação",
        text: "O shader do topo, isolado. Arraste o controle para lapidar o minério inteiro.",
        control: "Lapidação",
      },
    ],
  },
  outro: {
    title: "E agora?",
    text: "Tem um projeto que pede mais que um template? Me conte o que você imagina e o prazo que tem em mente. Eu respondo pessoalmente.",
    copy: "Copiar e-mail",
    copied: "Copiado",
    write: "Escrever um e-mail",
    cv: "Currículo (PDF)",
    cvHref: "/cv-pt.pdf",
    time: "Agora em Ouro Preto",
    back: "Voltar ao topo",
  },
};

export type Dictionary = typeof pt;

const en: Dictionary = {
  locale: "en",
  htmlLang: "en",
  meta: {
    title: "Davi Machado | Creative developer",
    description:
      "Davi Machado, creative developer in Ouro Preto, Brazil. Websites, web apps and interactive experiences where the logic of code becomes experience.",
  },
  nav: {
    home: "Home",
    work: "Work",
    lab: "Lab",
    contact: "Contact",
    switchLabel: "PT",
    switchHref: "/",
    switchAria: "Ler em português",
    skip: "Skip to content",
  },
  chapters: ["Introduction", "Between logic and art", "Work", "Lab", "What's next?"],
  hero: {
    role: "Creative developer",
    location: "Ouro Preto, Brazil",
    statement: "Raw logic, refined into experience.",
    hint: "Move the cursor to polish",
    hintTouch: "Drag your finger to polish",
    scroll: "Scroll",
  },
  manifest: {
    title: "Between logic and art",
    lines: [
      "In Ouro Preto, gold came out of the ground coated in iron oxide.",
      "It looked like black stone. Only polishing showed what it was.",
      "Code is similar. Logic comes first: rigorous, invisible.",
      "Art is what it lets show through.",
    ],
    caption: "The characters above are the shader that draws the top of this page.",
    photoAlt: "Portrait of Davi Machado",
    bio: "I was always curious about technology, but programming felt like something from another world. Then, after watching enough programmers on YouTube, I decided to try. That was 2021, and I haven't stopped since.",
    bio2: "I'm a bit all or nothing: some days I can't sit still, some days I barely speak. Somewhere in between there's a guitar, a lot of Pink Floyd and Atlético Mineiro. And an eyebrow that has stuck up since birth and never listened to anyone.",
    person: {
      now: { title: "Now", text: "Learning Java, with an eye on cybersecurity and cryptography" },
    },
    logic: { title: "Logic", items: ["TypeScript", "React and Next.js", "Supabase and PostgreSQL", "React Native and Expo", "Three.js and WebGL"] },
    art: { title: "Art", items: ["Interface direction", "Motion and interaction", "Typography", "Design in Figma"] },
    stacks: {
      title: "Technologies",
      hint: "Hover or tap: the portals where I used it light up.",
      usedIn: "Used in",
    },
    study: {
      title: "Where I study",
      course: "Computer Science",
      school: "UFOP, Federal University of Ouro Preto",
      since: 2025,
      code: 2021,
      sinceLabel: "at UFOP since",
      codeLabel: "programming since",
      now: "today",
    },
    makes: {
      title: "What I make",
      items: ["Corporate websites and landing pages", "Custom web applications", "Interactive experiences"],
    },
  },
  work: {
    title: "Selected work",
    intro: "Six projects, six universes. Each one asked for a different language.",
    labels: {
      role: "Role",
      category: "Type",
      stack: "Stack",
      challenge: "Challenge",
      solution: "Solution",
      result: "Outcome",
      more: "How it was built",
      own: "Own product",
    },
    projects: [
      {
        slug: "federal-folia",
        name: "Federal Folia",
        image: "/work/federalfolia.jpg",
        layout: "carnival",
        theme: themes["federal-folia"],
        links: [{ label: "Visit federalfolia.com", url: "https://www.federalfolia.com" }],
        stack: ["Next.js", "TypeScript", "Tailwind CSS", "Vercel"],
        category: "Event landing page",
        role: "Design and development",
        line: "Ouro Preto's whole Carnival on one page, with prices that update themselves.",
        challenge:
          "Federal Folia sells all-inclusive packages for Carnival in Ouro Preto, with lodging, open bar, parties and the main street blocos. The site had to carry the energy of the festival, explain clearly what each package includes and lead visitors to checkout.",
        solution:
          "I built a landing page true to the brand's visual identity, with a video hero, the blocos line-up, a photo gallery and aftermovies, and an opening screen that fits any device. Prices, ticket batches and sold-out packages are read automatically from the ticketing platform, and the technical SEO includes event structured data for Google.",
        result:
          "Live at federalfolia.com, with prices that stay up to date without manual edits and a page Google recognises as an event, eligible to show dates and prices in search results.",
      },
      {
        slug: "sabbatai",
        name: "Sabbatai",
        image: "/work/sabbatai-hero.jpg",
        layout: "mono",
        theme: themes.sabbatai,
        links: [{ label: "Visit sabbatai.in", url: "https://sabbatai.in" }],
        stack: ["Next.js", "TypeScript", "Tailwind CSS", "Three.js", "Motion", "Lenis", "Vercel"],
        category: "Corporate website",
        role: "Design and development",
        line: "A WebGL particle cloud that turns into ore, gold, crude and coffee as you scroll.",
        challenge:
          "Sabbatai is a commodity advisory firm serving high-end clients with an exclusive service. The website had to live up to that positioning: modern, sophisticated and nothing generic.",
        solution:
          "I designed and built the site from scratch and, for the redesign, took the brand to black and white: a single page told in chapters, where a WebGL particle cloud turns into each commodity the firm trades (ore, gold, crude, coffee, soy…) as you scroll, beside a periodic table of its sectors.",
        result:
          "The client hired me again for the site's redesign and has been referring me to other contacts in their circle.",
      },
      {
        slug: "geb",
        name: "GEB",
        image: "/work/geb.jpg",
        layout: "stone",
        theme: themes.geb,
        links: [{ label: "Open live demo", url: "https://geb-estoque.pages.dev" }],
        stack: ["React", "Vite", "TypeScript", "Tailwind CSS", "Supabase", "PWA", "Cloudflare Pages"],
        category: "Stone block inventory SaaS",
        role: "Product and development, with a partner",
        status: "Live demo",
        flow: ["Yard", "Stock", "Sale", "Dashboard"],
        line: "From the quarry yard to the management dashboard, working offline and encrypted on the device.",
        challenge:
          "At a quarry, every stone block moves through the yard, the stock and the sale, and management relies on spreadsheets to see the month. The people logging blocks are out in the yard, phone in hand and often without signal, and the people using the system are not tech professionals.",
        solution:
          "Together with a partner, I built a web system in React and Supabase where every block logged in the yard shows up in the stock, in sales and on the management dashboard. Logging from a phone works offline, sales can be priced in dollars, reports come out as PDFs ready for WhatsApp and each person only sees what their role needs. Volume, price and customer are encrypted on the device itself: not even the server can read them.",
        result:
          "Live demo at geb-estoque.pages.dev. The system was born for GEB and built as a SaaS, designed to serve other quarries and stone mills.",
      },
      {
        slug: "passus",
        name: "Passus Agency",
        image: "/work/passus.png",
        layout: "editorial",
        theme: themes.passus,
        links: [{ label: "Visit passus.in", url: "https://passus.in" }],
        stack: ["Next.js", "TypeScript", "Tailwind CSS", "Motion", "Vercel"],
        category: "Corporate website",
        role: "Development",
        line: "A site where the agency's work speaks first: editorial grid, large imagery, refined type.",
        challenge:
          "Passus needed to present its services and the clients it has worked with, in a way as elegant as the campaigns it creates.",
        solution:
          "I built a site where the agency's work takes centre stage: an editorial grid of case studies with large imagery, refined typography and direct navigation between services and clients.",
        result:
          "Extremely positive feedback, from the same client who had already trusted me with the Sabbatai project.",
      },
      {
        slug: "niveling",
        name: "Niveling",
        image: "/work/niveling.jpg",
        layout: "system",
        theme: themes.niveling,
        links: [{ label: "Open app website", url: "https://niveling.vercel.app" }],
        stack: ["React Native", "Expo", "TypeScript", "Supabase", "Zustand", "Astro", "Vercel"],
        category: "Own product, Android app",
        role: "Product and development",
        status: "Launching",
        line: "The gym as an RPG: every workout is a portal, every set becomes XP.",
        challenge:
          "Staying consistent at the gym is hard. Niveling turns training into an RPG: every workout is a portal, every exercise is a monster and every set becomes XP, rank and rewards.",
        solution:
          "I conceived and built the entire product: an Android app in React Native with a Supabase backend, Google sign-in, cloud backup, weekly and monthly leagues with friends, duels, 180 avatars, AI-generated workout plans, a Premium subscription, Portuguese, English and Spanish versions, and the marketing website.",
        result:
          "Currently launching on Google Play. A complete product, from concept to store, that I led end to end.",
      },
      {
        slug: "papo-cheio",
        name: "Papo Cheio",
        image: "/work/papo-cheio.jpg",
        layout: "ledger",
        theme: themes["papo-cheio"],
        links: [{ label: "Open app website", url: "https://papo-cheio.vercel.app" }],
        stack: ["React Native", "Expo", "TypeScript", "Supabase", "Zustand", "Astro", "Vercel"],
        category: "Own product, budgeting app",
        role: "Product and development",
        status: "Personal use",
        line: "Not how much you spent: how much you can still spend before the month ends.",
        challenge:
          "Spreadsheets are a chore and bank statements only show the past: they tell you what you spent, not how much you can still spend before the month ends. Cards, instalments and recurring bills muddle the numbers.",
        solution:
          "I built a monthly budgeting app in React Native with Supabase: the balance updates with every expense, categories compare the plan with what was actually spent, and cards, instalments and recurring bills are all accounted for. It works offline and syncs across phones. The month screen is home to Joca, a Brazilian songbird with 4 moods that react to your spending pace. The landing page is built in Astro, with light and dark themes.",
        result:
          "I use it every day to manage my monthly budget. A complete product, from the app to the landing page, that I led end to end.",
      },
    ],
  },
  lab: {
    title: "Lab",
    intro: "Live experiments, made for this site. Play with them.",
    items: [
      {
        name: "Weight",
        text: "Geist is a variable font. Here, the weight of each letter responds to the cursor's distance.",
        word: "logic art",
      },
      {
        name: "Flow",
        text: "Particles following a noise field. Tap to generate a new field.",
      },
      {
        name: "Polish",
        text: "The shader from the top, on its own. Drag the control to polish the whole ore.",
        control: "Polish",
      },
    ],
  },
  outro: {
    title: "What's next?",
    text: "Got a project that asks for more than a template? Tell me what you have in mind and the timeline. I reply personally.",
    copy: "Copy email",
    copied: "Copied",
    write: "Write an email",
    cv: "Résumé (PDF)",
    cvHref: "/cv-en.pdf",
    time: "Right now in Ouro Preto",
    back: "Back to top",
  },
};

export const dictionaries: Record<Locale, Dictionary> = { pt, en };
