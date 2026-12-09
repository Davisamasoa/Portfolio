import { protoFonts } from "../fonts";

const pairs = [
  {
    name: "Geist + Geist Mono",
    note: "A atual. Neutra e digital: ótima em interface, pouca voz própria em escala grande.",
    display: "font-[family-name:var(--font-geist)] font-[500] tracking-[-0.05em]",
    body: "font-[family-name:var(--font-geist)]",
    mono: "font-[family-name:var(--font-geist-mono)]",
  },
  {
    name: "Archivo (larguras variáveis) + IBM Plex Mono",
    note: "Só sem serifa. A mesma família vai de condensada a expandida: dá para compor tensão e precisão com uma fonte só. Direção A.",
    display: "font-[family-name:var(--f-archivo)] font-[800] uppercase tracking-[-0.01em] [font-stretch:125%]",
    body: "font-[family-name:var(--f-archivo)] [font-stretch:92%]",
    mono: "font-[family-name:var(--f-plex)]",
  },
  {
    name: "Big Shoulders Display + Hanken Grotesk",
    note: "Só sem serifa. Condensada, de rua, feita para placa e cartaz. Funciona como imagem. Direção B.",
    display: "font-[family-name:var(--f-shoulders)] font-[800] uppercase tracking-[-0.01em]",
    body: "font-[family-name:var(--f-hanken)]",
    mono: "font-[family-name:var(--f-hanken)] uppercase tracking-[0.12em]",
  },
  {
    name: "Familjen Grotesk + Space Mono",
    note: "Só sem serifa. Grotesca com desenho irregular, mais humana e um pouco estranha. Boa para o tom melancólico.",
    display: "font-[family-name:var(--f-familjen)] font-[600] tracking-[-0.045em]",
    body: "font-[family-name:var(--f-familjen)]",
    mono: "font-[family-name:var(--f-spacemono)]",
  },
  {
    name: "Newsreader + Geist",
    note: "A única com serifa, para comparação. Itálico de verdade para pausas. Só faz sentido se a serifa tiver papel, não por enfeite.",
    display: "font-[family-name:var(--f-news)] italic font-[300] tracking-[-0.03em]",
    body: "font-[family-name:var(--font-geist)]",
    mono: "font-[family-name:var(--font-geist-mono)]",
  },
];

export default function Tipos() {
  return (
    <main className={`${protoFonts} min-h-svh bg-[#0b0c0b] px-6 py-16 text-[#ebe6da] md:px-12`}>
      <p className="font-[family-name:var(--font-geist-mono)] text-xs text-[#6e786f]">Espécime · 5 combinações · mesmo texto em todas</p>
      {pairs.map((p, i) => (
        <section key={p.name} className="grid grid-cols-12 gap-x-6 gap-y-6 border-t border-[#2a2c29] py-14 first-of-type:mt-10">
          <div className="col-span-12 md:col-span-3">
            <p className="font-[family-name:var(--font-geist-mono)] text-xs text-[#b5241c]">{String.fromCharCode(49 + i)}</p>
            <h2 className="mt-2 text-sm">{p.name}</h2>
            <p className="mt-3 max-w-[34ch] text-sm leading-relaxed text-[#8b938a]">{p.note}</p>
          </div>
          <div className="col-span-12 md:col-span-9">
            <p className={`${p.display} text-[clamp(3rem,9vw,8.5rem)] leading-[0.88]`}>Davi Machado</p>
            <div className="mt-8 grid gap-8 md:grid-cols-2">
              <div>
                <p className={`${p.display} text-[2.4rem] leading-none`}>Federal Folia</p>
                <p className={`${p.body} mt-4 max-w-[46ch] text-[1.05rem] leading-relaxed text-[#cfc9bd]`}>
                  O Carnaval de Ouro Preto inteiro numa página, com preços que se atualizam sozinhos e a página reconhecida pelo Google como
                  evento.
                </p>
              </div>
              <div className={`${p.mono} space-y-1 self-end text-[0.75rem] text-[#8b938a]`}>
                <p>Design e desenvolvimento</p>
                <p>Next.js, TypeScript, Tailwind CSS, Vercel</p>
                <p className="text-[#ebe6da]">davisamasoa@gmail.com</p>
              </div>
            </div>
          </div>
        </section>
      ))}
    </main>
  );
}
