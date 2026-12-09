"use client";

import { useEffect, useRef } from "react";
import { about, protoFonts } from "../fonts";
import { gsap } from "@/lib/motion";
import { STREET } from "../fonts";

const N = 9;
// How far each strip is shifted out of place (in % of the photo height).
const OFFSETS = [-14, 9, -5, 20, -17, 6, -10, 16, -8];

/**
 * B: urban, experimental editorial.
 * A night street cut into vertical strips, each one slipped out of place.
 * The name is woven through the strips. The photo lines up from a single
 * point of view only: the red rule. Scrolling lines it up, then each strip
 * turns over and becomes the portrait.
 */
export default function ProtoB() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    const strips = gsap.utils.toArray<HTMLElement>("[data-strip]", el);
    const shift = strips.map((s) => gsap.quickTo(s, "yPercent", { duration: 1.1, ease: "power3.out" }));
    let aligned = 0;
    const move = (e: PointerEvent) => {
      const d = Math.min(1, Math.abs(e.clientX / innerWidth - 0.5) * 2.2);
      shift.forEach((q, i) => q(OFFSETS[i] * Math.max(d, aligned)));
    };
    strips.forEach((s, i) => gsap.set(s, { yPercent: OFFSETS[i] }));
    addEventListener("pointermove", move);

    const ctx = gsap.context(() => {
      // Entrance: strips are pasted up one by one, alternating top and bottom, then the name is woven in.
      const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
      intro
        .from("[data-turn]", { scaleY: 0, transformOrigin: (i: number) => (i % 2 ? "50% 100%" : "50% 0%"), duration: 1.3, stagger: { each: 0.07, from: "center" } }, 0.2)
        .from("[data-type] span, [data-weave] span", { yPercent: 100, opacity: 0, duration: 1.2, stagger: 0.1 }, 0.9)
        .from("[data-copy]", { clipPath: "inset(0% 0% 100% 0%)", duration: 1, ease: "power3.inOut" }, 1.4);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) intro.progress(1);

      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.8 } });
      tl.to(strips, { yPercent: 0, duration: 0.4, ease: "power2.out" }, 0)
        .to("[data-type]", { xPercent: -12, opacity: 0, duration: 0.5 }, 0.1)
        .to("[data-copy]", { opacity: 0, duration: 0.2 }, 0)
        .to("[data-turn]", { rotateY: 180, duration: 0.5, stagger: 0.05, ease: "power2.inOut" }, 0.45)
        .to(strips, { yPercent: (i) => OFFSETS[i] * 0.25, duration: 0.4 }, 1.0)
        .fromTo("[data-next]", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3 }, 1.15);
      aligned = 0;
    }, el);

    return () => {
      removeEventListener("pointermove", move);
      ctx.revert();
    };
  }, []);

  const face = (img: string, i: number, filter: string) => (
    <div
      className="absolute inset-0 [backface-visibility:hidden]"
      style={{
        backgroundImage: `url(${img})`,
        backgroundSize: `${N * 100}% 100%`,
        backgroundPosition: `${(i / (N - 1)) * 100}% 50%`,
        filter,
      }}
    />
  );

  return (
    <main className={`${protoFonts} bg-[#e9e4d8] text-[#0c0c0b]`}>
      <div ref={root} className="relative h-[320vh]">
        <div className="sticky top-0 h-svh overflow-hidden">
          <header data-copy className="absolute inset-x-0 top-0 z-30 grid grid-cols-12 gap-x-4 px-8 pt-6 font-[family-name:var(--f-hanken)] text-[0.7rem] uppercase tracking-[0.12em]">
            <span className="col-span-3">Davi Machado</span>
            <span className="col-span-3 text-[#5f675f]">Desenvolvedor criativo</span>
            <nav className="col-span-6 flex justify-end gap-8">
              <span>Trabalhos</span>
              <span>Lab</span>
              <span>Contato</span>
            </nav>
          </header>

          {/* The photograph, in strips that slipped out of place */}
          <div className="absolute bottom-[8vh] left-[30vw] top-[12vh] z-[15] w-[62vw] [perspective:1600px]">
            <div className="flex h-full w-full">
              {Array.from({ length: N }, (_, i) => (
                <div key={i} data-strip className="relative h-full flex-1 [perspective:1600px]">
                  <div data-turn className="absolute inset-0 [transform-style:preserve-3d]">
                    {face(STREET, i, "grayscale(1) contrast(0.9) brightness(1.7)")}
                    <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                      {face("/portrait.webp", i, "grayscale(1) contrast(1.1)")}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          <div
              data-type
              aria-hidden
              className="pointer-events-none absolute left-[-26vw] top-[2vh] z-20 font-[family-name:var(--f-shoulders)] text-[31vh] font-[900] uppercase leading-[0.8] tracking-[-0.01em] text-[#e9e4d8]"
              style={{
                maskImage: `repeating-linear-gradient(90deg, #000 0 calc(62vw / ${N}), transparent calc(62vw / ${N}) calc(62vw / ${N} * 2))`,
                maskPosition: "26vw 0",
                WebkitMaskImage: `repeating-linear-gradient(90deg, #000 0 calc(62vw / ${N}), transparent calc(62vw / ${N}) calc(62vw / ${N} * 2))`,
                WebkitMaskPosition: "26vw 0",
              }}
            >
              <span className="block">Davi</span>
              <span className="block">Machado</span>
            </div>
          </div>

          {/* The single point from which the street lines up */}
          <div data-copy className="absolute bottom-0 left-1/2 top-0 z-20 w-px bg-[#b5241c]" />

          {/* The name, woven: under every strip, then over every other one */}
          <div data-type aria-label="Davi Machado" className="pointer-events-none absolute left-[4vw] top-[14vh] z-10 font-[family-name:var(--f-shoulders)] text-[31vh] font-[900] uppercase leading-[0.8] tracking-[-0.01em]">
            <span aria-hidden className="block">Davi</span>
            <span aria-hidden className="block">Machado</span>
          </div>


          <p data-copy className="absolute bottom-8 left-8 z-30 max-w-[24ch] font-[family-name:var(--f-hanken)] text-[1.05rem] leading-snug">
            Desenvolvedor criativo. Sites, aplicações e experiências interativas.
          </p>

          <div data-next className="absolute bottom-[8vh] left-8 top-[12vh] z-30 flex w-[23vw] flex-col justify-between opacity-0">
            <p className="font-[family-name:var(--f-shoulders)] text-[2.6rem] font-[800] uppercase leading-[0.9]">Quem<br />faz</p>
            <div>
              <p className="font-[family-name:var(--f-hanken)] text-[1.12rem] leading-[1.32]">{about.bio}</p>
              <dl className="mt-8 border-t border-black/80 font-[family-name:var(--f-hanken)] text-[0.72rem] uppercase tracking-[0.08em]">
                {about.facts.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 border-b border-black/15 py-2">
                    <dt className="text-[#6b6a63]">{k}</dt>
                    <dd className="text-right">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
