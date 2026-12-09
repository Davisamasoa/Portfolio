/* Federal Folia, copied from the real site (federal-folia/src): palette, Archivo display
   classes, sticker borders, the parties marquee, hero, About and Compare. */

const festas = [
  { festa: "Ouro Loco", bg: "bg-[#ff30a8]", fg: "text-[#f2e9be]", img: "/u/folia/festa-ouro-loco.webp" },
  { festa: "Federal Fantasy", bg: "bg-[#fabf0a]", fg: "text-[#141414]", img: "/u/folia/festa-federal-fantasy.webp" },
  { festa: "Baile da Igrejinha", bg: "bg-[#48d800]", fg: "text-[#141414]", img: "/u/folia/festa-baile-da-igrejinha.webp" },
  { festa: "Submundo do Federal", bg: "bg-[#ff7818]", fg: "text-[#141414]", img: "/u/folia/festa-submundo-do-federal.webp" },
  { festa: "Neon White Party", bg: "bg-[#9030d8]", fg: "text-[#f2e9be]", img: "/u/folia/festa-neon-white-party.webp" },
];

const alone = ["Procurar hospedagem", "Deslocamentos longos e cansativos", "Se preocupar com alimentação", "Comprar festas separadamente", "Montar toda programação sozinho", "Se preocupar com imprevistos"];
const federal = ["A hospedagem perfeita para você", "Localização estratégica", "Almoço com comida mineira", "Festas exclusivas", "Programação completa todos os dias", "Estrutura impecável e suporte 24h da equipe"];

function Faixa() {
  return (
    <>
      <span className="flex h-full items-center gap-2.5 pr-6">
        <span className="display-wide -rotate-3 whitespace-nowrap rounded-md border-2 border-[#141414] bg-[#ff3060] px-2 py-0.5 text-[10px] text-[#f2e9be]">Novidade</span>
        <span className="display whitespace-nowrap text-xl text-[#141414]">Saiu a programação das festas!</span>
      </span>
      {festas.map((f) => (
        <span key={f.festa} className="flex h-full items-center pr-6">
          <span className={`flex -translate-y-[1.5px] items-center gap-2 rounded-full border-2 border-[#141414] py-0.5 pl-0.5 pr-3.5 shadow-[3px_3px_0_#141414] ${f.bg}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={f.img} alt="" className="h-6 w-6 shrink-0 rounded-full border-2 border-[#141414] object-cover" />
            <span className={`display whitespace-nowrap pt-0.5 text-xl ${f.fg}`}>{f.festa}</span>
          </span>
        </span>
      ))}
    </>
  );
}

export function FoliaMarquee() {
  return (
    <div className="flex h-11 overflow-hidden border-b-[3px] border-[#141414] bg-[#f2e9be]">
      <span className="flex h-full w-max animate-[ff-marquee_28s_linear_infinite]" aria-hidden>
        <span className="flex h-full shrink-0">
          <Faixa />
          <Faixa />
        </span>
        <span className="flex h-full shrink-0">
          <Faixa />
          <Faixa />
        </span>
      </span>
    </div>
  );
}

export function Cta({ href, children, color = "bg-[#ff3060] text-[#141414]" }: { href: string; children: React.ReactNode; color?: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={`display-wide sticker inline-flex items-center justify-center gap-2 rounded-full px-7 py-4 text-sm transition-transform duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[8px_8px_0_#141414] active:translate-x-1 active:translate-y-1 active:shadow-[2px_2px_0_#141414] sm:text-base ${color}`}
    >
      {children}
    </a>
  );
}

export function FoliaHero() {
  return (
    <div className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-[#141414]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img data-ff-photo src="/u/folia/hero-poster.jpg" alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#9030d8]/70 via-[#141414]/45 to-[#141414]/90" />
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-center px-4 pb-6 pt-20 text-center sm:px-6">
        <span data-ff-spot aria-hidden className="mb-6 block w-[clamp(110px,14vw,170px)]" style={{ aspectRatio: "898 / 610" }} />
        <p data-ff-in className="display-wide whitespace-nowrap rounded-full border-2 border-[#f2e9be]/80 px-4 py-2 text-[10px] text-[#f2e9be]/90 sm:text-xs">05 a 09 de fevereiro, Ouro Preto, Minas Gerais</p>
        <h2 data-ff-in className="display mt-6 max-w-5xl text-[clamp(2.6rem,8.6vw,7.5rem)] text-[#f2e9be] drop-shadow-[4px_4px_0_#141414]">
          Viva a melhor <span className="text-[#fabf0a]">experiência carnavalesca</span> da sua vida
        </h2>
        <p data-ff-in className="mt-6 max-w-xl text-[clamp(1rem,2.3svh,1.25rem)] text-[#f2e9be]/90">
          <span className="block">Seu Carnaval em Ouro Preto com tudo preparado para você.</span>
          <strong className="block font-extrabold">Aqui, sua única preocupação é se divertir.</strong>
        </p>
        <div data-ff-in className="mt-8">
          <Cta href="https://www.federalfolia.com/#pacotes">
            Quero conhecer os pacotes <span aria-hidden>→</span>
          </Cta>
        </div>
      </div>
    </div>
  );
}

export function FoliaBody() {
  return (
    <>
      <section className="relative overflow-hidden bg-[#9030d8] py-24 text-[#f2e9be] sm:py-32">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <div className="mb-8 flex flex-wrap gap-3">
              <span data-ff-pop className="display sticker-sm rounded-2xl bg-[#fabf0a] px-5 py-3 text-4xl text-[#141414] sm:text-5xl">5 dias</span>
              <span data-ff-pop className="display sticker-sm rounded-2xl bg-[#48d800] px-5 py-3 text-4xl text-[#141414] sm:text-5xl">Ouro Preto</span>
            </div>
            <h3 className="display text-5xl sm:text-6xl lg:text-7xl">
              Um Carnaval inteiro <span className="text-[#fabf0a]">preparado para você</span>
            </h3>
            <p className="mt-6 max-w-xl text-lg text-[#f2e9be]/90">
              O Federal Folia reúne em uma única experiência hospedagem, alimentação, festas temáticas, os principais blocos do Carnaval de Ouro Preto, open bar e assistência durante toda a viagem.
            </p>
            <p className="display mt-10 text-4xl sm:text-5xl">
              Você escolhe seu pacote.
              <br />
              <span className="text-[#48d800]">A gente cuida do resto.</span>
            </p>
          </div>
          <div className="relative mx-auto w-full max-w-md">
            <div className="sticker relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-[#141414]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/u/folia/about.webp" alt="Pista lotada no Federal Folia, com a galera de braços para cima" className="absolute inset-0 h-full w-full object-cover" />
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img data-ff-tigrinha src="/u/folia/tigrinha-suave.png" alt="Tigrinha, a camaleoa mascote do Federal Folia" className="absolute -bottom-10 -left-8 w-32 sm:w-40" />
          </div>
        </div>
      </section>

      <section className="bg-[#f2e9be] py-24 text-[#141414] sm:py-32">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <p className="display-wide mb-5 inline-block text-[11px] opacity-60 sm:text-xs">Compare</p>
            <h3 className="display text-[clamp(2.5rem,12.5vw,3rem)] sm:text-6xl lg:text-7xl">
              Evite estresse e <span className="text-[#ff3060]">preocupações</span> desnecessárias
            </h3>
          </div>
          <div className="mt-16 grid gap-8 md:grid-cols-2 md:gap-10">
            <div data-ff-card className="sticker rounded-[2rem] bg-white p-7 sm:p-9">
              <p className="display-wide text-xs text-[#141414]/60">Opção 1</p>
              <h4 className="display mt-2 text-4xl text-[#141414]/80 sm:text-5xl">Você pode organizar tudo sozinho</h4>
              <ul className="mt-8 space-y-4">
                {alone.map((i) => (
                  <li key={i} className="flex items-start gap-3 text-base text-[#141414]/70 sm:text-lg">
                    <span aria-hidden className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#141414]/70 text-[0.7rem] text-white">✕</span>
                    <span className="line-through decoration-[#ff3060]/70 decoration-2">{i}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div data-ff-card className="sticker relative rounded-[2rem] bg-[#48d800] p-7 sm:p-9">
              <span className="display-wide absolute -top-4 right-6 rounded-full border-[3px] border-[#141414] bg-[#fabf0a] px-4 py-1.5 text-[11px]">A melhor escolha</span>
              <p className="display-wide text-xs text-[#141414]/70">Opção 2</p>
              <h4 className="display mt-2 text-4xl sm:text-5xl">Ou viver o Federal Folia</h4>
              <ul className="mt-8 space-y-4">
                {federal.map((i) => (
                  <li key={i} className="flex items-start gap-3 text-base font-semibold sm:text-lg">
                    <span aria-hidden className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#141414] text-[0.7rem] text-[#f2e9be]">✓</span>
                    <span>{i}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* What I built, as one more sticker */}
          <div className="sticker mt-20 grid gap-8 rounded-[2rem] bg-[#141414] p-7 text-[#f2e9be] sm:p-10 md:grid-cols-[1.4fr_1fr] md:items-end">
            <div>
              <p className="display-wide text-[11px] text-[#fabf0a]">Design e desenvolvimento</p>
              <p className="mt-4 text-lg leading-relaxed text-[#f2e9be]/90">
                Landing page fiel à identidade da marca, com vídeo no topo, line up dos blocos, galeria e aftermovies. Preços, lotes e pacotes esgotados são lidos automaticamente da plataforma de ingressos, e a
                página é reconhecida pelo Google como evento.
              </p>
              <p className="display-wide mt-5 text-[11px] text-[#f2e9be]/60">Next.js · TypeScript · Tailwind CSS · Vercel</p>
            </div>
            <div className="md:justify-self-end">
              <Cta href="https://www.federalfolia.com" color="bg-[#fabf0a] text-[#141414]">
                Visitar federalfolia.com <span aria-hidden>↗</span>
              </Cta>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
