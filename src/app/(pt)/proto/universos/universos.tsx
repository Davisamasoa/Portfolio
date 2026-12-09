"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/motion";

/* ------------------------------------------------------------------ data */

type Face = "folia" | "sabbatai" | "geb" | "passus" | "niveling" | "papo";

const projects: { face: Face; name: string; cat: string; href: string }[] = [
  { face: "folia", name: "Federal Folia", cat: "Landing page de evento", href: "https://www.federalfolia.com" },
  { face: "sabbatai", name: "Sabbatai", cat: "Site institucional", href: "https://sabbatai.in" },
  { face: "geb", name: "GEB", cat: "SaaS de estoque de rochas", href: "https://geb-estoque.pages.dev" },
  { face: "passus", name: "Agência Passus", cat: "Site institucional", href: "https://passus.in" },
  { face: "niveling", name: "Niveling", cat: "App Android, RPG de treino", href: "#niveling" },
  { face: "papo", name: "Papo Cheio", cat: "App de orçamento do mês", href: "#papo-cheio" },
];
const faces = projects.map((p) => p.face);

/* Niveling: the real Pull workout from the app. */
const monstersStart = [
  ["Barra fixa", "Serpente de Tempestade", 4],
  ["Remada curvada na barra", "Serpente de Ônix · Forma II", 4],
  ["Puxada frontal (polia)", "Serpente Alada", 1],
  ["Remada baixa (polia)", "Serpente de Bronze", 0],
  ["Rosca martelo", "Diabrete de Ferro", 0],
] as const;

/* Papo Cheio: the real month screen and Joca's four moods. */
const BUDGET = 4500;
const START = 1560;
const EXPECTED = 825.11; // what the current pace still spends in the 12 days left
const brl = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
function moodOf(saldo: number) {
  const sobra = saldo - EXPECTED;
  if (saldo < 0) return { m: "bravo", tag: "Estourou", line: `Estourou ${brl(-saldo)}. Hoje eu não canto.` };
  if (sobra < 0) return { m: "preocupado", tag: "Gastando rápido", line: `Nesse ritmo, falta ${brl(-sobra)} no fim do mês. Segura um pouco!` };
  if (sobra > BUDGET * 0.15) return { m: "feliz", tag: "Sobrando", line: `Nesse ritmo, sobram ${brl(sobra)}. Tô cantando!` };
  return { m: "tranquilo", tag: "No ritmo", line: "Tudo no ritmo. Segue assim." };
}
const spends = [
  ["Café", -9],
  ["Uber", -23],
  ["Delivery", -54],
  ["Mercado", -186],
  ["Entrada extra", 300],
] as const;

/* ------------------------------------------------------------- the page */

export default function Universos({ fonts }: { fonts: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [face, setFace] = useState<Face | null>(null);
  const [monsters, setMonsters] = useState(monstersStart.map((m) => m[2] as number));
  const [level, setLevel] = useState(27);
  const [refused, setRefused] = useState(0);
  const [saldo, setSaldo] = useState(START);
  const [day, setDay] = useState(true);

  useEffect(() => {
    const h = new Date().getHours();
    setDay(h >= 6 && h < 18);

    const el = root.current!;
    const html = document.documentElement;
    const fine = matchMedia("(pointer: fine)").matches;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const off: (() => void)[] = [];

    /* Cursor: one element, dressed per universe through CSS. */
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
    const openEl = el.querySelector<HTMLElement>("[data-open]")!;
    const swapEl = el.querySelector<HTMLElement>("[data-swap]")!;
    const decide = () => {
      const y = scrollY;
      const u =
        y >= swapEl.offsetTop + 0.55 * (swapEl.offsetHeight - innerHeight) ? "papo" : y >= openEl.offsetTop + 0.3 * (openEl.offsetHeight - innerHeight) ? "niveling" : "home";
      if (html.dataset.u !== u) html.dataset.u = u;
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

      /* Hero -> Niveling: the System finds you. */
      gsap
        .timeline({ scrollTrigger: { trigger: openEl, start: "top top", end: "bottom bottom", scrub: 0.6 } })
        .to("[data-hero-content]", { yPercent: -8, opacity: 0, duration: 0.35, ease: "power2.in" }, 0)
        .fromTo("[data-dark]", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.05)
        .fromTo("[data-sys]", { scaleY: 0.02, scaleX: 0.3, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 0.12, ease: "power2.out" }, 0.3)
        .to("[data-sys]", { scaleY: 1, duration: 0.15, ease: "back.out(1.8)" }, 0.42)
        .fromTo("[data-type]", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.25, ease: "steps(32)" }, 0.58)
        .from("[data-sys-btn]", { y: 12, opacity: 0, stagger: 0.04, duration: 0.1 }, 0.84);

      /* Niveling panels open like System windows. */
      gsap.utils.toArray<HTMLElement>("[data-panel]").forEach((p) => {
        gsap.from(p, { scaleY: 0.04, opacity: 0, duration: 0.55, ease: "back.out(1.4)", scrollTrigger: { trigger: p, start: "top 82%" } });
      });

      /* Niveling -> Papo Cheio: the grid turns into coins, de grão em grão. */
      gsap
        .timeline({ scrollTrigger: { trigger: swapEl, start: "top top", end: "bottom bottom", scrub: 0.6 } })
        .to("[data-coin]", { rotateY: 180, duration: 0.5, ease: "power2.inOut", stagger: { grid: "auto", from: "center", amount: 0.5 } }, 0)
        .to("[data-coin-back]", { borderRadius: "0%", scale: 1.04, backgroundColor: "#f0dcc8", duration: 0.35, stagger: { grid: "auto", from: "center", amount: 0.3 } }, 0.7)
        .fromTo("[data-ring-draw]", { strokeDashoffset: 1 }, { strokeDashoffset: 1 - START / BUDGET, duration: 0.35, ease: "power2.out" }, 1.0)
        .fromTo("[data-joca-drop]", { yPercent: -240 }, { yPercent: 0, duration: 0.4, ease: "bounce.out" }, 1.0)
        .fromTo("[data-pbubble]", { scale: 0 }, { scale: 1, transformOrigin: "50% 100%", duration: 0.25, ease: "back.out(2.5)" }, 1.35)
        .fromTo("[data-ptitle] > *", { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.04, duration: 0.2 }, 1.35);

      gsap.from("[data-why] > *", { y: 40, opacity: 0, stagger: 0.08, duration: 0.7, ease: "back.out(1.6)", scrollTrigger: { trigger: "[data-why]", start: "top 80%" } });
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
    l.dataset.face = faces[(faces.indexOf(now ?? "papo") + 1) % faces.length];
    clearTimeout(Number(l.dataset.t));
    l.dataset.t = String(window.setTimeout(() => delete l.dataset.face, 1800));
  };

  const float = (x: number, y: number, text: string, color: string) => {
    const f = document.createElement("span");
    f.textContent = text;
    f.style.cssText = `position:fixed;left:${x}px;top:${y - 10}px;z-index:90;pointer-events:none;font:600 13px var(--u-jet);color:${color}`;
    document.body.appendChild(f);
    gsap.to(f, { y: -60, opacity: 0, duration: 1, ease: "power2.out", onComplete: () => f.remove() });
  };

  /* Niveling: clear a set. */
  const hit = (i: number, e: React.MouseEvent) => {
    if (monsters[i] >= 4) return;
    const next = monsters.map((v, k) => (k === i ? v + 1 : v));
    setMonsters(next);
    float(e.clientX, e.clientY, "+12 XP", "#35d399");
    if (next.every((v) => v >= 4)) {
      setLevel((l) => l + 1);
      gsap.fromTo("[data-levelup]", { opacity: 1, scale: 0.85 }, { opacity: 0, scale: 1.25, duration: 1.8, ease: "expo.out", delay: 0.2 });
    }
  };

  /* Papo Cheio: spend the month. */
  const spend = (v: number, e: React.MouseEvent) => {
    setSaldo((s) => s + v);
    float(e.clientX, e.clientY, `${v > 0 ? "+" : "−"}${brl(Math.abs(v))}`, v > 0 ? "#136435" : "#8f4600");
    gsap.fromTo("[data-joca]", { scale: v < 0 ? 0.92 : 1.08 }, { scale: 1, duration: 0.8, ease: "elastic.out(1, 0.4)" });
  };
  const md = moodOf(saldo);
  const ring = Math.max(0, Math.min(1, saldo / BUDGET));
  const done = monsters.every((v) => v >= 4);

  return (
    <div ref={root} className={`${fonts} u-root`}>
      <style>{css}</style>
      <div data-cursor aria-hidden className="u-cursor pointer-events-none fixed left-0 top-0 z-[100] hidden [@media(pointer:fine)]:block" />

      <header className="u-nav fixed inset-x-0 top-0 z-[80] flex items-center justify-between px-5 py-4 md:px-8">
        <a href="#topo" className="text-sm">Davi Machado</a>
        <nav className="flex items-center gap-1 text-sm">
          <a href="#projetos" className="u-pill px-4 py-2">Projetos</a>
          <a href="mailto:davisamasoa@gmail.com" className="u-pill px-4 py-2">Contato</a>
        </nav>
      </header>

      {/* ============================== HOME, then the System */}
      <section id="topo" data-open className="relative h-[230vh]">
        <div className="u-hero sticky top-0 h-svh overflow-hidden" data-face={face ?? undefined}>
          <div data-hero-content className="absolute inset-0 flex flex-col justify-between px-5 pb-6 pt-20 md:px-8">
            <p data-hero-ui className="max-w-[22rem] text-[1rem] leading-snug">
              Desenvolvedor criativo em Ouro Preto. Faço sites, aplicações e experiências interativas, cada uma com a cara de quem ela serve.
            </p>

            <h1 aria-label="Davi Machado" className="u-name -ml-[0.04em] select-none text-[clamp(4.6rem,15.5vw,16rem)] max-md:text-[23vw] leading-[0.82] tracking-[-0.045em]">
              {["Davi", "Machado"].map((w) => (
                <span key={w} aria-hidden className="block overflow-hidden pb-[0.05em]">
                  {[...w].map((c, i) => (
                    <span key={i} data-l onPointerEnter={touch} className="l inline-block">
                      {c}
                    </span>
                  ))}
                </span>
              ))}
            </h1>

            <ul id="projetos" aria-label="Projetos" className="grid gap-x-8 border-t border-current/20 md:grid-cols-2 lg:grid-cols-3" onPointerLeave={() => setFace(null)}>
              {projects.map((p) => (
                <li key={p.face} className="overflow-hidden border-b border-current/20">
                  <a
                    data-row
                    href={p.href}
                    target={p.href.startsWith("#") ? undefined : "_blank"}
                    rel="noreferrer"
                    onPointerEnter={(e) => e.pointerType === "mouse" && setFace(p.face)}
                    onFocus={() => setFace(p.face)}
                    onBlur={() => setFace(null)}
                    className="group flex items-baseline justify-between gap-4 py-3"
                  >
                    <span className="text-[1.05rem] font-[600]">{p.name}</span>
                    <span className="truncate text-[0.8rem] opacity-60">
                      {p.cat} <span className="inline-block transition-transform group-hover:translate-x-1">{p.href.startsWith("#") ? "↓" : "↗"}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* The System */}
          <div data-dark className="niv-bg pointer-events-none absolute inset-0 opacity-0" />
          <div className="pointer-events-none absolute inset-0 grid place-items-center px-5">
            <div data-sys className="sys pointer-events-auto w-full max-w-[34rem] p-7 opacity-0 md:p-9">
              <div className="flex items-center justify-center gap-3">
                <span className="grid size-7 place-items-center border border-[#e7ecf7]/70 font-[family-name:var(--u-chakra)] font-[700] text-[#e7ecf7]">!</span>
                <span className="sys-tab">Sistema</span>
              </div>
              <p data-type className="mt-7 text-center font-[family-name:var(--u-chakra)] text-[clamp(1.15rem,1.8vw,1.45rem)] font-[600] leading-snug text-[#e7ecf7]">
                {refused === 0
                  ? "Você foi escolhido(a) pelo Sistema. Deseja se tornar um Jogador?"
                  : refused === 1
                    ? "O Sistema não aceita recusas. Deseja se tornar um Jogador?"
                    : "Recusa registrada no Bestiário. Deseja se tornar um Jogador?"}
              </p>
              <div className="mt-8 grid grid-cols-2 gap-3">
                <button data-sys-btn type="button" onClick={() => setRefused((r) => r + 1)} className="sys-btn">
                  Recusar
                </button>
                <button data-sys-btn type="button" onClick={() => document.getElementById("niveling")?.scrollIntoView({ behavior: "smooth" })} className="sys-btn sys-btn-on">
                  Aceitar
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================== NIVELING */}
      <section id="niveling" className="niv-bg relative px-5 pb-36 pt-16 font-[family-name:var(--u-inter)] text-[#e7ecf7] md:px-12">
        <div className="mx-auto grid max-w-6xl gap-24">
          <div className="grid items-center gap-12 md:grid-cols-12">
            <div className="md:col-span-6">
              <p className="font-[family-name:var(--u-chakra)] text-[0.78rem] font-[600] uppercase tracking-[0.3em] text-[#5b8cff]">Level up in real life</p>
              <h2 className="mt-4 font-[family-name:var(--u-chakra)] text-[clamp(2.6rem,5.4vw,4.8rem)] font-[700] leading-[0.98]">Seu treino agora tem um Sistema.</h2>
              <p className="mt-6 max-w-[46ch] text-[1.05rem] leading-relaxed text-[#7c8aa8]">
                O Niveling transforma a academia num RPG: cada treino é um portal, cada exercício é um monstro, cada série te deixa mais forte, no jogo e na vida real.
              </p>
              <p className="mt-6 font-[family-name:var(--u-jet)] text-[0.72rem] text-[#56627c]">PRODUTO PRÓPRIO · APP ANDROID · EM LANÇAMENTO NA GOOGLE PLAY</p>
            </div>

            {/* STATUS, as in the app */}
            <div data-panel className="sys relative p-6 md:col-span-5 md:col-start-8">
              <div className="flex justify-center">
                <span className="sys-tab">Status</span>
              </div>
              <div className="mt-6 flex items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/u/s5-m-curly.webp" alt="Avatar do Jogador" className="size-14 border border-[#5b8cff]/50 object-cover" />
                <div className="flex-1 text-[0.8rem] text-[#7c8aa8]">
                  Nome
                  <p className="text-base font-[600] text-[#e7ecf7]">Davi</p>
                </div>
                <div className="text-right text-[0.8rem] text-[#7c8aa8]">
                  Nível
                  <p className="font-[family-name:var(--u-chakra)] text-4xl font-[700] leading-none text-[#e7ecf7]">{level}</p>
                </div>
              </div>
              <dl className="mt-5 grid grid-cols-[auto_1fr_auto] gap-x-4 gap-y-2 text-[0.82rem]">
                <dt className="text-[#7c8aa8]">Classe</dt>
                <dd>Guerreiro</dd>
                <dd className="font-[family-name:var(--u-chakra)] text-[0.72rem] font-[600] text-[#5b8cff]">RANK C · VETERANO</dd>
                <dt className="text-[#7c8aa8]">Título</dt>
                <dd className="col-span-2">Guerreiro do Amanhecer</dd>
              </dl>
              <div className="mt-5 grid grid-cols-3 border-t border-[#1a2338] pt-4 text-center font-[family-name:var(--u-chakra)]">
                {(
                  [
                    ["FOR", 42],
                    ["RES", 35],
                    ["DIS", 51],
                  ] as const
                ).map(([k, v]) => (
                  <div key={k}>
                    <p className="text-[0.7rem] text-[#7c8aa8]">{k}</p>
                    <p className="text-2xl font-[700]">{v + (level - 27) * 2}</p>
                  </div>
                ))}
              </div>
              <p className="mt-5 text-center text-[0.8rem] italic text-[#7c8aa8]">“O Sistema não escolhe os fortes. Escolhe os que não desistem.”</p>
            </div>
          </div>

          {/* PORTAL ABERTO: play it */}
          <div className="grid items-center gap-12 md:grid-cols-12">
            <div data-panel className="sys relative p-6 md:col-span-6">
              <div data-levelup aria-hidden className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#05070d]/80 font-[family-name:var(--u-chakra)] font-[700] text-[#f2c14e] opacity-0">
                <span className="text-5xl tracking-[0.1em]">LEVEL UP</span>
                <span className="mt-2 text-lg text-[#e7ecf7]">Nível {level}</span>
              </div>
              <div className="flex justify-center">
                <span className={`sys-tab ${done ? "!border-[#35d399] !text-[#35d399]" : ""}`}>{done ? "Portal concluído" : "Portal aberto"}</span>
              </div>
              <p className="mt-5 text-center font-[family-name:var(--u-chakra)] text-lg font-[700]">Treino Pull (puxar)</p>
              <p className="text-center text-[0.75rem] text-[#7c8aa8]">Rank C · {done ? "concluído, +180 XP" : "em andamento"}</p>
              <p className="mt-5 text-[0.68rem] font-[600] uppercase tracking-[0.2em] text-[#56627c]">Monstros</p>
              <ul className="mt-2 divide-y divide-[#1a2338]">
                {monstersStart.map(([ex, mon], i) => (
                  <li key={ex}>
                    <button type="button" onClick={(e) => hit(i, e)} className="flex w-full items-center justify-between gap-4 px-1 py-3 text-left transition-colors hover:bg-[#5b8cff]/10">
                      <span>
                        <span className="block text-[0.95rem]">{ex}</span>
                        <span className="block text-[0.75rem] text-[#7c8aa8]">{mon}</span>
                      </span>
                      <span className={`font-[family-name:var(--u-jet)] text-[0.85rem] ${monsters[i] >= 4 ? "text-[#35d399]" : "text-[#5b8cff]"}`}>[{monsters[i]}/4]</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div className="md:col-span-5 md:col-start-8">
              <p className="font-[family-name:var(--u-chakra)] text-[clamp(1.6rem,2.8vw,2.4rem)] font-[700] leading-tight">Cada exercício é um monstro. Cada série, um golpe.</p>
              <p className="mt-4 max-w-[42ch] leading-relaxed text-[#7c8aa8]">Toque nos monstros para registrar as séries. Feche o portal e o Jogador sobe de nível.</p>
            </div>
          </div>

          {/* What I built */}
          <div data-panel className="sys grid gap-8 p-6 md:grid-cols-12 md:p-9">
            <div className="flex justify-center md:col-span-12">
              <span className="sys-tab">Arquivo do Sistema</span>
            </div>
            <p className="text-[1.05rem] leading-relaxed text-[#c7d0e4] md:col-span-7">
              Concebi e desenvolvi o produto inteiro: app Android em React Native com backend no Supabase, login com Google, backup na nuvem, ligas com amigos, duelos, 180 avatares, planos de treino
              gerados por IA, assinatura Premium, três idiomas e o site de divulgação.
            </p>
            <div className="md:col-span-4 md:col-start-9">
              <p className="text-[0.68rem] font-[600] uppercase tracking-[0.2em] text-[#56627c]">Equipamento</p>
              <p className="mt-2 font-[family-name:var(--u-jet)] text-[0.8rem]">React Native · Expo · TypeScript · Supabase · Astro</p>
              <a href="https://niveling.vercel.app" target="_blank" rel="noreferrer" className="sys-btn sys-btn-on mt-6">
                Abrir site do app ↗
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ============================== Niveling -> Papo Cheio */}
      <section data-swap className="relative h-[230vh]">
        <div className="sticky top-0 h-svh overflow-hidden bg-[#05070d] [perspective:1000px]">
          <div className="absolute inset-0 grid grid-cols-6 grid-rows-8 md:grid-cols-10 md:grid-rows-6">
            {Array.from({ length: 60 }, (_, i) => (
              <div key={i} data-coin className={`relative [transform-style:preserve-3d] ${i >= 48 ? "max-md:hidden" : ""}`}>
                <div className="absolute inset-0 border border-[#5b8cff]/15 bg-[#05070d] [backface-visibility:hidden]" />
                <div data-coin-back className="absolute inset-0 rounded-full [backface-visibility:hidden] [transform:rotateY(180deg)_scale(0.62)]" style={{ backgroundColor: i % 5 === 0 ? "#f5901f" : "#f8e8da" }} />
              </div>
            ))}
          </div>
          <div className="absolute inset-0 flex flex-col items-center justify-center px-5 text-center font-[family-name:var(--u-jakarta)] text-[#2b211d]">
            <p data-pbubble className="relative mb-4 rounded-2xl bg-[#f8e8da] px-4 py-2 text-[0.95rem] font-[700] shadow-[0_2px_0_#e0c7af]">
              Nesse ritmo, sobram R$ 734,89. Tô cantando!
            </p>
            <Joca mood="feliz" ring={START / BUDGET} day={day} drop />
            <div data-ptitle className="mt-6">
              <h2 className="text-[clamp(2.6rem,6vw,5rem)] font-[800] leading-none tracking-[-0.04em]">papo cheio</h2>
              <p className="mt-3 text-[1.05rem] font-[500] text-[#62544a]">Seu orçamento do mês, sem planilha.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================== PAPO CHEIO (light theme of the real app) */}
      <section id="papo-cheio" className="relative bg-[#f0dcc8] px-5 pb-32 pt-12 font-[family-name:var(--u-jakarta)] text-[#2b211d] md:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="grid items-center gap-12 md:grid-cols-12">
            <div className="md:col-span-6">
              <p className="text-[0.75rem] font-[800] uppercase tracking-[0.14em] text-[#8f4600]">Orçamento pessoal, sem planilha</p>
              <h2 className="mt-4 text-[clamp(2.6rem,5.4vw,4.6rem)] font-[800] leading-[1] tracking-[-0.035em]">
                Saiba quanto ainda pode gastar. <span className="text-[#ee7f12]">Todo dia.</span>
              </h2>
              <p className="mt-6 max-w-[46ch] text-[1.08rem] font-[500] leading-relaxed text-[#62544a]">
                O Papo Cheio junta orçamento, gastos, contas fixas, parcelas e cartões num app só. Você planeja o mês, lança cada gasto em segundos e vê o saldo de verdade, antes do extrato chegar.
              </p>
              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[0.9rem] font-[600]">
                {["Sem conectar o banco", "Funciona sem internet", "Sincroniza entre celulares"].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <span className="grid size-5 place-items-center rounded-full bg-[#ee7f12] text-[0.7rem] text-[#1a1206]">✓</span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>

            {/* The Mês screen, playable */}
            <div className="rounded-[2rem] bg-[#f8e8da] p-6 shadow-[0_30px_60px_-30px_#8f460055] md:col-span-5 md:col-start-8 md:p-8">
              <p className="text-center text-[0.85rem] font-[700] text-[#62544a]">Outubro 2026</p>
              <div className="mt-3 flex flex-col items-center">
                <p className="mb-3 min-h-[2.6rem] max-w-[18rem] rounded-2xl bg-white px-4 py-2 text-center text-[0.9rem] font-[700]">{md.line}</p>
                <div data-joca>
                  <Joca mood={md.m} ring={ring} day={day} />
                </div>
                <p className="mt-4 text-[0.8rem] font-[600] text-[#62544a]">Pode gastar</p>
                <p className={`text-[clamp(2.2rem,4vw,3rem)] font-[800] leading-none tracking-[-0.03em] tabular-nums ${saldo < 0 ? "text-[#a81f38]" : ""}`}>{brl(saldo)}</p>
                <p className="mt-1 text-[0.8rem] font-[500] text-[#62544a]">de {brl(BUDGET)} · 12 dias</p>
                <span className="mt-3 rounded-full bg-[#f7cfa4] px-3 py-1 text-[0.78rem] font-[800] text-[#8f4600]">{md.tag}</span>
              </div>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {spends.map(([label, v]) => (
                  <button
                    key={label}
                    type="button"
                    onClick={(e) => spend(v, e)}
                    className={`rounded-full px-3.5 py-2 text-[0.85rem] font-[700] transition active:scale-90 ${v > 0 ? "bg-[#136435] text-white" : "bg-[#2b211d] text-[#f8e8da] hover:bg-[#ee7f12] hover:text-[#1a1206]"}`}
                  >
                    {label} {v > 0 ? "+" : "−"}
                    {brl(Math.abs(v)).replace(",00", "")}
                  </button>
                ))}
                <button type="button" onClick={() => setSaldo(START)} className="px-3 py-2 text-[0.85rem] font-[700] underline decoration-2 underline-offset-4">
                  Novo mês
                </button>
              </div>
            </div>
          </div>

          <div data-why className="mt-28 grid gap-6 md:grid-cols-3">
            {[
              ["Planilha dá trabalho", "Fórmulas, abas e células. Na segunda semana do mês, ninguém mais abre."],
              ["Extrato só mostra o passado", "O banco diz quanto você gastou. Não diz quanto ainda pode gastar até o fim do mês."],
              ["Cartão e parcelas embaralham tudo", "Cada cartão fecha num dia, as parcelas caem nos meses seguintes e as contas fixas chegam sem avisar."],
            ].map(([t, d]) => (
              <div key={t} className="rounded-[1.6rem] bg-[#e7cfb8] p-6">
                <p className="text-[1.15rem] font-[800]">{t}</p>
                <p className="mt-2 font-[500] leading-relaxed text-[#62544a]">{d}</p>
              </div>
            ))}
          </div>

          <div className="mt-20 flex flex-col justify-between gap-8 border-t-2 border-[#2b211d] pt-8 md:flex-row md:items-end">
            <div className="max-w-[52ch]">
              <p className="text-[1.05rem] font-[500] leading-relaxed">
                Fiz o app em React Native com Supabase, funcionando sem internet e sincronizando entre celulares, e a landing em Astro com tema claro e escuro. O Joca, um joão-pinto de olho no seu mês, mora
                na tela Mês.
              </p>
              <p className="mt-3 text-[0.85rem] font-[600] text-[#62544a]">React Native · Expo · TypeScript · Supabase · Astro · em uso no meu dia a dia</p>
            </div>
            <a href="https://papo-cheio.vercel.app" target="_blank" rel="noreferrer" className="shrink-0 rounded-full bg-[#ee7f12] px-7 py-4 text-lg font-[800] text-[#1a1206] transition hover:bg-[#f5901f]">
              Quero o Papo Cheio ↗
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

/* Joca in the month ring, with the sun by day and the moon by night, like the app. */
function Joca({ mood, ring, day, drop }: { mood: string; ring: number; day: boolean; drop?: boolean }) {
  return (
    <div className="relative size-[min(15rem,56vw)]">
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="50" cy="50" r="46" fill="none" stroke="#e0c7af" strokeWidth="5" />
        <circle
          data-ring-draw={drop ? "" : undefined}
          cx="50"
          cy="50"
          r="46"
          fill="none"
          stroke="#ee7f12"
          strokeWidth="5"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - ring}
          style={{ transition: drop ? undefined : "stroke-dashoffset .6s cubic-bezier(.2,.9,.3,1.2)" }}
        />
      </svg>
      <div className={`absolute inset-[9%] overflow-hidden rounded-full ${day ? "bg-[#f7cfa4]" : "bg-[#2b211d]"}`}>
        <span aria-hidden className={`absolute right-[16%] top-[12%] size-[22%] rounded-full ${day ? "bg-[#f5c04c]" : "bg-[#f8e8da]"}`} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img data-joca-drop={drop ? "" : undefined} src={`/u/${mood}.png`} alt={`Joca, ${mood}`} className="absolute inset-x-[2%] bottom-[-8%] w-[96%]" />
      </div>
    </div>
  );
}

/* --------------------------------------------------------- universe CSS */

const css = `
.u-root { background: #eeebe4; }
@media (pointer: fine) { .u-root, .u-root a, .u-root button { cursor: none; } }

/* Home: the hero becomes whichever project you point at */
.u-hero { background: #eeebe4; color: #111; font-family: var(--u-home); transition: background-color .45s ease, color .45s ease; }
.u-hero[data-face="folia"] { background: #2a0a2c; color: #fff4d6; }
.u-hero[data-face="sabbatai"] { background: #000; color: #f2f2f2; }
.u-hero[data-face="geb"] { background: #d6d0c4; color: #1b1916; }
.u-hero[data-face="passus"] { background: #f2efe8; color: #141414; }
.u-hero[data-face="niveling"] { background: #05070d; color: #e7ecf7; }
.u-hero[data-face="papo"] { background: #f0dcc8; color: #2b211d; }

/* A face can dress one letter, or the whole name */
.u-name .l { font-family: var(--u-home); font-weight: 700; font-variation-settings: 'wdth' 80, 'opsz' 96; transition: color .3s; }
.u-hero[data-face="folia"] .l, .l[data-face="folia"] { font-style: italic; font-weight: 800; color: #ffd23f; font-variation-settings: 'wdth' 100, 'opsz' 96; }
.u-hero[data-face="sabbatai"] .l, .l[data-face="sabbatai"] { font-weight: 200; text-transform: uppercase; color: #8c8c8c; font-variation-settings: 'wdth' 100, 'opsz' 12; }
.u-hero[data-face="geb"] .l, .l[data-face="geb"] { font-family: var(--u-jet); font-weight: 400; letter-spacing: -.06em; color: #d9531e; }
.u-hero[data-face="passus"] .l, .l[data-face="passus"] { font-weight: 300; font-variation-settings: 'wdth' 75, 'opsz' 96; color: #b3261e; }
.u-hero[data-face="niveling"] .l, .l[data-face="niveling"] { font-family: var(--u-chakra); text-transform: uppercase; color: #5b8cff; }
.u-hero[data-face="papo"] .l, .l[data-face="papo"] { font-family: var(--u-jakarta); font-weight: 800; text-transform: lowercase; color: #ee7f12; }
.u-hero[data-face="folia"] .l { color: #ffd23f; }
.u-hero[data-face="sabbatai"] .l { color: #f2f2f2; }
.u-hero[data-face="geb"] .l { color: #1b1916; }
.u-hero[data-face="passus"] .l { color: #141414; }
.u-hero[data-face="niveling"] .l { color: #e7ecf7; text-shadow: 0 0 40px #5b8cff88; }
.u-hero[data-face="papo"] .l { color: #2b211d; }

/* Niveling: the System */
.niv-bg {
  background-color: #05070d;
  background-image: radial-gradient(60% 40% at 50% 0%, #5b8cff1f, transparent 70%), linear-gradient(#5b8cff0b 1px, transparent 1px), linear-gradient(90deg, #5b8cff0b 1px, transparent 1px);
  background-size: 100% 100%, 44px 44px, 44px 44px;
}
.sys { background: #0b1120f0; border: 1px solid #5b8cff73; box-shadow: inset 0 0 40px -12px #5b8cff40; border-radius: 4px; }
.sys-tab { border: 1px solid #e7ecf799; padding: .3rem 1.4rem; font: 700 .8rem var(--u-chakra); letter-spacing: .3em; text-transform: uppercase; color: #e7ecf7; }
.sys-btn { display: inline-flex; justify-content: center; border: 1px solid #5b8cff80; padding: .8rem 1.4rem; font: 700 .85rem var(--u-chakra); letter-spacing: .14em; text-transform: uppercase; color: #e7ecf7; background: #0e1420; transition: background .2s, color .2s; }
.sys-btn:hover, .sys-btn-on { background: #5b8cff; color: #05070d; }

/* Chrome per universe */
.u-nav { font-family: var(--u-home); color: #111; transition: color .4s; mix-blend-mode: normal; }
.u-pill { border-radius: 999px; background: #8881; transition: background .4s, border-radius .4s, box-shadow .4s; }
html[data-u="home"] .u-nav:has(+ section .u-hero[data-face="folia"]), html[data-u="home"] .u-nav:has(+ section .u-hero[data-face="sabbatai"]), html[data-u="home"] .u-nav:has(+ section .u-hero[data-face="niveling"]) { color: #f2f2f2; }
html[data-u="niveling"] .u-nav { color: #e7ecf7; font-family: var(--u-chakra); text-transform: uppercase; letter-spacing: .1em; }
html[data-u="niveling"] .u-pill { border-radius: 2px; background: #0e1420; box-shadow: inset 0 0 0 1px #5b8cff66; }
html[data-u="papo"] .u-nav { color: #2b211d; font-family: var(--u-jakarta); font-weight: 700; }
html[data-u="papo"] .u-pill { background: #ee7f12; color: #1a1206; }

/* Cursor */
.u-cursor { width: 10px; height: 10px; margin: -5px 0 0 -5px; border-radius: 50%; background: #111; border: 0 solid transparent; mix-blend-mode: difference; filter: invert(1); transition: width .3s, height .3s, margin .3s, border-radius .3s, background-color .3s; }
html[data-u="niveling"] .u-cursor { width: 22px; height: 22px; margin: -11px 0 0 -11px; border-radius: 1px; background: transparent; border: 1.5px solid #5b8cff; mix-blend-mode: normal; filter: none; }
html[data-u="papo"] .u-cursor { width: 18px; height: 18px; margin: -9px 0 0 -9px; background: #ee7f12; border: 2px solid #2b211d; mix-blend-mode: normal; filter: none; }
`;
