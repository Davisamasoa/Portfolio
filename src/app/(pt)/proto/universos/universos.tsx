"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/motion";
import Specimen from "./sab/Specimen";
import SabHero from "./sab/SabHero";
import SabApproach from "./sab/SabApproach";
import "./sab/sabbatai.css";
import { FoliaBody, FoliaHero, FoliaMarquee } from "./folia/Folia";
import "./folia/folia.css";
import { SystemWindow } from "./niv/SystemWindow";
import { StatusScreen } from "./niv/StatusScreen";
import { GateScreen } from "./niv/GateScreen";
import "./niv/niveling.css";

/* ------------------------------------------------------------------ data */

type Face = "sabbatai" | "folia" | "niveling";

const projects: { face: Face; name: string; cat: string }[] = [
  { face: "sabbatai", name: "Sabbatai", cat: "Site institucional, WebGL" },
  { face: "folia", name: "Federal Folia", cat: "Landing page de evento" },
  { face: "niveling", name: "Niveling", cat: "App Android, RPG de treino" },
];
const faces = projects.map((p) => p.face);

const schedule = [
  { day: "Sexta", data: "05/02", festa: "Ouro Loco", bg: "#ff30a8", img: "/u/folia/festa-ouro-loco.webp" },
  { day: "Sábado", data: "06/02", festa: "Federal Fantasy", bg: "#48d800", img: "/u/folia/festa-federal-fantasy.webp" },
  { day: "Domingo", data: "07/02", festa: "Baile da Igrejinha", bg: "#9030d8", img: "/u/folia/festa-baile-da-igrejinha.webp" },
  { day: "Segunda", data: "08/02", festa: "Submundo do Federal", bg: "#ff7818", img: "/u/folia/festa-submundo-do-federal.webp" },
  { day: "Terça", data: "09/02", festa: "Neon White Party", bg: "#ff3060", img: "/u/folia/festa-neon-white-party.webp" },
];

const steps = [
  { n: "01", title: "Desperte", text: "Responda o Sistema: objetivo, equipamento, dias e tempo. Ele monta o seu plano da semana e define a sua classe: Guerreiro, Colosso, Assassino ou Monge." },
  { n: "02", title: "Entre na dungeon", text: "O treino do dia é um portal. Cada exercício é um monstro com nome próprio, e o último é o chefe. Registre as séries, derrote todos e feche o portal." },
  { n: "03", title: "Suba de rank", text: "Ganhe XP e ouro, evolua Força, Resistência e Disciplina, e suba do Rank E ao Rank S. Cada rank libera um capítulo das Crônicas." },
  { n: "04", title: "Descubra o Sistema", text: "As funções aparecem quando passam a fazer sentido: o Bestiário no primeiro monstro, as Ligas no primeiro treino, o Chefe pessoal no primeiro recorde. O que ainda está bloqueado diz como liberar." },
];

/* The specimen gathers from dust as the hero gives way: only this wrapper re-renders on scroll. */
function GatheringSpecimen() {
  const [g, setG] = useState(0);
  useEffect(() => {
    const zone = document.querySelector<HTMLElement>("[data-t1]")!;
    const on = () => {
      const p = (scrollY - zone.offsetTop) / (zone.offsetHeight - innerHeight);
      const next = Math.round(Math.max(0, Math.min(1, (p - 0.25) / 0.6)) * 200) / 200;
      setG((v) => (v === next ? v : next));
    };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  return (
    <div data-spec className="opacity-0">
      <Specimen gather={g} />
    </div>
  );
}

export default function Universos({ fonts }: { fonts: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [face, setFace] = useState<Face | null>(null);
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

    /* Which universe the page is in: nav and cursor follow. */
    const [t1, t2, t3] = ["[data-t1]", "[data-t2]", "[data-t3]"].map((s) => el.querySelector<HTMLElement>(s)!);
    const past = (z: HTMLElement, f: number) => scrollY >= z.offsetTop + f * (z.offsetHeight - innerHeight);
    const decide = () => {
      const u = past(t3, 0.45) ? "niveling" : past(t2, 0.55) ? "folia" : past(t1, 0.45) ? "sabbatai" : "home";
      if (html.dataset.u !== u) html.dataset.u = u;
      if (u !== "home") setSabPlay(true);
    };
    decide();
    addEventListener("scroll", decide, { passive: true });
    off.push(() => removeEventListener("scroll", decide));

    const ctx = gsap.context(() => {
      const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
      intro
        .from("[data-l]", { yPercent: 105, duration: 1.2, stagger: 0.03 }, 0.1)
        .from("[data-row]", { yPercent: 100, opacity: 0, duration: 0.9, stagger: 0.05 }, 0.5)
        .from("[data-hero-ui]", { opacity: 0, duration: 0.8 }, 0.8);
      if (reduce) intro.progress(1);

      const pin = (trigger: HTMLElement) => ({ scrollTrigger: { trigger, start: "top top", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true } });

      /* 1. Home -> Sabbatai: the name turns to dust, the dust gathers into ore. */
      gsap
        .timeline(pin(t1))
        .to("[data-ink]", { opacity: 1, duration: 0.3, ease: "none" }, 0)
        .to("[data-row], [data-hero-ui]", { opacity: 0, y: -20, duration: 0.15 }, 0)
        .to(
          "[data-l]",
          { x: () => gsap.utils.random(-160, 160), y: () => gsap.utils.random(-220, 120), rotate: () => gsap.utils.random(-50, 50), opacity: 0, filter: "blur(6px)", duration: 0.35, stagger: { each: 0.012, from: "random" }, ease: "power2.in" },
          0.05,
        )
        .to("[data-spec]", { opacity: 1, duration: 0.2, ease: "none" }, 0.2)
        .fromTo("[data-corner]", { scale: 3, opacity: 0 }, { scale: 1, opacity: 0.6, duration: 0.25, stagger: 0.03, ease: "expo.out" }, 0.45)
        .fromTo("[data-t1-label]", { opacity: 0 }, { opacity: 0.5, duration: 0.15, stagger: 0.04 }, 0.6);

      /* 2. Sabbatai -> Federal Folia: a sticker lands on the specimen sheet, and the carnival bursts out from behind it. */
      const logo = el.querySelector<HTMLElement>("[data-t2-logo]")!;
      const spot = el.querySelector<HTMLElement>("[data-ff-spot]");
      const target = () => {
        if (!spot) return { x: 0, y: -innerHeight * 0.36, scale: 0.35 };
        const b = spot.getBoundingClientRect();
        return { x: b.left + b.width / 2 - innerWidth / 2, y: b.top + b.height / 2 - innerHeight / 2, scale: b.width / logo.offsetWidth };
      };
      gsap
        .timeline(pin(t2))
        .to("[data-spec]", { opacity: 0, duration: 0.08, ease: "none" }, 0)
        .fromTo(logo, { scale: 0, rotate: -28 }, { scale: 1, rotate: -6, duration: 0.14, ease: "back.out(2.2)" }, 0.06)
        .fromTo("[data-burst]", { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(75% at 50% 50%)", duration: 0.3, stagger: 0.07, ease: "power2.in" }, 0.22)
        .fromTo("[data-ff-layer]", { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(75% at 50% 50%)", duration: 0.3, ease: "power2.in" }, 0.5)
        .to(logo, { x: () => target().x, y: () => target().y, scale: () => target().scale, rotate: 0, duration: 0.2, ease: "power3.inOut" }, 0.72)
        .fromTo("[data-t2-bar]", { yPercent: -110 }, { yPercent: 0, duration: 0.1, ease: "back.out(1.6)" }, 0.8)
        .from("[data-ff-in]", { y: 40, opacity: 0, stagger: 0.03, duration: 0.12 }, 0.78);

      gsap.from("[data-ff-pop]", { scale: 0, rotate: -12, duration: 0.6, stagger: 0.1, ease: "back.out(2.4)", scrollTrigger: { trigger: "[data-ff-pop]", start: "top 85%" } });
      gsap.from("[data-ff-card]", { y: 60, rotate: (i) => (i ? 3 : -3), opacity: 0, duration: 0.7, stagger: 0.12, ease: "back.out(1.5)", scrollTrigger: { trigger: "[data-ff-card]", start: "top 85%" } });

      /* 3. Federal Folia -> Niveling: the party switches off like an old TV, and the System switches on. */
      gsap
        .timeline(pin(t3))
        .from("[data-t3-sticker]", { y: 80, rotate: (i) => gsap.utils.wrap([-8, 6, -4, 9, -6], i), opacity: 0, stagger: 0.03, duration: 0.15, ease: "back.out(1.8)" }, 0)
        .to("[data-t3-party]", { scaleY: 0.006, filter: "brightness(3)", duration: 0.12, ease: "power3.in" }, 0.3)
        .to("[data-t3-party]", { scaleX: 0, duration: 0.07, ease: "power3.in" }, 0.42)
        .fromTo("[data-t3-sys]", { scaleY: 0.02, scaleX: 0.3, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 0.1, ease: "power2.out" }, 0.55)
        .to("[data-t3-sys]", { scaleY: 1, duration: 0.12, ease: "back.out(1.8)" }, 0.65)
        .fromTo("[data-type]", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.2, ease: "steps(32)" }, 0.78)
        .from("[data-sys-btn]", { y: 12, opacity: 0, stagger: 0.04, duration: 0.08 }, 0.92);

      gsap.from("[data-step]", { scaleY: 0.04, opacity: 0, duration: 0.55, stagger: 0.1, ease: "back.out(1.4)", scrollTrigger: { trigger: "[data-step]", start: "top 85%" } });
      gsap.from("[data-phone]", { y: 80, opacity: 0, duration: 1, stagger: 0.15, ease: "expo.out", scrollTrigger: { trigger: "[data-phone]", start: "top 85%" } });
    }, el);

    return () => {
      off.forEach((f) => f());
      delete html.dataset.u;
      ctx.revert();
    };
  }, []);

  /* The name: each letter you touch puts on another project's clothes. */
  const touch = (e: React.PointerEvent<HTMLSpanElement>) => {
    const l = e.currentTarget;
    const now = l.dataset.face as Face | undefined;
    l.dataset.face = faces[(faces.indexOf(now ?? "niveling") + 1) % faces.length];
    clearTimeout(Number(l.dataset.t));
    l.dataset.t = String(window.setTimeout(() => delete l.dataset.face, 1800));
  };

  return (
    <div ref={root} className={`${fonts} u-root`}>
      <style>{css}</style>
      <div data-cursor aria-hidden className="u-cursor pointer-events-none fixed left-0 top-0 z-[100] hidden [@media(pointer:fine)]:block" />
      <GatheringSpecimen />

      <header className="u-nav fixed inset-x-0 top-0 z-[80] flex items-center justify-between gap-2 whitespace-nowrap px-4 py-4 md:px-8">
        <a href="#topo" className="u-me text-sm">
          Davi Machado
        </a>
        <nav className="flex items-center gap-1 text-sm">
          <a href="#projetos" className="u-pill px-4 py-2 max-sm:hidden">
            Projetos
          </a>
          <a href="mailto:davisamasoa@gmail.com" className="u-pill px-4 py-2">
            Contato
          </a>
        </nav>
      </header>

      {/* ============================== HOME, then the dust */}
      <section id="topo" data-t1 className="relative h-[240vh]">
        <div className="u-hero sticky top-0 h-svh overflow-hidden" data-face={face ?? undefined}>
          <div data-ink className="pointer-events-none absolute inset-0 bg-[#0a0a0a] opacity-0" />
          <div className="absolute inset-0 flex flex-col justify-between px-5 pb-6 pt-20 md:px-8">
            <p data-hero-ui className="max-w-[22rem] text-[1rem] leading-snug">
              Desenvolvedor criativo em Ouro Preto. Faço sites, aplicações e experiências interativas, cada uma com a cara de quem ela serve.
            </p>

            <h1 aria-label="Davi Machado" className="u-name -ml-[0.04em] select-none text-[clamp(4.6rem,15.5vw,16rem)] leading-[0.82] tracking-[-0.045em] max-md:text-[23vw]">
              {["Davi", "Machado"].map((w) => (
                <span key={w} aria-hidden className="block pb-[0.05em]">
                  {[...w].map((c, i) => (
                    <span key={i} data-l onPointerEnter={touch} className="l inline-block">
                      {c}
                    </span>
                  ))}
                </span>
              ))}
            </h1>

            <ul id="projetos" aria-label="Projetos" className="grid gap-x-8 border-t border-current/20 md:grid-cols-3" onPointerLeave={() => setFace(null)}>
              {projects.map((p) => (
                <li key={p.face} className="overflow-hidden border-b border-current/20">
                  <a
                    data-row
                    href={`#${p.face}`}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setFace(p.face)}
                    onFocus={() => setFace(p.face)}
                    onBlur={() => setFace(null)}
                    className="group flex items-baseline justify-between gap-4 py-3"
                  >
                    <span className="text-[1.05rem] font-[600]">{p.name}</span>
                    <span className="truncate text-[0.8rem] opacity-60">
                      {p.cat} <span className="inline-block transition-transform group-hover:translate-y-0.5">↓</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* The viewer the dust gathers in */}
          <div data-specimen="ore" data-frame="frame-t1" className="pointer-events-none absolute inset-x-5 bottom-[18%] top-[18%] text-[#f4f4f2] md:inset-x-[22%]">
            <div id="frame-t1" className="absolute inset-0" />
            {["left-0 top-0 border-l border-t", "right-0 top-0 border-r border-t", "bottom-0 left-0 border-b border-l", "bottom-0 right-0 border-b border-r"].map((c) => (
              <span key={c} data-corner className={`absolute size-3 border-current opacity-0 ${c}`} />
            ))}
            <span data-t1-label className="sb-label absolute left-4 top-3 opacity-0">Specimen 00</span>
            <span data-t1-label className="sb-label absolute right-4 top-3 opacity-0">Raw ore</span>
            <span data-t1-label className="sb-label absolute bottom-3 left-4 opacity-0">Commodity advisory</span>
            <span data-t1-label className="sb-label absolute bottom-3 right-4 opacity-0">Sabbatai</span>
          </div>
        </div>
      </section>

      {/* ============================== SABBATAI */}
      <div id="sabbatai" className="sb">
        <SabHero play={sabPlay} />
        <SabApproach />
        <section className="bg-[#0a0a0a] px-5 pb-28 pt-20 text-[#f4f4f2] min-[640px]:px-8 min-[1024px]:px-12">
          <div className="grid gap-10 border-t border-[rgba(244,244,242,0.16)] pt-8 min-[1024px]:grid-cols-[1.1fr_1fr]">
            <p className="text-[clamp(2rem,4vw,3.4rem)] font-light leading-[1.02] tracking-[-0.035em]">
              Uma nuvem de partículas em WebGL que vira minério, ouro, petróleo e café conforme o scroll. <span className="text-[#f4f4f2]/40">Design e desenvolvimento do site institucional.</span>
            </p>
            <div className="flex flex-col justify-end gap-6">
              <p className="label text-[#f4f4f2]/60">Next.js · TypeScript · Three.js · GLSL</p>
              <a href="https://sabbatai.in" target="_blank" rel="noreferrer" className="label inline-flex w-fit items-center gap-4 bg-[#f4f4f2] px-5 py-4 text-[#0a0a0a]">
                Visitar sabbatai.in <span aria-hidden>↗</span>
              </a>
            </div>
          </div>
        </section>
      </div>

      {/* ============================== the sticker lands */}
      <section data-t2 className="ff relative h-[260vh]">
        <div className="sticky top-0 h-svh overflow-hidden bg-[#0a0a0a]">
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
          <img data-t2-logo src="/u/folia/logo-folia.png" alt="Federal Folia" className="pointer-events-none absolute left-[calc(50%-min(35vw,220px))] top-[calc(50%-min(23.8vw,150px))] z-20 w-[min(70vw,440px)] drop-shadow-[6px_6px_0_#141414]" style={{ scale: 0 }} />
        </div>
      </section>

      {/* ============================== FEDERAL FOLIA */}
      <div id="folia" className="ff">
        <FoliaBody />
      </div>

      {/* ============================== the party switches off, the System switches on */}
      <section data-t3 className="relative h-[260vh]">
        <div className="nv sticky top-0 grid h-svh place-items-center overflow-hidden bg-[#05070d]">
          <div className="nv-glow pointer-events-none absolute inset-0" />
          <div data-t3-party className="ff absolute inset-0 flex flex-col items-center justify-center gap-8 bg-[#f2e9be] px-5 text-[#141414]">
            <p className="display text-center text-[clamp(2.5rem,7vw,5.5rem)]">
              Cinco dias, <span className="text-[#ff3060]">cinco festas</span>
            </p>
            <ul className="flex max-w-5xl flex-wrap justify-center gap-4">
              {schedule.map((s) => (
                <li key={s.festa} data-t3-sticker className="sticker flex items-center gap-3 rounded-full py-1.5 pl-1.5 pr-5" style={{ background: s.bg }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.img} alt="" className="size-12 rounded-full border-2 border-[#141414] object-cover" />
                  <span>
                    <span className="display-wide block text-[10px]">
                      {s.day} {s.data}
                    </span>
                    <span className="display block text-2xl">{s.festa}</span>
                  </span>
                </li>
              ))}
            </ul>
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

      {/* ============================== NIVELING */}
      <div id="niveling" className="nv nv-page relative overflow-x-clip">
        <div className="nv-glow pointer-events-none absolute inset-0" />
        <section className="nv-hero relative">
          <div className="container nv-hero-grid">
            <div className="nv-copy">
              <span className="eyebrow">LEVEL UP IN REAL LIFE</span>
              <h2 className="nv-h1">Seu treino agora tem um Sistema.</h2>
              <p className="nv-lede">O Niveling transforma a academia num RPG: cada treino é um portal, cada exercício é um monstro, cada série te deixa mais forte, no jogo e na vida real.</p>
              <div className="flex flex-wrap gap-3">
                <a className="btn" href="https://niveling.vercel.app" target="_blank" rel="noreferrer">
                  Visitar o site
                </a>
                <a className="btn ghost" href="#como-funciona">
                  Como funciona
                </a>
              </div>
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
        </section>

        <section id="como-funciona" className="section relative">
          <div className="container">
            <div className="section-head">
              <span className="eyebrow">Como funciona</span>
              <h2>Quatro passos. Nenhum atalho.</h2>
              <p>O Sistema cuida do plano e da contagem. Você só precisa aparecer e treinar.</p>
            </div>
            <ol className="nv-steps">
              {steps.map((s) => (
                <li key={s.n} data-step>
                  <SystemWindow className="nv-step">
                    <span className="nv-n glow">{s.n}</span>
                    <h3>{s.title}</h3>
                    <p>{s.text}</p>
                  </SystemWindow>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="section relative !pt-0">
          <div className="container">
            <SystemWindow title="ARQUIVO DO SISTEMA">
              <div className="grid gap-6 p-2 md:grid-cols-[1.4fr_1fr] md:items-end">
                <div>
                  <p className="label">Jogador responsável</p>
                  <p className="mt-2 font-[family-name:var(--u-chakra)] text-2xl font-[700]">Davi Machado</p>
                  <p className="mt-3 max-w-[56ch] text-[#7c8aa8]">App Android de treino em React Native, com o site no mesmo Sistema visual: produto, design e desenvolvimento.</p>
                  <p className="label mt-4">React Native · Expo · TypeScript · Astro</p>
                </div>
                <div className="flex flex-wrap gap-3 md:justify-end">
                  <a className="btn" href="mailto:davisamasoa@gmail.com">
                    Falar comigo
                  </a>
                </div>
              </div>
            </SystemWindow>
          </div>
        </section>
      </div>
    </div>
  );
}

const css = `
.u-root { background: #eeebe4; }
@media (pointer: fine) { .u-root, .u-root a, .u-root button { cursor: none; } }

/* Home: the hero becomes whichever project you point at */
.u-hero { background: #eeebe4; color: #111; font-family: var(--u-home); transition: background-color .45s ease, color .45s ease; }
.u-hero[data-face="sabbatai"] { background: #0a0a0a; color: #f4f4f2; }
.u-hero[data-face="folia"] { background: #9030d8; color: #f2e9be; }
.u-hero[data-face="niveling"] { background: #05070d; color: #e7ecf7; }

/* A face can dress one letter, or the whole name */
.u-name .l { font-family: var(--u-home); font-weight: 700; font-variation-settings: 'wdth' 80, 'opsz' 96; transition: color .3s; }
.u-hero[data-face="sabbatai"] .l, .l[data-face="sabbatai"] { font-family: var(--u-sabsans); font-weight: 300; font-variation-settings: normal; }
.u-hero[data-face="folia"] .l, .l[data-face="folia"] { font-family: var(--u-archivo); font-weight: 900; font-stretch: 62%; font-variation-settings: "wght" 900, "wdth" 62; text-transform: uppercase; color: #fabf0a; text-shadow: .04em .04em 0 #141414; }
.u-hero[data-face="niveling"] .l, .l[data-face="niveling"] { font-family: var(--u-chakra); text-transform: uppercase; color: #5b8cff; text-shadow: 0 0 24px #5b8cff88; }
.l[data-face="sabbatai"] { color: #8c8c8c; }
.u-hero[data-face="sabbatai"] .l { color: #f4f4f2; }
.u-hero[data-face="niveling"] .l { color: #e7ecf7; }

.sb-label { font-family: var(--u-plex); font-size: 11px; text-transform: uppercase; letter-spacing: .06em; line-height: 1; }

/* Niveling page: the real layout classes and hero */
.nv .container { width: 100%; max-width: 1120px; margin-inline: auto; padding-inline: clamp(16px, 4vw, 32px); }
.nv .section { padding-block: clamp(64px, 10vw, 112px); }
.nv .section-head { display: grid; gap: 12px; margin-bottom: clamp(32px, 5vw, 48px); max-width: 62ch; }
.nv .section-head h2 { font-family: var(--u-chakra); font-weight: 700; line-height: 1.1; font-size: clamp(28px, 4vw, 42px); }
.nv .section-head p { color: #7c8aa8; font-size: 17px; }
.nv .system-line { font-family: var(--u-chakra); font-weight: 600; font-size: 15px; }
.nv-glow { background: radial-gradient(90% 50% at 50% 0%, rgba(91,140,255,.12), transparent 70%); }
.nv-page { background: #05070d; color: #e7ecf7; font-family: var(--u-inter); }
.nv-hero { padding-block: clamp(96px, 10vw, 128px) clamp(56px, 8vw, 96px); }
.nv-hero-grid { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr); gap: clamp(32px, 6vw, 72px); align-items: center; }
.nv-copy { display: grid; gap: 20px; align-content: center; justify-items: start; }
.nv-h1 { font-family: var(--u-chakra); font-weight: 700; line-height: 1.05; font-size: clamp(36px, 6vw, 64px); max-width: 14ch; text-shadow: 0 0 24px rgba(91,140,255,.35); }
.nv-lede { color: #7c8aa8; font-size: clamp(16px, 2vw, 19px); max-width: 52ch; }
.nv-phones { display: flex; justify-content: center; align-items: flex-start; isolation: isolate; }
.nv-first { position: relative; z-index: 1; }
.nv-second { margin-top: 80px; margin-left: -60px; position: relative; z-index: 0; opacity: .9; }
.nv-steps { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 24px; }
.nv .nv-step { height: 100%; display: grid; gap: 10px; align-content: start; padding: 24px; }
.nv-step h3 { font-family: var(--u-chakra); font-weight: 700; font-size: 20px; }
.nv-step p { color: #7c8aa8; font-size: 15px; }
.nv-n { font-family: var(--u-chakra); font-weight: 700; font-size: 40px; line-height: 1; color: #fff; }
@media (max-width: 960px) { .nv-hero-grid { grid-template-columns: minmax(0, 1fr); } .nv-steps { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 640px) { .nv-second { display: none; } .nv-steps { grid-template-columns: minmax(0, 1fr); } }

/* Chrome per universe */
.u-nav { font-family: var(--u-home); color: #111; transition: color .4s, top .4s; }
.u-pill { border-radius: 999px; background: #8881; transition: background .4s, border-radius .4s, box-shadow .4s, color .4s; }
html[data-u="home"] .u-nav:has(+ section .u-hero[data-face]) { color: #f2f2f2; }
html[data-u="sabbatai"] .u-nav { color: #f4f4f2; mix-blend-mode: difference; font-family: var(--u-sabsans); font-weight: 300; }
html[data-u="sabbatai"] .u-me { font-size: 1.35rem; letter-spacing: -.03em; }
html[data-u="sabbatai"] .u-pill { border-radius: 0; background: transparent; box-shadow: inset 0 0 0 1px currentColor; font-family: var(--u-plex); font-size: 11px; text-transform: uppercase; letter-spacing: .06em; }
html[data-u="folia"] .u-nav { top: 44px; color: #141414; font-family: var(--u-archivo); font-weight: 800; font-stretch: 125%; text-transform: uppercase; font-size: .8rem; }
html[data-u="folia"] .u-me, html[data-u="folia"] .u-pill { border-radius: 999px; background: #fabf0a; padding: .5rem 1rem; box-shadow: 0 0 0 2.5px #141414, 3px 3px 0 2.5px #141414; }
html[data-u="folia"] .u-me { background: #f2e9be; }
@media (max-width: 639px) { html[data-u="folia"] .u-nav { font-size: .7rem; } html[data-u="folia"] .u-me, html[data-u="folia"] .u-pill { padding: .45rem .8rem; } }
html[data-u="niveling"] .u-nav { color: #e7ecf7; font-family: var(--u-chakra); text-transform: uppercase; letter-spacing: .1em; }
html[data-u="niveling"] .u-pill { border-radius: 0; background: rgba(91,140,255,.08); box-shadow: inset 0 0 0 1px rgba(91,140,255,.7), 0 0 10px rgba(91,140,255,.3); }

/* Cursor */
.u-cursor { width: 10px; height: 10px; margin: -5px 0 0 -5px; border-radius: 50%; background: #111; border: 0 solid transparent; mix-blend-mode: difference; filter: invert(1); transition: width .3s, height .3s, margin .3s, border-radius .3s, background-color .3s, box-shadow .3s; }
html[data-u="sabbatai"] .u-cursor { width: 22px; height: 22px; margin: -11px 0 0 -11px; border-radius: 0; filter: none; background: linear-gradient(#f4f4f2, #f4f4f2) center / 100% 1px no-repeat, linear-gradient(#f4f4f2, #f4f4f2) center / 1px 100% no-repeat; }
html[data-u="folia"] .u-cursor { width: 20px; height: 20px; margin: -10px 0 0 -10px; background: #ff3060; border: 2.5px solid #141414; box-shadow: 3px 3px 0 #141414; mix-blend-mode: normal; filter: none; }
html[data-u="niveling"] .u-cursor { width: 22px; height: 22px; margin: -11px 0 0 -11px; border-radius: 0; background: transparent; border: 1.5px solid #5b8cff; box-shadow: 0 0 10px #5b8cffaa; mix-blend-mode: normal; filter: none; }
`;
