"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/motion";
import Ticker from "./sab/Ticker";
import { FoliaMarquee } from "./folia/Folia";
import { SystemWindow } from "./niv/SystemWindow";
import { Logo } from "./niv/Logo";
import { pt as niv } from "./niv/content";

const festas = ["festa-federal-fantasy", "festa-neon-white-party", "festa-ouro-loco", "festa-submundo-do-federal", "festa-baile-da-igrejinha"];

/* The System types its line, holds, and starts again */
function SystemLine() {
  const line = niv.hero.systemLine;
  const [n, setN] = useState(0);
  useEffect(() => {
    let i = 0;
    const id = setInterval(() => {
      i = (i + 1) % (line.length + 60);
      setN(Math.min(i, line.length));
    }, 45);
    return () => clearInterval(id);
  }, [line]);
  return (
    <p className="min-h-[3.2em] text-[clamp(0.7rem,1.05vw,0.95rem)] leading-snug text-[#e7ecf7]">
      {line.slice(0, n)}
      <span className="ml-0.5 inline-block h-[1em] w-[0.5em] translate-y-[0.15em] animate-pulse bg-[#5b8cff]" />
    </p>
  );
}

/** The opening: a sheet of paper with three openings cut into it. Behind each one a universe is running. */
export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current!;
    const stage = el.querySelector<HTMLElement>("[data-stage]")!;
    const plane = el.querySelector<HTMLElement>("[data-plane]")!;
    const svg = el.querySelector<SVGSVGElement>("[data-paper]")!;
    const slot = (k: string) => el.querySelector<HTMLElement>(`[data-slot="${k}"]`)!;
    const frame = el.querySelector<HTMLElement>("[data-hero-frame]")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* The holes are cut where the slots sit, so the layout lives in CSS */
    const rect = (k: string) => {
      const s = slot(k);
      return { x: s.offsetLeft, y: s.offsetTop, w: s.offsetWidth, h: s.offsetHeight };
    };
    const cut = () => {
      const W = stage.offsetWidth;
      const H = stage.offsetHeight;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const a = rect("sabbatai");
      const r = a.w / 2;
      const arch = `M${a.x},${a.y + a.h} L${a.x},${a.y + r} A${r},${r} 0 0 1 ${a.x + a.w},${a.y + r} L${a.x + a.w},${a.y + a.h} Z`;
      const c = rect("folia");
      const b = rect("niveling");
      const tilt = b.h * 0.16;
      const quad = `M${b.x},${b.y + tilt} L${b.x + b.w},${b.y} L${b.x + b.w},${b.y + b.h - tilt} L${b.x},${b.y + b.h} Z`;
      svg.querySelectorAll("[data-arch]").forEach((p) => p.setAttribute("d", arch));
      svg.querySelectorAll("[data-circle]").forEach((p) => {
        p.setAttribute("cx", String(c.x + c.w / 2));
        p.setAttribute("cy", String(c.y + c.h / 2));
        p.setAttribute("r", String(c.w / 2));
      });
      svg.querySelectorAll("[data-quad]").forEach((p) => p.setAttribute("d", quad));
      slot("niveling").style.clipPath = `polygon(0 ${tilt}px, 100% 0, 100% calc(100% - ${tilt}px), 0 100%)`;
      Object.assign(frame.style, { left: `${a.x + a.w * 0.15}px`, top: `${a.y + a.h * 0.3}px`, width: `${a.w * 0.7}px`, height: `${a.h * 0.5}px` });
    };
    cut();
    const ro = new ResizeObserver(cut);
    ro.observe(stage);

    const centre = (k: string) => {
      const a = rect(k);
      return `${a.x + a.w / 2}px ${a.y + a.h / 2}px`;
    };

    const ctx = gsap.context(() => {
      /* Opening: the cuts open one after another, and the name rises */
      const intro = gsap.timeline({ defaults: { ease: "expo.out" }, delay: 0.2 });
      intro
        .from("[data-hole]", { scale: 0, duration: 1.6, stagger: 0.14, transformOrigin: "50% 50%" }, 0)
        .from("[data-inner]", { scale: 1.35, duration: 2, stagger: 0.14 }, 0)
        .from("[data-name-line]", { yPercent: 110, duration: 1.4, stagger: 0.08 }, 0.5)
        .from("[data-hero-in]", { y: 16, opacity: 0, duration: 1.2, stagger: 0.06 }, 0.8);
      if (reduce) intro.progress(1);

      /* Depth: the paper, what is behind it and the name each move at their own distance */
      if (matchMedia("(pointer: fine)").matches && !reduce) {
        const layers = [
          { q: el.querySelectorAll<HTMLElement>("[data-plane]"), k: 10 },
          { q: el.querySelectorAll<HTMLElement>("[data-inner]"), k: -26 },
          { q: el.querySelectorAll<HTMLElement>("[data-hero-frame]"), k: -14 },
          { q: el.querySelectorAll<HTMLElement>("[data-front]"), k: 22 },
        ].map(({ q, k }) => ({
          k,
          x: [...q].map((n) => gsap.quickTo(n, "x", { duration: 1.1, ease: "power3.out" })),
          y: [...q].map((n) => gsap.quickTo(n, "y", { duration: 1.1, ease: "power3.out" })),
        }));
        const mv = (e: PointerEvent) => {
          const dx = e.clientX / innerWidth - 0.5;
          const dy = e.clientY / innerHeight - 0.5;
          layers.forEach((l) => {
            l.x.forEach((f) => f(dx * l.k));
            l.y.forEach((f) => f(dy * l.k));
          });
        };
        addEventListener("pointermove", mv, { passive: true });
        return () => removeEventListener("pointermove", mv);
      }
    }, el);

    /* Scrolling walks through the arch: the paper passes by, Sabbatai is all that is left */
    const scroll = gsap.context(() => {
      gsap
        .timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.7, invalidateOnRefresh: true } })
        .to("[data-front]", { scale: 1.25, opacity: 0, filter: "blur(10px)", duration: 0.3, ease: "power2.in" }, 0.08)
        /* the other two openings close as you pass them */
        .to("[data-hole-close]", { scale: 0, transformOrigin: "50% 50%", duration: 0.22, ease: "power2.in", stagger: 0.03 }, 0.1)
        .set("[data-slot='folia'], [data-slot='niveling']", { autoAlpha: 0 }, 0.34)
        .to(plane, { scale: 1.6, transformOrigin: () => centre("sabbatai"), duration: 0.6, ease: "power2.in" }, 0.1)
        .to("[data-arch-g]", { scale: 9, svgOrigin: () => centre("sabbatai").replaceAll("px", ""), duration: 0.5, ease: "power3.in" }, 0.2)
        .to(svg, { opacity: 0, duration: 0.08 }, 0.64)
        .to("[data-sab-label]", { opacity: 0, duration: 0.1 }, 0.1)
        .to(
          frame,
          {
            left: () => stage.offsetWidth * 0.25,
            top: () => stage.offsetHeight * 0.12,
            width: () => stage.offsetWidth * 0.5,
            height: () => stage.offsetHeight * 0.76,
            duration: 0.5,
            ease: "power2.inOut",
          },
          0.25,
        )
        .to({}, { duration: 0.2 }, 0.8);
    }, el);

    const fontsReady = document.fonts.ready.then(cut);
    void fontsReady;
    return () => {
      ro.disconnect();
      ctx.revert();
      scroll.revert();
    };
  }, []);

  const go = (sel: string, f: number) => () => {
    const z = document.querySelector<HTMLElement>(sel)!;
    scrollTo({ top: z.offsetTop + f * (z.offsetHeight - innerHeight), behavior: "smooth" });
  };

  return (
    <section ref={root} id="topo" data-t1 className="relative h-[260vh]">
      <div data-stage className="sticky top-0 h-svh min-h-[560px] overflow-hidden bg-[#0a0a0a] font-[family-name:var(--u-home)]">
        <h1 className="sr-only">Davi Machado, desenvolvedor criativo em Ouro Preto</h1>

        {/* the specimen's place: it starts in the arch and ends in the middle of the screen */}
        <div data-hero-frame data-specimen="ore" data-frame="frame-hero" className="pointer-events-none absolute">
          <div id="frame-hero" className="absolute inset-0" />
        </div>

        <div data-plane className="absolute inset-0">
          {/* 01 Sabbatai: the dark behind the arch is the stage's own */}
          <button type="button" aria-label="Entrar no universo Sabbatai" onClick={go("[data-t1]", 0.85)} data-slot="sabbatai" className="sb absolute left-[6%] top-[27%] h-[44%] w-[44%] md:left-[7%] md:top-[14%] md:h-[75%] md:w-[min(24vw,50vh)]">
            <span data-inner className="absolute inset-0 block">
              <span data-sab-label className="label absolute left-1/2 top-[22%] -translate-x-1/2 whitespace-nowrap text-[#f4f4f2]/60">Specimen 00 · Raw ore</span>
              <span data-sab-label className="absolute inset-x-0 bottom-0 block overflow-hidden text-[#f4f4f2]">
                <Ticker />
              </span>
            </span>
          </button>

          {/* 02 Federal Folia */}
          <button type="button" aria-label="Entrar no universo Federal Folia" onClick={go("[data-tf]", 0.3)} data-slot="folia" className="ff absolute right-[5%] top-[10%] aspect-square w-[40%] overflow-hidden bg-[#9030d8] md:left-[47%] md:right-auto md:top-[9%] md:w-[min(26vw,42vh)]">
            <span data-inner className="absolute -inset-[12%] block">
              <span className="absolute inset-0 flex justify-center gap-3 opacity-90">
                {[0, 1].map((col) => (
                  <span key={col} className={`flex w-[42%] flex-col gap-3 ${col ? "animate-[u-up_26s_linear_infinite]" : "animate-[u-down_30s_linear_infinite]"}`}>
                    {[...festas, ...festas].map((f, i) => (
                      <img key={i} src={`/u/folia/${f}.webp`} alt="" className="aspect-[4/5] w-full rounded-md object-cover" />
                    ))}
                  </span>
                ))}
              </span>
              <span className="absolute inset-x-[-10%] top-[58%] block -rotate-[9deg]">
                <FoliaMarquee />
              </span>
              <img src="/u/folia/logo-folia.png" alt="" className="u-wobble absolute left-1/2 top-[38%] w-[46%] -translate-x-1/2 -translate-y-1/2 drop-shadow-[4px_4px_0_#141414]" />
            </span>
          </button>

          {/* 03 Niveling */}
          <button type="button" aria-label="Entrar no universo Niveling" onClick={go("[data-tf]", 0.9)} data-slot="niveling" className="nv absolute left-[6%] right-[6%] top-[75%] h-[16%] overflow-hidden bg-[#05070d] md:left-[56%] md:right-[4%] md:top-[60%] md:h-[27%]">
            <span data-inner className="absolute -inset-[10%] block bg-[radial-gradient(70%_90%_at_30%_50%,rgba(91,140,255,.32),transparent_70%)]">
              <span className="absolute left-[14%] right-[14%] top-1/2 block -translate-y-1/2 text-left">
                <SystemWindow title={niv.ui.system} alert className="!p-[clamp(10px,1.4vw,20px)]">
                  <SystemLine />
                  <span className="mt-2 flex items-center gap-2 text-[10px] tracking-[0.12em] text-[#7b8db3]">
                    <Logo size={14} /> {niv.phones.status.questsDone.toUpperCase()}
                    <span className="relative ml-auto h-1 w-[30%] overflow-hidden rounded bg-[#5b8cff33]">
                      <span className="absolute inset-y-0 left-0 animate-[u-xp_6s_ease-in-out_infinite] bg-[#5b8cff]" />
                    </span>
                  </span>
                </SystemWindow>
              </span>
            </span>
          </button>

          {/* the paper, with its cuts; its own shadow falls into them */}
          <svg data-paper aria-hidden className="pointer-events-none absolute inset-0 h-full w-full [filter:drop-shadow(0_14px_22px_rgba(0,0,0,.45))]">
            <defs>
              <mask id="u-cuts" maskUnits="userSpaceOnUse">
                <rect x="-50%" y="-50%" width="200%" height="200%" fill="#fff" />
                <g data-hole data-arch-g>
                  <path data-arch fill="#000" />
                </g>
                <g data-hole data-hole-close>
                  <circle data-circle fill="#000" />
                </g>
                <g data-hole data-hole-close>
                  <path data-quad fill="#000" />
                </g>
              </mask>
              <filter id="u-grain">
                <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
                <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.55 0" />
              </filter>
            </defs>
            <g mask="url(#u-cuts)">
              <rect x="-50%" y="-50%" width="200%" height="200%" fill="#eeebe4" />
              <rect x="-50%" y="-50%" width="200%" height="200%" filter="url(#u-grain)" opacity="0.18" />
            </g>
          </svg>
        </div>

        {/* in front of the paper */}
        <div data-front className="pointer-events-none absolute inset-0 text-[#111]">
          <p data-hero-in className="absolute left-[55%] top-[40%] w-[38%] text-[0.85rem] leading-snug md:left-auto md:right-[4%] md:top-[12%] md:w-[min(22vw,20rem)] md:text-[0.95rem]">
            <span className="font-[600]">Desenvolvedor criativo</span> em Ouro Preto, MG.
            <span className="mt-3 hidden leading-snug opacity-70 md:block">Faço sites, aplicações e experiências interativas, cada uma com a cara de quem ela serve. Três delas estão abertas aqui.</span>
          </p>

          <h2 aria-hidden className="u-heroname absolute left-[6%] top-[8%] leading-[0.86] md:left-[33%] md:top-[37%]">
            <span className="block overflow-hidden">
              <span data-name-line className="block">Davi</span>
            </span>
            <span className="block overflow-hidden md:pl-[0.9em]">
              <span data-name-line className="block">Machado</span>
            </span>
          </h2>

          <span data-hero-in className="u-cap absolute left-[55%] top-[64%] md:left-[7%] md:top-[91%]">
            <b>01</b> Sabbatai <i>site em WebGL</i>
          </span>
          <span data-hero-in className="u-cap absolute right-[5%] top-[30%] text-right md:left-[calc(47%+min(26vw,42vh)+1rem)] md:right-auto md:top-[34%] md:text-left">
            <b>02</b> Federal Folia <i>landing de evento</i>
          </span>
          <span data-hero-in className="u-cap absolute left-[6%] top-[92%] md:left-[56%] md:top-[89%]">
            <b>03</b> Niveling <i>app Android, RPG de treino</i>
          </span>
          <span data-hero-in className="u-cap absolute bottom-[3%] right-[6%] max-md:hidden md:right-[4%]">
            Role para entrar ↓
          </span>
        </div>
      </div>
    </section>
  );
}
