import { protoFonts } from "../fonts";

const pairs = [
  {
    name: "Sans editorial · Hanken Grotesk + IBM Plex Mono",
    note: "Calma, legível, com proporções de livro. Dá autoridade sem chamar atenção: a imagem fala, a letra acompanha.",
    display: "font-[family-name:var(--f-hanken)] font-[300] tracking-[-0.045em]",
    body: "font-[family-name:var(--f-hanken)]",
    mono: "font-[family-name:var(--f-plex)]",
  },
  {
    name: "Grotesca contemporânea · Familjen Grotesk + Space Mono",
    note: "Desenho irregular, um pouco estranho, mais humano. Usada na direção C: contrasta com a precisão do código gerativo.",
    display: "font-[family-name:var(--f-familjen)] font-[500] tracking-[-0.055em]",
    body: "font-[family-name:var(--f-familjen)]",
    mono: "font-[family-name:var(--f-spacemono)]",
  },
  {
    name: "Condensada · Big Shoulders + Hanken Grotesk",
    note: "Letra de placa e cartaz de rua. Em escala grande vira imagem e aguenta ser cortada. Usada na direção B.",
    display: "font-[family-name:var(--f-shoulders)] font-[800] uppercase tracking-[-0.01em]",
    body: "font-[family-name:var(--f-hanken)]",
    mono: "font-[family-name:var(--f-hanken)] uppercase tracking-[0.12em]",
  },
  {
    name: "Sans + serifa editorial · Gloock + Hanken Grotesk",
    note: "Serifa de alto contraste só nos títulos, com papel claro: o momento de pausa, como um título de capítulo. O texto corrido segue sem serifa.",
    display: "font-[family-name:var(--f-gloock)] tracking-[-0.025em]",
    body: "font-[family-name:var(--f-hanken)]",
    mono: "font-[family-name:var(--f-plex)]",
  },
  {
    name: "Experimental · Archivo em larguras variáveis + IBM Plex Mono",
    note: "Uma família só, de 62% a 125% de largura, letra a letra. A palavra parece vista por uma lente que distorce. Usada na direção A, em versão contida.",
    display: "font-[family-name:var(--f-archivo)] font-[800] uppercase tracking-[-0.01em]",
    body: "font-[family-name:var(--f-archivo)] [font-stretch:90%]",
    mono: "font-[family-name:var(--f-plex)]",
    exp: true,
  },
];

const widths = [62, 80, 110, 125, 70, 62, 125, 95, 75, 125, 88, 62];
function Warped({ text }: { text: string }) {
  return (
    <>
      {[...text].map((c, i) => (
        <span key={i} style={{ fontStretch: `${widths[i % widths.length]}%` }}>
          {c}
        </span>
      ))}
    </>
  );
}

export default function Tipos() {
  return (
    <main className={`${protoFonts} min-h-svh bg-[#0b0c0b] px-6 py-16 text-[#ebe6da] md:px-12`}>
      <p className="font-[family-name:var(--f-plex)] text-xs text-[#6e786f]">Espécime tipográfico · cinco categorias · os mesmos textos reais em todas</p>
      {pairs.map((p, i) => (
        <section key={p.name} className="grid grid-cols-12 gap-x-6 gap-y-6 border-t border-[#2a2c29] py-14 first-of-type:mt-10">
          <div className="col-span-12 md:col-span-3">
            <p className="font-[family-name:var(--f-plex)] text-xs text-[#b5241c]">{String.fromCharCode(49 + i)}</p>
            <h2 className="mt-2 text-sm">{p.name}</h2>
            <p className="mt-3 max-w-[34ch] text-sm leading-relaxed text-[#8b938a]">{p.note}</p>
          </div>
          <div className="col-span-12 md:col-span-9">
            <p className={`${p.display} text-[clamp(3rem,9vw,8.5rem)] leading-[0.88]`}>{p.exp ? <Warped text="Davi Machado" /> : "Davi Machado"}</p>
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
