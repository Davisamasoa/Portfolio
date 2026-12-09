"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/motion";
import Specimen from "./sab/Specimen";
import SabHero from "./sab/SabHero";
import "./sab/sabbatai.css";
import { FoliaHero, FoliaMarquee } from "./folia/Folia";
import "./folia/folia.css";
import { SystemWindow } from "./niv/SystemWindow";
import { StatusScreen } from "./niv/StatusScreen";
import { GateScreen } from "./niv/GateScreen";
import "./niv/niveling.css";

/* ------------------------------------------------------------------ data */

type Face = "sabbatai" | "folia" | "niveling";
type U = "home" | Face | "fim";

const projects: { face: Face; n: string; name: string; cat: string; href: string; site: string }[] = [
  { face: "sabbatai", n: "01", name: "Sabbatai", cat: "Site institucional em WebGL", href: "https://sabbatai.in", site: "sabbatai.in" },
  { face: "folia", n: "02", name: "Federal Folia", cat: "Landing page de evento", href: "https://www.federalfolia.com", site: "federalfolia.com" },
  { face: "niveling", n: "03", name: "Niveling", cat: "App Android, RPG de treino", href: "https://niveling.vercel.app", site: "niveling.vercel.app" },
];
const byFace = Object.fromEntries(projects.map((p) => [p.face, p])) as Record<Face, (typeof projects)[number]>;

export default function Universos({ fonts }: { fonts: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [face, setFace] = useState<Face | null>(null);
  const [u, setU] = useState<U>("home");
  const [sabPlay, setSabPlay] = useState(false);
  const [refused, setRefused] = useState(0);

  useEffect(() => {
    const el = root.current!;
    const html = document.documentElement;
    const fine = matchMedia("(pointer: fine)").matches;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const off: (() => void)[] = [];

    if (fine) {
      const cur = el.querySelector<HTMLElement>("[data-cursor]")!;
      const cx = gsap.quickTo(cur, "x", { duration: 0.25, ease: "power3.out" });
      const cy = gsap.quickTo(cur, "y", { duration: 0.25, ease: "power3.out" });
      const mv = (e: PointerEvent) => {
        cx(e.clientX);
        cy(e.clientY);
      };
      addEventListener("pointermove", mv, { passive: true });
      off.push(() => removeEventListener("pointermove", mv));
    }

    /* Which universe the page is in: nav, chapter and cursor follow. */
    const sab = el.querySelector<HTMLElement>("#sabbatai")!;
    const tf = el.querySelector<HTMLElement>("[data-tf]")!;
    const fim = el.querySelector<HTMLElement>("#fim")!;
    const top = (e: HTMLElement) => e.getBoundingClientRect().top;
    const past = (z: HTMLElement, f: number) => scrollY >= z.offsetTop + f * (z.offsetHeight - innerHeight);
    const decide = () => {
      const next: U =
        top(fim) < innerHeight * 0.5 ? "fim" : past(tf, 0.66) ? "niveling" : past(tf, 0.2) ? "folia" : top(sab) < innerHeight * 0.5 ? "sabbatai" : "home";
      if (html.dataset.u !== next) {
        html.dataset.u = next;
        setU(next);
      }
      if (next !== "home") setSabPlay(true);
    };
    decide();
    addEventListener("scroll", decide, { passive: true });
    off.push(() => removeEventListener("scroll", decide));

    const ctx = gsap.context(() => {
      const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
      intro.from("[data-home-in]", { y: 24, opacity: 0, duration: 1.2, stagger: 0.08 }, 1.6);
      if (reduce) intro.progress(1);

      /* Home -> Sabbatai happens in the particles themselves; the home UI just steps aside. */
      gsap.to("[data-home-ui]", { opacity: 0, y: -30, ease: "none", scrollTrigger: { trigger: "#topo", start: "top top", end: "45% top", scrub: true } });

      /* Sabbatai -> Folia -> Niveling, in one pinned stage. */
      const logo = el.querySelector<HTMLElement>("[data-t2-logo]")!;
      const spot = el.querySelector<HTMLElement>("[data-ff-spot]");
      const stage = logo.parentElement!;
      /* Measured against the stage, so it holds wherever the page is scrolled when it is computed */
      const target = () => {
        if (!spot) return { x: 0, y: -stage.offsetHeight * 0.36, scale: 0.35 };
        const b = spot.getBoundingClientRect();
        const st = stage.getBoundingClientRect();
        return { x: b.left - st.left + b.width / 2 - st.width / 2, y: b.top - st.top + b.height / 2 - st.height / 2, scale: b.width / logo.offsetWidth };
      };
      gsap
        .timeline({ scrollTrigger: { trigger: tf, start: "top top", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true } })
        /* a sticker lands on the specimen sheet, and the carnival bursts out from behind it */
        .fromTo(logo, { xPercent: -50, yPercent: -50, scale: 0, rotate: -28 }, { scale: 1, rotate: -6, duration: 0.08, ease: "back.out(2.2)" }, 0.02)
        .fromTo("[data-burst]", { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(75% at 50% 50%)", duration: 0.14, stagger: 0.035, ease: "power2.in" }, 0.08)
        .fromTo("[data-ff-layer]", { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(75% at 50% 50%)", duration: 0.14, ease: "power2.in" }, 0.2)
        .to(logo, { x: () => target().x, y: () => target().y, scale: () => target().scale, rotate: 0, duration: 0.1, ease: "power3.inOut" }, 0.3)
        .fromTo("[data-t2-bar]", { yPercent: -110 }, { yPercent: 0, duration: 0.05, ease: "back.out(1.6)" }, 0.34)
        .from("[data-ff-in]", { y: 40, opacity: 0, stagger: 0.015, duration: 0.06 }, 0.32)
        /* while the party holds, the scroll still moves it: the photo pushes in */
        .fromTo("[data-ff-photo]", { scale: 1 }, { scale: 1.14, duration: 0.4, ease: "none" }, 0.2)
        /* then it switches off like an old TV, and the System switches on */
        .to("[data-ff-all]", { scaleY: 0.006, filter: "brightness(3)", duration: 0.07, ease: "power3.in" }, 0.56)
        .to("[data-ff-all]", { scaleX: 0, duration: 0.04, ease: "power3.in" }, 0.63)
        .fromTo("[data-t3-sys]", { scaleY: 0.02, scaleX: 0.3, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 0.05, ease: "power2.out" }, 0.68)
        .to("[data-t3-sys]", { scaleY: 1, duration: 0.06, ease: "back.out(1.8)" }, 0.73)
        .fromTo("[data-type]", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.1, ease: "steps(32)" }, 0.79)
        .from("[data-sys-btn]", { y: 12, opacity: 0, stagger: 0.02, duration: 0.05 }, 0.9)
        .to({}, { duration: 0.05 }, 0.95);

      gsap.from("[data-phone]", { y: 80, opacity: 0, duration: 1, stagger: 0.15, ease: "expo.out", scrollTrigger: { trigger: "[data-phone]", start: "top 85%" } });
      gsap.from("[data-fim-in]", { y: 30, opacity: 0, duration: 1, stagger: 0.1, ease: "expo.out", scrollTrigger: { trigger: "#fim", start: "top 55%" } });
    }, el);
    /* Heights change once the display fonts arrive: measure again then */
    document.fonts.ready.then(() => ScrollTrigger.refresh());

    return () => {
      off.forEach((f) => f());
      delete html.dataset.u;
      ctx.revert();
    };
  }, []);

  const chapter = u === "home" || u === "fim" ? null : byFace[u];

  return (
    <div ref={root} className={`${fonts} u-root`}>
      <style>{css}</style>
      <div data-cursor aria-hidden className="u-cursor pointer-events-none fixed left-0 top-0 z-[100] hidden [@media(pointer:fine)]:block" />
      <Specimen />

      {/* Nav: on a project, it says which one, how far along, and where the real thing lives */}
      <header className="u-nav fixed inset-x-0 top-0 z-[80] grid grid-cols-[1fr_auto] items-center gap-2 gap-y-3 sm:grid-cols-[1fr_auto_1fr] whitespace-nowrap px-4 py-4 md:px-8">
        <a href="#topo" className="u-me justify-self-start text-sm">
          Davi Machado
        </a>
        <div className="u-chapter col-span-2 row-start-2 justify-self-center empty:hidden sm:col-span-1 sm:col-start-2 sm:row-start-1" aria-live="polite">
          {chapter && (
            <div key={chapter.face} className="u-chapter-in flex flex-col items-center gap-1.5">
              <span className="text-[0.7rem] opacity-70">
                Projeto {chapter.n} de 03 · <b className="font-[inherit]">{chapter.name}</b>
              </span>
              <span className="flex gap-1" aria-hidden>
                {projects.map((p) => (
                  <i key={p.face} className={`u-seg ${p.n <= chapter.n ? "on" : ""}`} />
                ))}
              </span>
            </div>
          )}
        </div>
        <nav className="flex items-center gap-1 justify-self-end text-sm">
          {chapter ? (
            <a href={chapter.href} target="_blank" rel="noreferrer" className="u-pill px-4 py-2">
              <span className="max-sm:hidden">Visitar {chapter.site} </span>
              <span className="sm:hidden">Visitar </span>↗
            </a>
          ) : (
            <a href="#projetos" className="u-pill px-4 py-2 max-sm:hidden">
              Projetos
            </a>
          )}
          <a href="mailto:davisamasoa@gmail.com" className="u-pill px-4 py-2 max-sm:hidden">
            Contato
          </a>
        </nav>
      </header>

      {/* ============================== HOME: the name is the first specimen */}
      <section id="topo" className="u-hero relative h-svh min-h-[600px] overflow-hidden" data-face={face ?? undefined}>
        <h1 className="sr-only">Davi Machado, desenvolvedor criativo</h1>
        <div data-specimen="name" data-frame="frame-name" className="absolute inset-x-0 top-[44%] mx-auto aspect-[2.4] w-[min(90vw,980px)] -translate-y-1/2">
          <div id="frame-name" className="absolute inset-0" />
        </div>

        <div data-home-ui className="relative flex h-full flex-col justify-between px-5 pb-6 pt-20 md:px-8">
          <p data-home-in className="max-w-[24rem] text-[1rem] leading-snug opacity-80">
            Desenvolvedor criativo em Ouro Preto. Faço sites, aplicações e experiências interativas, cada uma com a cara de quem ela serve.
          </p>

          <div>
            <div data-home-in className="mb-4 flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
              <p className="text-[clamp(1.4rem,2.6vw,2.2rem)] font-[700] leading-none tracking-[-0.02em]">Três projetos, três universos.</p>
              <p className="text-[0.85rem] opacity-60">Role para entrar em cada um, ou escolha ↓</p>
            </div>
            <ul id="projetos" aria-label="Projetos" className="grid border-t border-current/20 md:grid-cols-3 md:gap-x-8" onPointerLeave={() => setFace(null)}>
              {projects.map((p) => (
                <li key={p.face} data-home-in className="border-b border-current/20">
                  <a
                    href={`#${p.face}`}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setFace(p.face)}
                    onFocus={() => setFace(p.face)}
                    onBlur={() => setFace(null)}
                    className="group flex items-baseline gap-4 py-3"
                  >
                    <span className="text-[0.75rem] tabular-nums opacity-50">{p.n}</span>
                    <span className="text-[1.05rem] font-[600]">{p.name}</span>
                    <span className="ml-auto truncate text-[0.8rem] opacity-60">
                      {p.cat} <span className="inline-block transition-transform group-hover:translate-y-0.5">↓</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ============================== 01 SABBATAI */}
      <div id="sabbatai" className="sb">
        <SabHero play={sabPlay} />
      </div>

      {/* ============================== 02 FEDERAL FOLIA, then the System */}
      <section id="folia" data-tf className="relative h-[340vh]">
        <div data-specimen="ore" className="nv sticky top-0 grid h-svh place-items-center overflow-hidden bg-[#05070d]">
          <div className="nv-glow pointer-events-none absolute inset-0" />

          <div data-ff-all className="ff absolute inset-0 bg-[#0a0a0a]">
            {["#ff30a8", "#fabf0a", "#48d800", "#ff7818"].map((c) => (
              <div key={c} data-burst className="absolute inset-0" style={{ background: c, clipPath: "circle(0% at 50% 50%)" }} />
            ))}
            <div data-ff-layer className="absolute inset-0" style={{ clipPath: "circle(0% at 50% 50%)" }}>
              <FoliaHero />
            </div>
            <div data-t2-bar className="absolute inset-x-0 top-0 z-10">
              <FoliaMarquee />
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img data-t2-logo src="/u/folia/logo-folia.png" alt="Federal Folia" className="pointer-events-none absolute left-1/2 top-1/2 z-20 w-[min(70vw,440px)] drop-shadow-[6px_6px_0_#141414]" style={{ transform: "scale(0)" }} />
          </div>

          <div data-t3-sys className="relative w-[min(30rem,calc(100vw-2.5rem))] opacity-0">
            <SystemWindow title="SISTEMA" alert>
              <p data-type className="system-line glow px-2 py-3 text-center">
                {refused === 0
                  ? "Você foi escolhido(a) pelo Sistema. Deseja se tornar um Jogador?"
                  : refused === 1
                    ? "O Sistema não aceita recusas. Deseja se tornar um Jogador?"
                    : "Recusa registrada no Bestiário. Deseja se tornar um Jogador?"}
              </p>
              <hr className="rule" />
              <div className="grid grid-cols-2 gap-3">
                <button data-sys-btn type="button" onClick={() => setRefused((r) => r + 1)} className="btn ghost">
                  Recusar
                </button>
                <button data-sys-btn type="button" onClick={() => document.getElementById("niveling")?.scrollIntoView({ behavior: "smooth" })} className="btn">
                  Aceitar
                </button>
              </div>
            </SystemWindow>
          </div>
        </div>
      </section>

      {/* ============================== 03 NIVELING */}
      <section id="niveling" data-specimen="ore" className="nv nv-page relative flex min-h-svh items-center overflow-x-clip">
        <div className="nv-glow pointer-events-none absolute inset-0" />
        <div className="nv-hero relative w-full">
          <div className="container nv-hero-grid">
            <div className="nv-copy">
              <span className="eyebrow">LEVEL UP IN REAL LIFE</span>
              <h2 className="nv-h1">Seu treino agora tem um Sistema.</h2>
              <p className="nv-lede">O Niveling transforma a academia num RPG: cada treino é um portal, cada exercício é um monstro, cada série te deixa mais forte, no jogo e na vida real.</p>
            </div>
            <div className="nv-phones">
              <div data-phone className="nv-first">
                <StatusScreen />
              </div>
              <div data-phone className="nv-second">
                <GateScreen />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================== FIM: the particles find the name again */}
      <section id="fim" className="relative flex min-h-svh flex-col justify-between overflow-hidden bg-[#0a0a0a] px-5 pb-6 pt-24 font-[family-name:var(--u-home)] text-[#f4f4f2] md:px-8">
        <p data-fim-in className="text-[clamp(1.4rem,2.6vw,2.2rem)] font-[700] leading-none tracking-[-0.02em]">
          Três projetos, três universos. <span className="opacity-40">O próximo pode ser o seu.</span>
        </p>
        <div data-specimen="name" data-frame="frame-end" className="mx-auto aspect-[2.4] w-[min(80vw,820px)]">
          <div id="frame-end" className="h-full w-full" />
        </div>
        <div data-fim-in className="flex flex-wrap items-end justify-between gap-6 border-t border-current/20 pt-5">
          <a href="mailto:davisamasoa@gmail.com" className="rounded-full bg-[#f4f4f2] px-6 py-3 text-[0.95rem] font-[600] text-[#0a0a0a] transition-transform hover:-translate-y-0.5">
            Vamos conversar ↗
          </a>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[0.85rem] opacity-70">
            {projects.map((p) => (
              <li key={p.face}>
                <a href={p.href} target="_blank" rel="noreferrer" className="hover:underline">
                  {p.site} ↗
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

const css = `
.u-root { background: #0a0a0a; }
@media (pointer: fine) { .u-root, .u-root a, .u-root button { cursor: none; } }

/* Home: ink, like the specimen sheet; pointing at a project dresses it */
.u-hero { background: #0a0a0a; color: #f4f4f2; font-family: var(--u-home); transition: background-color .5s ease, color .5s ease; }
.u-hero[data-face="sabbatai"] { background: #f4f4f2; color: #0a0a0a; }
.u-hero[data-face="folia"] { background: #9030d8; color: #f2e9be; }
.u-hero[data-face="niveling"] { background: #05070d; color: #e7ecf7; background-image: radial-gradient(90% 60% at 50% 0%, rgba(91,140,255,.28), transparent 70%); }

/* Niveling page: the real layout classes and hero */
.nv .container { width: 100%; max-width: 1120px; margin-inline: auto; padding-inline: clamp(16px, 4vw, 32px); }
.nv .system-line { font-family: var(--u-chakra); font-weight: 600; font-size: 15px; }
.nv-glow { background: radial-gradient(90% 50% at 50% 0%, rgba(91,140,255,.12), transparent 70%); }
.nv-page { background: #05070d; color: #e7ecf7; font-family: var(--u-inter); }
.nv-hero { padding-block: 96px 48px; }
.nv-hero-grid { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr); gap: clamp(32px, 6vw, 72px); align-items: center; }
.nv-copy { display: grid; gap: 20px; align-content: center; justify-items: start; }
.nv-h1 { font-family: var(--u-chakra); font-weight: 700; line-height: 1.05; font-size: clamp(36px, 6vw, 64px); max-width: 14ch; text-shadow: 0 0 24px rgba(91,140,255,.35); }
.nv-lede { color: #7c8aa8; font-size: clamp(16px, 2vw, 19px); max-width: 52ch; }
.nv-phones { display: flex; justify-content: center; align-items: flex-start; isolation: isolate; }
.nv-first { position: relative; z-index: 1; }
.nv-second { margin-top: 80px; margin-left: -60px; position: relative; z-index: 0; opacity: .9; }
@media (max-width: 960px) { .nv-hero-grid { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 640px) { .nv-second { display: none; } }

/* Chrome per universe */
.u-nav { font-family: var(--u-home); color: #f4f4f2; transition: color .4s, top .4s; }
.u-pill { border-radius: 999px; background: #8882; transition: background .4s, border-radius .4s, box-shadow .4s, color .4s; }
.u-seg { display: block; width: 22px; height: 2px; background: currentColor; opacity: .25; transition: opacity .4s; }
.u-seg.on { opacity: 1; }
@keyframes u-chapter-in { from { opacity: 0; transform: translateY(-10px); } }
.u-chapter-in { animation: u-chapter-in .6s cubic-bezier(.2,1,.3,1); }
html[data-u="home"] .u-nav:has(+ section .u-hero[data-face="sabbatai"]) { color: #0a0a0a; }
html[data-u="sabbatai"] .u-nav { color: #f4f4f2; mix-blend-mode: difference; font-family: var(--u-sabsans); font-weight: 300; }
html[data-u="sabbatai"] .u-me { font-size: 1.35rem; letter-spacing: -.03em; }
html[data-u="sabbatai"] .u-pill, html[data-u="sabbatai"] .u-chapter { font-family: var(--u-plex); font-size: 11px; text-transform: uppercase; letter-spacing: .06em; }
html[data-u="sabbatai"] .u-pill { border-radius: 0; background: transparent; box-shadow: inset 0 0 0 1px currentColor; }
html[data-u="folia"] .u-nav { top: 44px; color: #141414; font-family: var(--u-archivo); font-weight: 800; font-stretch: 125%; text-transform: uppercase; font-size: .8rem; }
html[data-u="folia"] .u-me, html[data-u="folia"] .u-pill, html[data-u="folia"] .u-chapter { border-radius: 999px; background: #fabf0a; padding: .5rem 1rem; box-shadow: 0 0 0 2.5px #141414, 3px 3px 0 2.5px #141414; }
html[data-u="folia"] .u-me, html[data-u="folia"] .u-chapter { background: #f2e9be; }
html[data-u="folia"] .u-chapter .opacity-70 { opacity: 1; }
@media (max-width: 639px) { html[data-u="folia"] .u-nav { font-size: .62rem; } html[data-u="folia"] .u-me, html[data-u="folia"] .u-pill, html[data-u="folia"] .u-chapter { padding: .4rem .7rem; } }
html[data-u="niveling"] .u-nav { color: #e7ecf7; font-family: var(--u-chakra); text-transform: uppercase; letter-spacing: .1em; }
html[data-u="niveling"] .u-pill { border-radius: 0; background: rgba(91,140,255,.08); box-shadow: inset 0 0 0 1px rgba(91,140,255,.7), 0 0 10px rgba(91,140,255,.3); }
html[data-u="niveling"] .u-seg { background: #5b8cff; box-shadow: 0 0 6px #5b8cff; }
@media (max-width: 639px) { .u-me { font-size: .8rem !important; } .u-chapter span:first-child { font-size: .6rem; } }

/* Cursor */
.u-cursor { width: 10px; height: 10px; margin: -5px 0 0 -5px; border-radius: 50%; background: #f4f4f2; border: 0 solid transparent; mix-blend-mode: difference; transition: width .3s, height .3s, margin .3s, border-radius .3s, background-color .3s, box-shadow .3s; }
html[data-u="sabbatai"] .u-cursor { width: 22px; height: 22px; margin: -11px 0 0 -11px; border-radius: 0; background: linear-gradient(#f4f4f2, #f4f4f2) center / 100% 1px no-repeat, linear-gradient(#f4f4f2, #f4f4f2) center / 1px 100% no-repeat; }
html[data-u="folia"] .u-cursor { width: 20px; height: 20px; margin: -10px 0 0 -10px; background: #ff3060; border: 2.5px solid #141414; box-shadow: 3px 3px 0 #141414; mix-blend-mode: normal; }
html[data-u="niveling"] .u-cursor { width: 22px; height: 22px; margin: -11px 0 0 -11px; border-radius: 0; background: transparent; border: 1.5px solid #5b8cff; box-shadow: 0 0 10px #5b8cffaa; mix-blend-mode: normal; }
`;
