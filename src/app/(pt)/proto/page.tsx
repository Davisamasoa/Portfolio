import Link from "next/link";
import { protoFonts } from "./fonts";

export const metadata = { title: "Protótipos · Altered Reality", robots: { index: false } };

const directions = [
  {
    href: "/proto/a",
    name: "A · Surrealismo fotográfico cinematográfico",
    idea: "Uma cópia impressa do retrato, em pé num campo arado sob céu fechado. A sombra que ela projeta é o nome. O cursor é o sol: gira a sombra e a cópia. O horizonte não se alinha dos dois lados, e ao longe há algo vermelho no campo.",
    type: "Archivo em larguras variáveis + IBM Plex Mono. Só sem serifa.",
    signature: "O desalinhamento: algo que deveria continuar (horizonte, linha, grade) não continua. Volta nos projetos como um corte que não fecha, e no fim o horizonte se alinha.",
    transition: "A câmera entra na cópia até o retrato ocupar metade da tela.",
  },
  {
    href: "/proto/b",
    name: "B · Editorial urbano e experimental",
    idea: "Cartaz claro. Uma rua à noite cortada em faixas verticais, cada uma escorregada da posição. O nome é tecido entre as faixas. A foto só se alinha vista de um ponto: a linha vermelha, onde o cursor precisa estar.",
    type: "Big Shoulders + Hanken Grotesk. Só sem serifa.",
    signature: "A faixa: a realidade cortada em tiras que deslizam. Na folha de contato, nos projetos e no laboratório, tudo se reorganiza em faixas.",
    transition: "As faixas se alinham, viram uma a uma e o verso de cada uma é o retrato.",
  },
  {
    href: "/proto/c",
    name: "C · Abstração digital integrada à fotografia",
    idea: "O retrato existe só como ausência: milhares de traços gerativos correm em volta da silhueta, como luz em longa exposição. O cursor tem gravidade e desvia o fluxo. Sem movimento, continua uma imagem.",
    type: "Familjen Grotesk + Space Mono. Só sem serifa.",
    signature: "O rastro: tudo deixa trilha. Imagens dos projetos entram desenhadas pelo mesmo campo de fluxo, e a navegação deixa rastro.",
    transition: "O fluxo se acalma, os traços passam a seguir os contornos e a abstração assenta na foto real.",
  },
];

const lab = [
  ["Tipografia com massa", "Letras com peso e colisão (física própria, sem biblioteca): o visitante derruba, empilha e arremessa palavras."],
  ["Tecido", "Uma imagem como tecido simulado (verlet). O cursor puxa, rasga e solta."],
  ["Reação e difusão", "Shader que faz padrões orgânicos crescerem sobre uma foto, como mancha que se espalha."],
  ["Quadro dentro do quadro", "Recursão espacial: uma galeria em que cada quadro contém a própria galeria, navegável em profundidade."],
  ["Slit-scan", "Cada coluna da imagem é um instante. Com permissão, usa a câmera do visitante."],
  ["Campo de fluxo", "O da direção C, com controles: densidade, gravidade, memória do rastro."],
];

export default function ProtoIndex() {
  return (
    <main className={`${protoFonts} min-h-svh bg-[#0b0c0b] px-6 py-16 text-[#ebe6da] md:px-12`}>
      <p className="font-[family-name:var(--font-geist-mono)] text-xs text-[#6e786f]">Altered Reality · três direções para o topo</p>
      <div className="mt-10 divide-y divide-[#2a2c29] border-y border-[#2a2c29]">
        {directions.map((d) => (
          <Link key={d.href} href={d.href} className="group grid grid-cols-12 gap-x-6 gap-y-3 py-10">
            <h2 className="col-span-12 text-2xl tracking-[-0.02em] group-hover:text-[#b5241c] md:col-span-4">{d.name} ↗</h2>
            <div className="col-span-12 space-y-3 text-[0.95rem] leading-relaxed text-[#bdb7aa] md:col-span-8">
              <p>{d.idea}</p>
              <p><span className="text-[#6e786f]">Tipos: </span>{d.type}</p>
              <p><span className="text-[#6e786f]">Assinatura: </span>{d.signature}</p>
              <p><span className="text-[#6e786f]">Transição para Percepção (role a página): </span>{d.transition}</p>
            </div>
          </Link>
        ))}
        <Link href="/proto/tipos" className="group grid grid-cols-12 gap-x-6 py-10">
          <h2 className="col-span-12 text-2xl tracking-[-0.02em] group-hover:text-[#b5241c] md:col-span-4">Espécime tipográfico ↗</h2>
          <p className="col-span-12 text-[0.95rem] text-[#bdb7aa] md:col-span-8">Sans editorial, grotesca contemporânea, condensada, sans com serifa editorial e uma experimental, com textos reais.</p>
        </Link>
      </div>

      <h2 className="mt-20 text-2xl tracking-[-0.02em]">Laboratório ampliado</h2>
      <p className="mt-3 max-w-[60ch] text-[0.95rem] text-[#bdb7aa]">Além da fotografia: física, geração, espaço e tipografia. Proposta de seis experimentos; escolhemos de três a quatro.</p>
      <ul className="mt-8 grid gap-x-10 gap-y-6 md:grid-cols-2">
        {lab.map(([t, d]) => (
          <li key={t}>
            <p className="font-[family-name:var(--font-geist-mono)] text-xs text-[#b5241c]">{t}</p>
            <p className="mt-1 text-[0.95rem] leading-relaxed text-[#bdb7aa]">{d}</p>
          </li>
        ))}
      </ul>
      <p className="mt-16 font-[family-name:var(--font-geist-mono)] text-xs text-[#6e786f]">
        O campo (A) e a rua (B) são fotos do Unsplash, de licença livre, até existirem fotos suas. O retrato é o seu.
      </p>
    </main>
  );
}
