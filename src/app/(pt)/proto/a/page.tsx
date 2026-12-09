"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/motion";
import { FIELD, about, protoFonts } from "../fonts";

/**
 * A: cinematic photographic surrealism.
 * A print of the portrait stands on an empty ploughed field. The shadow it
 * casts is the name; the pointer is the sun. The horizon breaks behind the
 * print. Far away, something red lies on the field.
 * Scrolling: the sun climbs, the horizon mends, the camera walks into the print.
 */
function Clock() {
  const [t, setT] = useState("");
  useEffect(() => {
    const f = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
    const tick = () => setT(f.format(new Date()));
    tick();
    const id = setInterval(tick, 20000);
    return () => clearInterval(id);
  }, []);
  return <>{t}</>;
}

const grade = "grayscale(0.85) sepia(0.15) hue-rotate(40deg) contrast(1.02) brightness(0.5) blur(0.6px)";

export default function ProtoA() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    const q = (s: string) => el.querySelector<HTMLElement>(s)!;
    const shadow = q("[data-shadow]");
    const print = q("[data-print]");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      gsap.set(shadow, { skewX: -52, scaleY: 0.34 });
      // Entrance: the exposure comes up, then the sun rises and the shadow grows.
      const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
      intro
        .from("[data-field]", { opacity: 0, duration: 2.4, ease: "power2.inOut" })
        .from([print, "[data-contact]"], { opacity: 0, y: 14, duration: 1.4 }, 0.9)
        .from(shadow, { scaleY: 0, duration: 2.4, ease: "expo.out" }, 1.4)
        .from("[data-red]", { opacity: 0, duration: 1.2 }, 2.4)
        .from("[data-line] > *", { yPercent: 110, duration: 1.1, stagger: 0.08 }, 1.8)
        .from("[data-copy] header, header[data-copy]", { opacity: 0, duration: 1 }, 2);
      if (reduce) intro.progress(1);

      // Scroll: the sun climbs, the horizon mends, the camera walks into the print.
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 1 } });
      tl.to(shadow, { scaleY: 0.04, opacity: 0, duration: 0.45 }, 0)
        .to("[data-right]", { y: 0, duration: 0.45 }, 0)
        .to("[data-copy]", { opacity: 0, duration: 0.2 }, 0)
        .to(["[data-red]", "[data-contact]"], { opacity: 0, duration: 0.3 }, 0.1)
        .to(print, { left: "0vw", top: "0vh", width: "50vw", height: "100vh", padding: 0, rotateY: 0, duration: 1, ease: "power2.inOut" }, 0.35)
        .to("[data-field]", { scale: 1.35, opacity: 0.12, duration: 1, ease: "power2.in" }, 0.35)
        .from("[data-intro] > *", { opacity: 0, y: 30, stagger: 0.06, duration: 0.3 }, 1.15);
    }, el);

    // The pointer is the sun: it swings the shadow and turns the print a little.
    const skew = gsap.quickTo(shadow, "skewX", { duration: 1.4, ease: "power3.out" });
    const turn = gsap.quickTo(print, "rotateY", { duration: 1.4, ease: "power3.out" });
    const drift = gsap.quickTo(q("[data-field-wrap]"), "x", { duration: 2, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      const x = e.clientX / innerWidth - 0.5;
      skew(-52 - x * 46);
      turn(x * -8);
      drift(x * -18);
    };
    addEventListener("pointermove", move);
    return () => {
      removeEventListener("pointermove", move);
      ctx.revert();
    };
  }, []);

  const field = (cls: string, pos: string) => (
    <div className={`absolute inset-y-0 bg-cover ${cls}`} style={{ backgroundImage: `url(${FIELD})`, backgroundPosition: pos, filter: grade }} />
  );

  return (
    <main className={`${protoFonts} bg-[#070807] text-[#ebe6da]`}>
      <div ref={root} className="relative h-[330vh]">
        <div className="sticky top-0 h-svh overflow-hidden [perspective:1400px]">
          {/* The field, split behind the print: the right half sits lower. */}
          <div data-field className="absolute inset-0">
            <div data-field-wrap className="absolute inset-[-3%]">
              <div className="absolute inset-y-0 left-0 w-[47%] overflow-hidden">{field("left-0 w-[212.8%]", "50% 62%")}</div>
              <div data-right className="absolute inset-y-0 right-0 w-[53%] translate-y-[2.6vh] overflow-hidden">{field("right-0 w-[188.7%]", "50% 62%")}</div>
            </div>
            <div className="absolute inset-0 bg-[linear-gradient(180deg,#070807_0%,rgba(7,8,7,0.5)_22%,transparent_44%,rgba(7,8,7,0.25)_62%,rgba(7,8,7,0.8)_100%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_30%_40%,transparent_40%,rgba(5,6,5,0.85)_100%)]" />
            <div className="proto-grain absolute inset-0 opacity-[0.1] mix-blend-overlay" />
          </div>

          {/* Something red, far away on the field. */}
          <div data-red aria-hidden className="absolute left-[78%] top-[49%] h-[0.7vh] w-[2.6vw] bg-[#9e1f17] [transform:skewX(-58deg)] shadow-[0_2px_4px_rgba(0,0,0,0.6)]" />

          {/* The shadow is the name. */}
          <div
            data-shadow
            aria-hidden
            className="absolute left-[24.4vw] top-[78vh] origin-top-left whitespace-nowrap font-[family-name:var(--f-archivo)] text-[7.2vw] font-[800] uppercase leading-[0.78] text-black opacity-100 blur-[1px] [font-stretch:125%]"
          >
            Davi Machado
          </div>

          <div data-contact aria-hidden className="absolute left-[23.6vw] top-[calc(78vh-0.8vh)] h-[1.6vh] w-[18vw] rounded-[50%] bg-black/80 blur-[6px]" />
          <figure
            data-print
            className="absolute left-[24vw] top-[calc(78vh-21.25vw)] h-[21.25vw] w-[17vw] bg-[#e4dfd2] p-[0.65vw] shadow-[18px_10px_40px_-12px_rgba(0,0,0,0.7)]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/portrait.webp" alt="Retrato de Davi Machado" className="h-full w-full object-cover [filter:grayscale(1)_contrast(1.2)_brightness(0.88)]" />
          </figure>

          <header data-copy className="absolute inset-x-0 top-0 grid grid-cols-12 items-baseline px-8 pt-7 text-[0.72rem]">
            <span className="col-span-4 font-[family-name:var(--f-archivo)] text-[0.8rem] font-[650] uppercase tracking-[0.14em] [font-stretch:125%]">
              Davi Machado
            </span>
            <span className="col-span-4 font-[family-name:var(--f-plex)] text-[#9aa198]">
              Ouro Preto, MG · <Clock />
            </span>
            <nav className="col-span-4 flex justify-end gap-8 font-[family-name:var(--f-plex)] text-[#9aa198]">
              <a href="#" className="hover:text-[#ebe6da]">Trabalhos</a>
              <a href="#" className="hover:text-[#ebe6da]">Lab</a>
              <a href="#" className="hover:text-[#ebe6da]">Contato</a>
            </nav>
          </header>

          <div data-copy className="absolute left-8 top-[17vh]">
            <p data-line className="overflow-hidden font-[family-name:var(--f-archivo)] text-[clamp(1.6rem,2.7vw,2.7rem)] font-[300] leading-[1.04] tracking-[-0.02em] [font-stretch:80%]">
              <span className="block">Desenvolvedor criativo.</span>
            </p>
            <p data-line className="overflow-hidden font-[family-name:var(--f-archivo)] text-[clamp(1.6rem,2.7vw,2.7rem)] font-[300] leading-[1.04] tracking-[-0.02em] text-[#9aa198] [font-stretch:80%]">
              <span className="block">Sites, aplicações e experiências interativas.</span>
            </p>
          </div>

          {/* Personal presentation: the camera has walked into the print. */}
          <div data-intro className="absolute inset-y-0 right-0 flex w-1/2 flex-col justify-center gap-10 px-[5vw]">
            <p className="font-[family-name:var(--f-plex)] text-[0.72rem] text-[#c0362b]">Quem faz</p>
            <p className="max-w-[28ch] font-[family-name:var(--f-archivo)] text-[clamp(1.4rem,2vw,2rem)] font-[300] leading-[1.18] [font-stretch:88%]">{about.bio}</p>
            <dl className="grid max-w-[44ch] grid-cols-[auto_1fr] gap-x-8 gap-y-2 font-[family-name:var(--f-plex)] text-[0.75rem]">
              {about.facts.map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-[#7d857b]">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <ul className="max-w-[44ch] font-[family-name:var(--f-archivo)] text-[0.85rem] font-[500] uppercase tracking-[0.1em] [font-stretch:118%]">
              {about.makes.map((m) => (
                <li key={m} className="border-t border-[#ebe6da]/15 py-2.5">{m}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </main>
  );
}
