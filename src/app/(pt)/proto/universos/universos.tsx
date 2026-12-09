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
import { FlowLab, WeightLab } from "@/components/experience/lab";
import Home, { CodeLine, projects, type Face } from "./Home";

/* ------------------------------------------------------------------ data */

type U = "home" | Face | "fim";

const skills = [
  { title: "lógica", items: ["TypeScript", "React e Next.js", "Supabase e PostgreSQL", "React Native e Expo", "Three.js e WebGL"] },
  { title: "arte", items: ["Direção de interface", "Motion e interação", "Tipografia", "Design no Figma"] },
  { title: "o que eu faço", items: ["Sites institucionais e landing pages", "Aplicações web sob medida", "Experiências interativas"] },
];
const byFace = Object.fromEntries(projects.map((p) => [p.face, p])) as Record<Face, (typeof projects)[number]>;

/* The Sabbatai specimen gathers from dust as its code line compiles: only this wrapper re-renders on scroll. */
function GatheringSpecimen() {
  const [g, setG] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const zone = document.querySelector<HTMLElement>("[data-t1]")!;
    const tf = document.querySelector<HTMLElement>("[data-tf]")!;
    const clamp = (v: number) => Math.max(0, Math.min(1, v));
    const on = () => {
      /* visible only from the Sabbatai code line until the Folia one starts */
      const pIn = (scrollY - zone.offsetTop) / (zone.offsetHeight - innerHeight);
      const pOut = (scrollY - tf.offsetTop) / (tf.offsetHeight - innerHeight);
      wrap.current!.style.opacity = String(clamp((pIn - 0.6) / 0.08) * (1 - clamp(pOut / 0.02)));
      const p = (scrollY - zone.offsetTop) / (zone.offsetHeight - innerHeight);
      const next = Math.round(Math.max(0, Math.min(1, (p - 0.6) / 0.3)) * 200) / 200;
      setG((v) => (v === next ? v : next));
    };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  return (
    <div ref={wrap} data-spec className="opacity-0">
      <Specimen gather={g} />
    </div>
  );
}

export default function Universos({ fonts }: { fonts: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [face, setFace] = useState<Face | null>(null);
  const [u, setU] = useState<U>("home");
  const [sabPlay, setSabPlay] = useState(false);
  const [refused, setRefused] = useState(0);
  const [run, setRun] = useState(0);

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
    const t1 = el.querySelector<HTMLElement>("[data-t1]")!;
    const tf = el.querySelector<HTMLElement>("[data-tf]")!;
    const sobre = el.querySelector<HTMLElement>("#sobre")!;
    const top = (e: HTMLElement) => e.getBoundingClientRect().top;
    const past = (z: HTMLElement, f: number) => scrollY >= z.offsetTop + f * (z.offsetHeight - innerHeight);
    const decide = () => {
      const next: U =
        top(sobre) < innerHeight * 0.5 ? "fim" : past(tf, 0.78) ? "niveling" : past(tf, 0.1) ? "folia" : past(t1, 0.55) ? "sabbatai" : "home";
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
      const typeLine = (n: number) => {
        const t = el.querySelector<HTMLElement>(`[data-cl="${n}"] [data-cl-typed]`)!;
        const len = t.textContent!.length;
        return [t, { width: () => t.scrollWidth, ease: `steps(${len})` }] as const;
      };

      /* 1. Home -> Sabbatai: the page steps aside, the next component is typed, and it compiles into ore. */
      const [cl1, cl1To] = typeLine(1);
      gsap
        .timeline({ scrollTrigger: { trigger: t1, start: "top top", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true } })
        /* the home holds a while before stepping aside */
        .to("[data-home-all]", { y: -60, opacity: 0, duration: 0.12, ease: "power2.in" }, 0.3)
        .to("[data-cl='1']", { opacity: 1, duration: 0.03 }, 0.4)
        .fromTo(cl1, { width: 0 }, { ...cl1To, duration: 0.12 }, 0.42)
        .to("[data-ink]", { opacity: 1, duration: 0.1, ease: "none" }, 0.5)
        .to("[data-cl='1']", { opacity: 0, scale: 0.9, duration: 0.05 }, 0.6)
        .fromTo("[data-corner]", { scale: 3, opacity: 0 }, { scale: 1, opacity: 0.6, duration: 0.12, stagger: 0.02, ease: "expo.out" }, 0.74)
        .fromTo("[data-t1-label]", { opacity: 0 }, { opacity: 0.5, duration: 0.08, stagger: 0.03 }, 0.8)
        .to({}, { duration: 0.01 }, 0.99);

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
      const [cl2, cl2To] = typeLine(2);
      const [cl3, cl3To] = typeLine(3);
      gsap
        .timeline({ scrollTrigger: { trigger: tf, start: "top top", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true } })
        .to("[data-cl='2']", { opacity: 1, duration: 0.01 }, 0)
        .fromTo(cl2, { width: 0 }, { ...cl2To, duration: 0.04 }, 0.003)
        .to("[data-cl='2']", { opacity: 0, duration: 0.012 }, 0.051)
        /* a sticker lands on the specimen sheet, and the carnival bursts out from behind it */
        .fromTo(logo, { xPercent: -50, yPercent: -50, scale: 0, rotate: -28 }, { scale: 1, rotate: -6, duration: 0.045, ease: "back.out(2.2)" }, 0.051)
        .fromTo("[data-burst]", { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(75% at 50% 50%)", duration: 0.068, stagger: 0.017, ease: "power2.in" }, 0.074)
        .fromTo("[data-ff-layer]", { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(75% at 50% 50%)", duration: 0.068, ease: "power2.in" }, 0.131)
        .to(logo, { x: () => target().x, y: () => target().y, scale: () => target().scale, rotate: 0, duration: 0.057, ease: "power3.inOut" }, 0.182)
        .fromTo("[data-t2-bar]", { yPercent: -110 }, { yPercent: 0, duration: 0.029, ease: "back.out(1.6)" }, 0.205)
        .from("[data-ff-in]", { y: 40, opacity: 0, stagger: 0.009, duration: 0.034 }, 0.194)
        /* the party holds for a good while; the scroll still moves it: the photo pushes in */
        .fromTo("[data-ff-photo]", { scale: 1 }, { scale: 1.14, duration: 0.46, ease: "none" }, 0.14)
        /* then it switches off like an old TV, and the System switches on */
        .to("[data-ff-all]", { scaleY: 0.006, filter: "brightness(3)", duration: 0.06, ease: "power3.in" }, 0.62)
        .to("[data-ff-all]", { scaleX: 0, duration: 0.035, ease: "power3.in" }, 0.68)
        .to("[data-cl='3']", { opacity: 1, duration: 0.01 }, 0.706)
        .fromTo(cl3, { width: 0 }, { ...cl3To, duration: 0.052 }, 0.71)
        .to("[data-cl='3']", { opacity: 0, duration: 0.017 }, 0.775)
        .fromTo("[data-t3-sys]", { scaleY: 0.02, scaleX: 0.3, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 0.043, ease: "power2.out" }, 0.78)
        .to("[data-t3-sys]", { scaleY: 1, duration: 0.043, ease: "back.out(1.8)" }, 0.83)
        .fromTo("[data-type]", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.07, ease: "steps(32)" }, 0.87)
        .from("[data-sys-btn]", { y: 12, opacity: 0, stagger: 0.017, duration: 0.035 }, 0.94)
        .to({}, { duration: 0.01 }, 0.99);

      gsap.from("[data-phone]", { y: 80, opacity: 0, duration: 1, stagger: 0.15, ease: "expo.out", scrollTrigger: { trigger: "[data-phone]", start: "top 85%" } });
      gsap.utils.toArray<HTMLElement>("[data-sobre-in]").forEach((n) =>
        gsap.from(n, { y: 40, opacity: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: n, start: "top 88%" } }),
      );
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
      <GatheringSpecimen />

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

      {/* ============================== HOME: code that compiles into the page, then the first project */}
      <section id="topo" data-t1 className="relative h-[360vh]">
        <div className="u-hero sticky top-0 h-svh min-h-[560px] overflow-hidden" data-face={face ?? undefined}>
          <div data-home-all className="absolute inset-0">
            <Home key={run} setFace={setFace} onReplay={() => setRun((r) => r + 1)} />
          </div>
          <div data-ink className="pointer-events-none absolute inset-0 bg-[#0a0a0a] opacity-0" />
          <CodeLine n={1} name="Sabbatai" />

          {/* the viewer the dust gathers in */}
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

      {/* ============================== 01 SABBATAI */}
      <div id="sabbatai" className="sb relative h-[200vh]">
        <div className="sticky top-0">
          <SabHero play={sabPlay} />
        </div>
      </div>

      {/* ============================== 02 FEDERAL FOLIA, then the System */}
      <section id="folia" data-tf className="relative h-[520vh]">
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

          <CodeLine n={2} name="Federal Folia" />
          <CodeLine n={3} name="Niveling" />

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
      {/* ============================== SOBRE: back on paper, who built the three */}
      <section id="sobre" className="u-fim relative px-5 pb-24 pt-28 md:px-8">
        <p data-sobre-in className="font-[family-name:var(--u-jet)] text-[0.75rem] opacity-50">
          {"// sobre.tsx"}
        </p>
        <div className="mt-8 grid gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16">
          <figure data-sobre-in className="relative aspect-square w-full max-w-[460px] overflow-hidden rounded-lg bg-[#ddd8cd]">
            <img src="/portrait.webp" alt="Retrato de Davi Machado" loading="lazy" className="h-full w-full object-cover grayscale" />
            <figcaption className="absolute bottom-3 left-3 rounded bg-[#0f1115] px-2 py-1 font-[family-name:var(--u-jet)] text-[10px] text-[#c9d1d9]">
              davi.jpg · Ouro Preto, MG
            </figcaption>
          </figure>
          <div>
            <h2 data-sobre-in className="max-w-[16ch] text-[clamp(2.2rem,5.5vw,5rem)] font-[700] leading-[0.92] tracking-[-0.04em] [font-variation-settings:'wdth'_80,'opsz'_96]">
              Quem escreveu os três.
            </h2>
            <p data-sobre-in className="mt-6 max-w-[34rem] text-[1.05rem] leading-relaxed opacity-80">
              Sou Davi Machado. Estudo Ciência da Computação na UFOP e programo desde 2021. Cuido de tudo num projeto, da estrutura do código ao último detalhe de movimento, e você fala direto comigo do início ao fim.
            </p>
            <div className="mt-10 grid gap-8 border-t border-current/20 pt-6 sm:grid-cols-3">
              {skills.map((g) => (
                <div key={g.title} data-sobre-in>
                  <p className="font-[family-name:var(--u-jet)] text-[0.72rem] opacity-50">{`// ${g.title}`}</p>
                  <ul className="mt-3 space-y-1.5 text-[0.95rem]">
                    {g.items.map((it) => (
                      <li key={it}>{it}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============================== LAB: the live experiments, as on the current site */}
      <section id="lab" className="bg-[#0f1115] px-5 py-24 font-sans text-[#e6e6e6] md:px-8 md:py-32">
        <p className="font-[family-name:var(--u-jet)] text-[0.75rem] text-[#6b7280]">{"// lab: experimentos vivos, feitos para este site. Mexa neles."}</p>
        <div className="mt-14 grid gap-16 md:grid-cols-12 md:gap-x-8">
          <figure className="md:col-span-12">
            <WeightLab word="lógica arte" />
            <figcaption className="mt-3 font-[family-name:var(--u-jet)] text-[0.75rem]">
              <span className="tk-n">01</span> <b className="font-normal">Peso.</b>{" "}
              <span className="text-[#8b93a1]">A Geist é uma fonte variável. Aqui, o peso de cada letra responde à distância do cursor.</span>
            </figcaption>
          </figure>
          <figure className="md:col-span-12">
            <FlowLab />
            <figcaption className="mt-3 font-[family-name:var(--u-jet)] text-[0.75rem]">
              <span className="tk-n">02</span> <b className="font-normal">Fluxo.</b>{" "}
              <span className="text-[#8b93a1]">Partículas seguindo um campo de ruído. Toque para gerar outro campo.</span>
            </figcaption>
          </figure>
        </div>
      </section>

      <section id="fim" className="u-fim relative flex min-h-svh flex-col justify-between px-5 pb-6 pt-24 font-[family-name:var(--u-home)] md:px-8">
        <p data-fim-in className="font-[family-name:var(--u-jet)] text-[0.75rem] opacity-50">
          {"// fim do passeio: três projetos, três universos"}
        </p>
        <div data-fim-in>
          <p className="w-fit rounded-lg bg-[#0f1115] px-5 py-4 font-[family-name:var(--u-jet)] text-[clamp(0.9rem,1.5vw,1.3rem)] text-[#c9d1d9]">
            <span className="tk-p">{"<"}</span>
            <span className="tk-t">Projeto</span> <span className="tk-a">n</span>
            <span className="tk-p">{"={"}</span>
            <span className="tk-n">4</span>
            <span className="tk-p">{"}"}</span> <span className="tk-a">nome</span>
            <span className="tk-p">=</span>
            <span className="tk-s">&quot;o seu&quot;</span> <span className="tk-p">{"/>"}</span>
            <span className="u-caret u-blink inline-block" />
          </p>
          <h2 className="mt-8 max-w-[13ch] text-[clamp(3rem,9vw,9rem)] font-[700] leading-[0.88] tracking-[-0.045em] [font-variation-settings:'wdth'_80,'opsz'_96]">O próximo universo pode ser o seu.</h2>
        </div>
        <div data-fim-in className="flex flex-wrap items-end justify-between gap-6 border-t border-current/20 pt-5">
          <a href="mailto:davisamasoa@gmail.com" className="rounded-full bg-[#111] px-6 py-3 text-[0.95rem] font-[600] text-[#eeebe4] transition-transform hover:-translate-y-0.5">
            Vamos conversar ↗
          </a>
          <a href="/cv-pt.pdf" target="_blank" rel="noreferrer" className="rounded-full px-6 py-3 text-[0.95rem] font-[600] shadow-[inset_0_0_0_1px_currentColor] transition-transform hover:-translate-y-0.5">
            Currículo (PDF) ↗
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
.u-root { background: #eeebe4; }
@media (pointer: fine) { .u-root, .u-root a, .u-root button { cursor: none; } }

/* Home: warm paper, the page the code compiles into; pointing at a project dresses it */
.u-hero, .u-fim { background: #eeebe4; color: #111; font-family: var(--u-home); transition: background-color .5s ease, color .5s ease; }
.u-hero[data-face="sabbatai"] { background: #0a0a0a; color: #f4f4f2; }
.u-hero[data-face="folia"] { background: #9030d8; color: #f2e9be; }
.u-hero[data-face="niveling"] { background: #05070d; color: #e7ecf7; background-image: radial-gradient(90% 60% at 50% 0%, rgba(91,140,255,.28), transparent 70%); }
.u-name { font-weight: 700; font-variation-settings: 'wdth' 80, 'opsz' 96; transition: color .3s; }
.u-hero[data-face="sabbatai"] .u-name { font-family: var(--u-sabsans); font-weight: 300; font-variation-settings: normal; }
.u-hero[data-face="folia"] .u-name { font-family: var(--u-archivo); font-weight: 900; font-stretch: 62%; font-variation-settings: "wght" 900, "wdth" 62; text-transform: uppercase; color: #fabf0a; text-shadow: .04em .04em 0 #141414; }
.u-hero[data-face="niveling"] .u-name { font-family: var(--u-chakra); text-transform: uppercase; text-shadow: 0 0 40px #5b8cff88; }

/* The editor */
.tk-c { color: #6b7280; font-style: italic; } .tk-k { color: #c792ea; } .tk-f { color: #82aaff; } .tk-t { color: #f07178; }
.tk-a { color: #ffcb6b; } .tk-s { color: #c3e88d; } .tk-p { color: #89ddff; } .tk-n { color: #f78c6c; }
.u-caret { width: .55em; height: 1.15em; margin-left: 1px; vertical-align: -0.2em; background: #e0561b; }
@keyframes u-blink { 50% { opacity: 0; } }
.u-blink, [data-line]:last-child .u-caret { animation: u-blink 1s steps(1) infinite; }
.u-code-btn { border-radius: 999px; padding: .45rem .8rem; box-shadow: inset 0 0 0 1px currentColor; opacity: .75; transition: opacity .2s, background-color .2s, color .2s; }
.u-code-btn:hover { opacity: 1; background: #111; color: #eeebe4; }

/* Devtools on hover: the page shows what it is made of */
@media (pointer: fine) {
  [data-inspect] { position: relative; }
  [data-inspect]::after { content: attr(data-inspect); position: absolute; left: 0; top: -1.7rem; padding: .15rem .45rem; font: 500 10px/1.4 var(--u-jet); letter-spacing: 0; text-transform: none; color: #fff; background: #e0561b; white-space: nowrap; opacity: 0; transform: translateY(4px); transition: opacity .2s, transform .2s; pointer-events: none; }
  [data-inspect]:hover { outline: 1px dashed #e0561b; outline-offset: 6px; }
  [data-inspect]:hover::after { opacity: 1; transform: none; }
}

.sb-label { font-family: var(--u-plex); font-size: 11px; text-transform: uppercase; letter-spacing: .06em; line-height: 1; }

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
.u-nav { font-family: var(--u-home); color: #f4f4f2; mix-blend-mode: difference; transition: color .4s, top .4s; }
.u-pill { border-radius: 999px; background: transparent; box-shadow: inset 0 0 0 1px currentColor; transition: background .4s, border-radius .4s, box-shadow .4s, color .4s; }
html[data-u="folia"] .u-nav, html[data-u="niveling"] .u-nav { mix-blend-mode: normal; }
.u-seg { display: block; width: 22px; height: 2px; background: currentColor; opacity: .25; transition: opacity .4s; }
.u-seg.on { opacity: 1; }
@keyframes u-chapter-in { from { opacity: 0; transform: translateY(-10px); } }
.u-chapter-in { animation: u-chapter-in .6s cubic-bezier(.2,1,.3,1); }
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
