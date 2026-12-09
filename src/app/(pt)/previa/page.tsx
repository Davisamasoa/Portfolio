import Image from "next/image";
import { Host_Grotesk, Martian_Mono } from "next/font/google";

// Temporary preview of the new look. Not linked anywhere.

const sans = Host_Grotesk({ subsets: ["latin"], weight: ["300", "400"] });
const mono = Martian_Mono({ subsets: ["latin"], weight: ["300", "400"], variable: "--mono" });

export const metadata = { title: "Prévia de visual", robots: { index: false } };

const work = ["Federal Folia", "Sabbatai", "GEB", "Agência Passus"];

export default function Previa() {
  return (
    <main className={`${sans.className} ${mono.variable} min-h-svh bg-[#0d0e10] font-light text-[#ecebe6] antialiased`}>
      <header className="mx-auto flex h-20 max-w-[1440px] items-center justify-between px-5 md:px-10">
        <span className="text-[17px] font-normal tracking-[-0.01em]">Davi Machado</span>
        <nav className="flex items-center gap-8 text-[15px] text-white/60">
          <span className="hidden md:inline">Trabalhos</span>
          <span className="hidden md:inline">Serviços</span>
          <span className="hidden md:inline">Sobre</span>
          <Button small>Iniciar um projeto</Button>
        </nav>
      </header>

      <section className="mx-auto flex max-w-[1440px] flex-col justify-between gap-14 px-5 pb-8 pt-10 md:min-h-[calc(100svh-9rem)] md:px-10 md:pt-16">
        <h1 className="max-w-[15ch] text-[clamp(2.9rem,8.2vw,8.6rem)] leading-[0.94] tracking-[-0.045em]">
          Sites e aplicações web para marcas que exigem sofisticação.
        </h1>

        <div className="grid gap-8 md:grid-cols-12 md:items-end md:gap-10">
          <div className="flex items-end gap-5 md:col-span-6">
            <div className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden rounded-xl md:w-32">
              <Image
                src="/portrait.webp"
                alt="Retrato de Davi Machado"
                fill
                priority
                sizes="8rem"
                className="object-cover object-[60%_30%]"
              />
            </div>
            <p className="max-w-[36ch] text-[16px] leading-[1.5] text-white/70 md:text-[18px]">
              Desenvolvedor web em Ouro Preto, MG. Transformo layouts e ideias em sites rápidos, bem construídos e fiéis à
              identidade da sua marca.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 md:col-span-6 md:justify-end">
            <Button>Iniciar um projeto</Button>
            <Button ghost>Ver trabalhos</Button>
          </div>
        </div>
      </section>

      {/* Status bar: the page's state, the thread the deconstruction story pulls on. */}
      <div className="border-t border-white/10">
        <div className="mx-auto grid max-w-[1440px] gap-y-2 px-5 py-4 font-[family-name:var(--mono)] text-[11px] text-white/50 md:grid-cols-12 md:px-10">
          <span className="flex items-center gap-2 text-white/80 md:col-span-3">
            <span className="relative flex size-1.5">
              <span className="absolute inset-0 animate-ping rounded-full bg-[#5fd38d] opacity-60 motion-reduce:hidden" />
              <span className="relative size-1.5 rounded-full bg-[#5fd38d]" />
            </span>
            No ar, aceitando projetos
          </span>
          <span className="md:col-span-3">20°23′S 43°30′W</span>
          <span className="flex flex-wrap gap-x-5 md:col-span-6 md:justify-end">
            {work.map((name) => (
              <span key={name}>{name}</span>
            ))}
          </span>
        </div>
      </div>
    </main>
  );
}

function Button({ children, small, ghost }: { children: React.ReactNode; small?: boolean; ghost?: boolean }) {
  return (
    <a
      className={`inline-flex items-center rounded-full font-normal transition-transform active:scale-[0.97] ${
        small ? "h-9 px-4 text-[14px]" : "h-12 px-6 text-[16px]"
      } ${ghost ? "border border-white/20 text-[#ecebe6]" : "bg-[#ecebe6] text-[#0d0e10]"}`}
    >
      {children}
    </a>
  );
}
