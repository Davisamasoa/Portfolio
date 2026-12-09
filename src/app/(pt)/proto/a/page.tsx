"use client";

import { useEffect, useRef } from "react";
import { protoFonts } from "../fonts";
import { gsap, ScrollTrigger } from "@/lib/motion";

/**
 * A: cinematic photographic surrealism.
 * A printed portrait stands in an empty space. Its shadow on the floor is the
 * name, and the pointer is the light. The horizon does not line up on either
 * side of the print. Scrolling pushes the camera into the print.
 */
export default function ProtoA() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    const print = el.querySelector<HTMLElement>("[data-print]")!;
    const shadow = el.querySelector<HTMLElement>("[data-shadow]")!;

    const skew = gsap.quickTo(shadow, "skewX", { duration: 1.2, ease: "power3.out" });
    const turn = gsap.quickTo(print, "rotateY", { duration: 1.2, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      const x = e.clientX / innerWidth - 0.5;
      skew(-48 - x * 50);
      turn(x * -10);
    };
    addEventListener("pointermove", move);

    const ctx = gsap.context(() => {
      gsap.set(shadow, { skewX: -48 });
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.8 },
      });
      tl.to("[data-hz-right]", { y: () => innerHeight * 0.015, duration: 0.5 }, 0)
        .to(shadow, { opacity: 0, x: 120, duration: 0.5 }, 0)
        .to("[data-copy]", { opacity: 0, y: -20, duration: 0.3 }, 0)
        .to(print, { left: 0, bottom: 0, width: innerWidth * 0.5, height: innerHeight, padding: 0, rotateY: 0, duration: 1, ease: "power2.inOut" }, 0.35)
        .to("[data-world]", { opacity: 0, duration: 0.6 }, 0.5)
        .fromTo("[data-next]", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4 }, 1.15);
    }, el);

    return () => {
      removeEventListener("pointermove", move);
      ctx.revert();
      ScrollTrigger.refresh();
    };
  }, []);

  return (
    <main className={`${protoFonts} bg-[#090a09] text-[#ebe6da]`}>
      <div ref={root} className="relative h-[320vh]">
        <div className="sticky top-0 h-svh overflow-hidden [perspective:1400px]">
          <div data-world className="absolute inset-0">
            <div className="absolute inset-0 bg-[radial-gradient(90%_80%_at_24%_0%,#3c433d_0%,#171a17_52%,#0a0b0a_100%)]" />
            <div className="absolute inset-x-0 bottom-0 h-[38%] bg-[linear-gradient(#4a504a,#262a26_45%,#121412)]" />
            <div className="absolute left-0 top-[62%] h-px w-[35vw] bg-[#ebe6da]/25" />
            <div data-hz-right className="absolute right-0 top-[60.4%] h-px w-[48vw] bg-[#b5241c]" />
            <div className="proto-grain absolute inset-0 opacity-[0.07]" />
          </div>

          <div
            data-shadow
            aria-hidden
            className="absolute left-[35vw] top-[62%] origin-top-left scale-y-[0.42] whitespace-nowrap font-[family-name:var(--f-archivo)] text-[9.5vw] font-[800] uppercase leading-[0.8] text-[#070807]/90 blur-[1.2px] [font-stretch:125%]"
          >
            Davi Machado
          </div>

          <div
            data-print
            className="absolute bottom-[38%] left-[35vw] h-[calc(17vw*1.25)] w-[17vw] bg-[#e6e1d5] p-[0.7vw] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/portrait.webp" alt="Retrato de Davi Machado" className="h-full w-full object-cover [filter:grayscale(1)_contrast(1.15)_brightness(0.85)]" />
          </div>

          <header data-copy className="absolute inset-x-0 top-0 flex justify-between px-8 pt-7 text-[0.8rem]">
            <span className="font-[family-name:var(--f-archivo)] font-[600] uppercase tracking-[0.08em] [font-stretch:125%]">Davi Machado</span>
            <nav className="flex gap-8 font-[family-name:var(--f-plex)] text-[#8b938a]">
              <span>Trabalhos</span>
              <span>Lab</span>
              <span>Contato</span>
            </nav>
          </header>

          <div data-copy className="absolute bottom-8 left-8 max-w-[30ch]">
            <p className="font-[family-name:var(--f-plex)] text-[0.75rem] text-[#8b938a]">Desenvolvedor criativo</p>
            <p className="mt-2 font-[family-name:var(--f-archivo)] text-[1.15rem] leading-snug [font-stretch:92%]">
              Sites, aplicações e experiências interativas, do código ao último detalhe de movimento.
            </p>
          </div>
          <p data-copy className="absolute bottom-8 right-8 font-[family-name:var(--f-plex)] text-[0.75rem] text-[#8b938a]">
            Mova o cursor: ele é a luz
          </p>

          <div data-next className="absolute inset-y-0 right-0 flex w-1/2 flex-col justify-center px-[6vw] opacity-0">
            <p className="font-[family-name:var(--f-plex)] text-[0.75rem] text-[#b5241c]">Percepção</p>
            <p className="mt-6 max-w-[24ch] font-[family-name:var(--f-archivo)] text-[clamp(1.6rem,2.6vw,2.6rem)] leading-[1.08] [font-stretch:88%]">
              Estudo Ciência da Computação na UFOP e programo desde 2021. Cuido de tudo, da estrutura do código ao último detalhe de movimento.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
