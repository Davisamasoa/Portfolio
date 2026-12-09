"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/motion";

/* ------------------------------------------------------------------ data */

type World = { slug: string; name: string; href: string; cat: string; cls: string; pos: string; inner: React.ReactNode };

const worlds: World[] = [
  {
    slug: "federal-folia",
    name: "Federal Folia",
    href: "https://www.federalfolia.com",
    cat: "Landing page de evento",
    cls: "bg-[#2a0a2c] text-[#ffd23f]",
    pos: "left-[6%] top-[16%] rotate-[-6deg]",
    inner: (
      <>
        <span className="font-[family-name:var(--u-home)] text-[1.5em] font-[800] italic leading-[0.85] tracking-[-0.04em]">Federal<br />Folia</span>
        <span aria-hidden className="absolute right-[12%] top-[14%] size-[0.5em] rounded-full bg-[#ff4fa3]" />
        <span aria-hidden className="absolute bottom-[16%] right-[26%] size-[0.32em] rounded-full bg-[#3fd2ff]" />
      </>
    ),
  },
  {
    slug: "sabbatai",
    name: "Sabbatai",
    href: "https://sabbatai.in",
    cat: "Site institucional",
    cls: "bg-black text-white",
    pos: "right-[7%] top-[13%] rotate-[4deg]",
    inner: <span className="text-[0.8em] font-[300] uppercase tracking-[0.5em]">Sabbatai</span>,
  },
  {
    slug: "geb",
    name: "GEB",
    href: "https://geb-estoque.pages.dev",
    cat: "SaaS de estoque",
    cls: "bg-[#d6d0c4] text-[#1b1916] [background-image:linear-gradient(#1b191614_1px,transparent_1px),linear-gradient(90deg,#1b191614_1px,transparent_1px)] [background-size:12px_12px]",
    pos: "left-[3%] bottom-[22%] rotate-[3deg]",
    inner: (
      <span className="font-[family-name:var(--u-jet)] text-[0.75em] leading-tight">
        GEB<span className="text-[#d9531e]">/</span>estoque
        <br />
        <span className="text-[#5d574e]">bloco 0412 · 18,4 m³</span>
      </span>
    ),
  },
  {
    slug: "passus",
    name: "Agência Passus",
    href: "https://passus.in",
    cat: "Site institucional",
    cls: "bg-[#f2efe8] text-[#141414] ring-1 ring-black/10",
    pos: "right-[4%] bottom-[30%] rotate-[-3deg]",
    inner: (
      <span className="font-[family-name:var(--u-home)] text-[1.7em] font-[300] tracking-[-0.06em] [font-variation-settings:'wdth'_75]">
        Passus<span className="text-[#b3261e]">.</span>
      </span>
    ),
  },
  {
    slug: "niveling",
    name: "Niveling",
    href: "#niveling",
    cat: "App Android · RPG de treino",
    cls: "bg-[#05070d] text-[#e7ecf7] shadow-[0_0_0_1px_#5b8cff55,0_0_40px_-6px_#5b8cff]",
    pos: "left-[47%] top-[64%] rotate-[-2deg]",
    inner: (
      <>
        <span className="font-[family-name:var(--u-chakra)] text-[1em] font-[700] uppercase tracking-[0.12em]">Niveling</span>
        <span className="mt-1 block font-[family-name:var(--u-jet)] text-[0.55em] text-[#35d399]">RANK C · LV 07</span>
      </>
    ),
  },
  {
    slug: "papo-cheio",
    name: "Papo Cheio",
    href: "#papo-cheio",
    cat: "App de orçamento",
    cls: "bg-[#f5901f] text-[#2b211d]",
    pos: "right-[22%] bottom-[6%] rotate-[5deg]",
    inner: (
      <>
        <span className="font-[family-name:var(--u-jakarta)] text-[1.15em] font-[800] tracking-[-0.03em]">papo cheio</span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/u/feliz.png" alt="" className="absolute -right-[18%] -top-[38%] w-[52%] rotate-[8deg]" />
      </>
    ),
  },
];

const ranks = ["E", "D", "C", "B", "A", "S"];

const loot = [
  ["Login com Google", "comum"],
  ["Backup na nuvem", "comum"],
  ["Ligas semanais e mensais", "raro"],
  ["Duelos com amigos", "raro"],
  ["180 avatares", "épico"],
  ["Planos de treino por IA", "épico"],
  ["Assinatura Premium", "lendário"],
  ["Português, inglês e espanhol", "raro"],
  ["Site de divulgação", "comum"],
] as const;

const rarity: Record<string, string> = {
  comum: "border-[#56627c] text-[#7c8aa8]",
  raro: "border-[#5b8cff] text-[#5b8cff]",
  épico: "border-[#a43fe9] text-[#c27bf5]",
  lendário: "border-[#f2c14e] text-[#f2c14e] shadow-[0_0_24px_-6px_#f2c14e]",
};

const spends = [
  ["Café", -9],
  ["Delivery", -54],
  ["Uber", -23],
  ["Mercado", -186],
  ["Cinema", -42],
  ["Pix recebido", 120],
] as const;

const START = 1240;
const brl = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const mood = (n: number) => (n > 800 ? "feliz" : n > 400 ? "tranquilo" : n > 0 ? "preocupado" : "bravo");
const moodLine: Record<string, string> = {
  feliz: "Mês tranquilo. O Joca está dançando.",
  tranquilo: "Ainda dá. Só não exagera no delivery.",
  preocupado: "Opa. O Joca começou a fazer contas.",
  bravo: "Estourou. O Joca não está nada feliz.",
};

/* ------------------------------------------------------------- the page */

export default function Universos({ fonts }: { fonts: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [xp, setXp] = useState(40);
  const [rank, setRank] = useState(2);
  const [saldo, setSaldo] = useState(START);

  useEffect(() => {
    const el = root.current!;
    const html = document.documentElement;
    const fine = matchMedia("(pointer: fine)").matches;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanups: (() => void)[] = [];

    /* Cursor: one element, three personalities. */
    const cur = el.querySelector<HTMLElement>("[data-cursor]")!;
    if (fine) {
      const cx = gsap.quickTo(cur, "x", { duration: 0.35, ease: "power3.out" });
      const cy = gsap.quickTo(cur, "y", { duration: 0.35, ease: "power3.out" });
      let last = { x: 0, y: 0 };
      const mv = (e: PointerEvent) => {
        cx(e.clientX);
        cy(e.clientY);
        if (html.dataset.u === "papo") {
          const v = Math.min(0.5, Math.hypot(e.clientX - last.x, e.clientY - last.y) / 60);
          const a = (Math.atan2(e.clientY - last.y, e.clientX - last.x) * 180) / Math.PI;
          gsap.to(cur.firstElementChild, { scaleX: 1 + v, scaleY: 1 - v * 0.6, rotate: a, duration: 0.25, overwrite: true });
        }
        last = { x: e.clientX, y: e.clientY };
      };
      addEventListener("pointermove", mv);
      cleanups.push(() => removeEventListener("pointermove", mv));
    }

    /* Hero name: letters swell toward the pointer (weight and width axes). */
    const letters = [...el.querySelectorAll<HTMLElement>("[data-l]")];
    let raf = 0;
    let px = -9999;
    let py = -9999;
    const paint = () => {
      raf = 0;
      for (const l of letters) {
        const r = l.getBoundingClientRect();
        const d = Math.hypot(r.left + r.width / 2 - px, r.top + r.height / 2 - py);
        const k = Math.max(0, 1 - d / 420);
        const e = k * k * (3 - 2 * k);
        l.style.fontVariationSettings = `'wght' ${280 + e * 520}, 'wdth' ${75 + e * 25}, 'opsz' 96`;
        l.style.transform = `translateY(${-e * 4}%)`;
      }
    };
    const onHero = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      if (!raf) raf = requestAnimationFrame(paint);
    };
    if (fine) addEventListener("pointermove", onHero);
    else if (!reduce) {
      // No cursor on touch: a light wanders across the name instead.
      const wander = (t: number) => {
        px = innerWidth * (0.5 + 0.42 * Math.sin(t * 0.6));
        py = innerHeight * (0.5 + 0.08 * Math.sin(t * 1.3));
        if (!raf) raf = requestAnimationFrame(paint);
      };
      gsap.ticker.add(wander);
      cleanups.push(() => gsap.ticker.remove(wander));
    }
    cleanups.push(() => removeEventListener("pointermove", onHero));

    /* World tiles: float, drag and spring home; a click without a drag enters. */
    el.querySelectorAll<HTMLElement>("[data-world]").forEach((t, i) => {
      const inner = t.firstElementChild as HTMLElement;
      if (!reduce) gsap.to(inner, { y: i % 2 ? 7 : -7, duration: 2.4 + i * 0.3, yoyo: true, repeat: -1, ease: "sine.inOut" });
      let sx = 0;
      let sy = 0;
      let moved = false;
      const down = (e: PointerEvent) => {
        sx = e.clientX;
        sy = e.clientY;
        moved = false;
        t.setPointerCapture(e.pointerId);
        t.dataset.drag = "1";
      };
      const move = (e: PointerEvent) => {
        if (!t.dataset.drag) return;
        const dx = e.clientX - sx;
        const dy = e.clientY - sy;
        if (Math.hypot(dx, dy) > 6) moved = true;
        gsap.set(t, { x: dx, y: dy, rotate: dx * 0.05 });
      };
      const up = () => {
        delete t.dataset.drag;
        gsap.to(t, { x: 0, y: 0, rotate: 0, duration: 1.1, ease: "elastic.out(1, 0.35)" });
      };
      const click = (e: MouseEvent) => {
        if (moved) e.preventDefault();
      };
      t.addEventListener("pointerdown", down);
      t.addEventListener("pointermove", move);
      t.addEventListener("pointerup", up);
      t.addEventListener("click", click);
    });

    const ctx = gsap.context(() => {
      /* Entrance: the name is typeset from thin to its resting width; worlds drop in. */
      const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
      intro
        .from("[data-l]", { yPercent: 110, duration: 1.3, stagger: 0.035 }, 0.1)
        .from("[data-world]", { scale: 0, rotate: () => gsap.utils.random(-40, 40), duration: 1.3, stagger: 0.07, ease: "back.out(1.6)" }, 0.6)
        .from("[data-hero-ui]", { opacity: 0, y: 10, duration: 0.9, stagger: 0.08 }, 0.9);
      if (reduce) intro.progress(1);

      /* Hero -> Niveling: the Niveling world opens and swallows the page. */
      const tile = el.querySelector<HTMLElement>('[data-world="niveling"]')!;
      const box = () => {
        const r = tile.getBoundingClientRect();
        if (r.width) return r;
        const w = innerWidth * 0.4;
        return { left: (innerWidth - w) / 2, right: (innerWidth + w) / 2, top: innerHeight * 0.62, bottom: innerHeight * 0.62 + w * 0.6, width: w, height: w * 0.6 };
      };
      const inset = () => {
        const r = box();
        return `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round 14px)`;
      };
      const open = gsap.timeline({
        scrollTrigger: { trigger: "[data-open]", start: "top top", end: "bottom bottom", scrub: 1, invalidateOnRefresh: true },
      });
      open
        .fromTo("[data-portal]", { clipPath: inset }, { clipPath: "inset(0px 0px 0px 0px round 0px)", duration: 1, ease: "power3.inOut" }, 0)
        .fromTo("[data-portal]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.03 }, 0)
        .to("[data-hero]", { scale: 1.5, filter: "blur(6px)", duration: 1, ease: "power3.in", transformOrigin: () => {
          const r = box();
          return `${r.left + r.width / 2}px ${r.top + r.height / 2}px`;
        } }, 0)
        .from("[data-cover] > *", { y: 60, opacity: 0, stagger: 0.06, duration: 0.5 }, 0.55)
        .fromTo("[data-ring]", { scale: 0.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.8 }, 0.35);

      /* Which universe are we in: nav, cursor and page chrome follow. */
      const openEl = el.querySelector<HTMLElement>("[data-open]")!;
      const swapEl = el.querySelector<HTMLElement>("[data-swap]")!;
      const decide = () => {
        const y = scrollY;
        const u =
          y >= swapEl.offsetTop + 0.55 * (swapEl.offsetHeight - innerHeight) ? "papo" : y >= openEl.offsetTop + 0.45 * (openEl.offsetHeight - innerHeight) ? "niveling" : "home";
        if (html.dataset.u !== u) html.dataset.u = u;
      };
      decide();
      addEventListener("scroll", decide, { passive: true });
      cleanups.push(() => removeEventListener("scroll", decide));

      /* Niveling: scrolling is grinding. The HUD fills, ranks light up. */
      ScrollTrigger.create({
        trigger: "[data-niv]",
        start: "top 80%",
        end: "bottom 60%",
        onUpdate: (s) => {
          const p = s.progress;
          el.querySelector<HTMLElement>("[data-hud-fill]")!.style.transform = `scaleX(${p})`;
          el.querySelector<HTMLElement>("[data-hud-xp]")!.textContent = String(Math.round(p * 2400)).padStart(4, "0");
          el.querySelectorAll<HTMLElement>("[data-rk]").forEach((r, i) => r.toggleAttribute("data-on", p >= i / 6));
        },
      });
      gsap.utils.toArray<HTMLElement>("[data-slot]").forEach((s, i) => {
        gsap.from(s, { scale: 0.6, opacity: 0, duration: 0.5, ease: "back.out(2.4)", delay: (i % 3) * 0.08, scrollTrigger: { trigger: s, start: "top 88%" } });
      });
      gsap.from("[data-quest] > *", { x: -40, opacity: 0, stagger: 0.08, duration: 0.6, ease: "steps(6)", scrollTrigger: { trigger: "[data-quest]", start: "top 75%" } });

      /* Niveling -> Papo Cheio: the HUD grid flips tile by tile into coins, coins melt into cream. */
      const swap = gsap.timeline({ scrollTrigger: { trigger: "[data-swap]", start: "top top", end: "bottom bottom", scrub: 1 } });
      swap
        .to("[data-coin]", { rotateY: 180, duration: 0.5, ease: "power2.inOut", stagger: { grid: "auto", from: "center", amount: 0.6 } }, 0)
        .to("[data-coin-back]", { borderRadius: "0%", scale: 1.04, backgroundColor: "#f8e8da", duration: 0.4, stagger: { grid: "auto", from: "center", amount: 0.4 } }, 0.75)
        .fromTo("[data-joca-drop]", { yPercent: -260, rotate: -20 }, { yPercent: 0, rotate: 0, duration: 0.5, ease: "bounce.out" }, 1.05)
        .from("[data-pcover] > *", { y: 40, opacity: 0, stagger: 0.05, duration: 0.3, ease: "back.out(2)" }, 1.2);

      /* Papo Cheio: everything is a little bouncy. */
      gsap.utils.toArray<HTMLElement>("[data-bubble]").forEach((b) => {
        gsap.from(b, { scale: 0.4, opacity: 0, duration: 0.7, ease: "elastic.out(1, 0.5)", transformOrigin: b.dataset.bubble === "r" ? "100% 100%" : "0% 100%", scrollTrigger: { trigger: b, start: "top 85%" } });
      });
      gsap.from("[data-sticker]", { scale: 0, rotate: () => gsap.utils.random(-30, 30), stagger: 0.06, duration: 0.8, ease: "elastic.out(1, 0.45)", scrollTrigger: { trigger: "[data-stickers]", start: "top 80%" } });
    }, el);

    return () => {
      cleanups.forEach((f) => f());
      cancelAnimationFrame(raf);
      delete html.dataset.u;
      ctx.revert();
    };
  }, []);

  /* Niveling: do a set, earn XP, rank up. */
  const doSet = (e: React.MouseEvent<HTMLButtonElement>) => {
    const gain = 18 + Math.round(Math.random() * 22);
    const b = e.currentTarget.getBoundingClientRect();
    const f = document.createElement("span");
    f.textContent = `+${gain} XP`;
    f.className = "pointer-events-none fixed z-[90] font-[family-name:var(--u-jet)] text-sm font-[600] text-[#35d399]";
    f.style.left = `${b.left + Math.random() * b.width}px`;
    f.style.top = `${b.top}px`;
    document.body.appendChild(f);
    gsap.to(f, { y: -70, opacity: 0, duration: 1.1, ease: "power2.out", onComplete: () => f.remove() });
    const n = xp + gain;
    if (n >= 100 && rank < 5) {
      setRank(rank + 1);
      setXp(n - 100);
      const flash = root.current!.querySelector("[data-rankup]");
      gsap.fromTo(flash, { opacity: 1, scale: 0.8 }, { opacity: 0, scale: 1.4, duration: 1.4, ease: "expo.out" });
    } else setXp(Math.min(100, n));
  };

  /* Papo Cheio: spend the month. */
  const spend = (v: number) => {
    setSaldo((s) => s + v);
    const j = root.current!.querySelector("[data-joca]");
    gsap.fromTo(j, { scale: v < 0 ? 0.86 : 1.15, rotate: v < 0 ? -6 : 6 }, { scale: 1, rotate: 0, duration: 0.9, ease: "elastic.out(1, 0.35)" });
  };
  const m = mood(saldo);

  return (
    <div ref={root} className={`${fonts} u-root`}>
      <style>{css}</style>

      {/* Cursor */}
      <div data-cursor aria-hidden className="u-cursor pointer-events-none fixed left-0 top-0 z-[100] hidden [@media(pointer:fine)]:block">
        <div className="u-cursor-shape" />
      </div>

      {/* Navigation: always there, dressed by the universe you are in */}
      <header className="u-nav fixed inset-x-0 top-0 z-[80] flex items-center justify-between px-5 py-4 md:px-8">
        <a href="#topo" className="u-logo text-sm">Davi Machado</a>
        <nav aria-label="Projetos" className="flex items-center gap-1">
          <details className="group relative">
            <summary className="u-pill cursor-pointer list-none rounded-full px-4 py-2 text-sm">Projetos</summary>
            <ul className="u-menu absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl p-1.5 text-sm">
              {worlds.map((w) => (
                <li key={w.slug}>
                  <a href={w.href} target={w.href.startsWith("#") ? undefined : "_blank"} rel="noreferrer" className="flex justify-between rounded-xl px-3 py-2 hover:bg-current/10">
                    {w.name}
                    <span className="opacity-50">{w.href.startsWith("#") ? "↓" : "↗"}</span>
                  </a>
                </li>
              ))}
            </ul>
          </details>
          <a href="mailto:davisamasoa@gmail.com" className="u-pill rounded-full px-4 py-2 text-sm">Contato</a>
        </nav>
      </header>

      {/* ============================== HOME + opening into Niveling */}
      <section id="topo" data-open className="relative h-[260vh]">
        <div className="sticky top-0 h-svh overflow-hidden bg-[#eeebe4] text-[#111]">
          <div data-hero className="absolute inset-0">
            <div aria-hidden className="absolute inset-0 [background:radial-gradient(60%_50%_at_50%_45%,#fff8,transparent)]" />
            <h1 aria-label="Davi Machado" className="absolute inset-x-0 top-1/2 -translate-y-[56%] select-none text-center font-[family-name:var(--u-home)] text-[clamp(5.4rem,17vw,17rem)] max-md:text-[24vw] leading-[0.8] tracking-[-0.045em]">
              {["Davi", "Machado"].map((w) => (
                <span key={w} aria-hidden className="block overflow-hidden pb-[0.04em]">
                  {[...w].map((c, i) => (
                    <span key={i} data-l className="inline-block will-change-transform" style={{ fontVariationSettings: "'wght' 280, 'wdth' 75, 'opsz' 96" }}>
                      {c}
                    </span>
                  ))}
                </span>
              ))}
            </h1>

            <p data-hero-ui className="absolute left-5 top-[4.6rem] max-w-[17rem] font-[family-name:var(--u-home)] text-[0.95rem] leading-snug md:left-8">
              Desenvolvedor criativo em Ouro Preto. Faço sites, aplicações e experiências interativas.
            </p>
            <p data-hero-ui className="absolute bottom-6 left-5 max-w-[19rem] font-[family-name:var(--u-home)] text-[0.95rem] leading-snug md:left-8">
              Seis projetos, seis mundos. Arraste, clique ou role para entrar no primeiro.
            </p>
            <p data-hero-ui aria-hidden className="absolute bottom-6 right-5 font-[family-name:var(--u-jet)] text-[0.7rem] md:right-8">↓ role</p>

            {/* Worlds */}
            <ul className="absolute inset-0 text-[clamp(0.8rem,1.15vw,1.15rem)]">
              {worlds.map((w) => (
                <li key={w.slug} className={`absolute ${w.pos} hidden md:block`}>
                  <a
                    data-world={w.slug}
                    href={w.href}
                    target={w.href.startsWith("#") ? undefined : "_blank"}
                    rel="noreferrer"
                    aria-label={`${w.name}, ${w.cat}`}
                    className="group block touch-none"
                  >
                    <span className={`relative flex h-[6.2em] w-[10em] flex-col justify-center rounded-[14px] px-[1em] transition-transform duration-500 ease-[cubic-bezier(.2,.9,.3,1.4)] group-hover:scale-[1.08] ${w.cls}`}>
                      {w.inner}
                    </span>
                    <span className="mt-2 block text-center font-[family-name:var(--u-jet)] text-[0.62em] opacity-0 transition-opacity group-hover:opacity-60">{w.cat}</span>
                  </a>
                </li>
              ))}
            </ul>
            <ul className="absolute inset-x-0 bottom-20 flex gap-3 overflow-x-auto px-5 text-[0.85rem] md:hidden">
              {worlds.map((w) => (
                <li key={w.slug} className="shrink-0">
                  <a href={w.href} className={`relative flex h-[5.4em] w-[9em] flex-col justify-center overflow-hidden rounded-xl px-3 ${w.cls}`}>{w.inner}</a>
                </li>
              ))}
            </ul>
          </div>

          {/* The Niveling world, waiting inside its tile */}
          <div data-portal className="niv-bg invisible absolute inset-0 text-[#e7ecf7]">
            <div data-ring aria-hidden className="absolute left-1/2 top-1/2 size-[min(78vh,78vw)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#5b8cff]/40 shadow-[0_0_120px_10px_#5b8cff33,inset_0_0_120px_#5b8cff22]">
              <div className="absolute inset-[9%] rounded-full border border-dashed border-[#5b8cff]/30 [animation:spin_40s_linear_infinite]" />
              <div className="absolute inset-[22%] rounded-full border border-[#35d399]/20" />
            </div>
            <div data-cover className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <p className="font-[family-name:var(--u-jet)] text-[0.75rem] tracking-[0.2em] text-[#35d399]">PORTAL ABERTO · RANK C</p>
              <h2 className="mt-4 font-[family-name:var(--u-chakra)] text-[clamp(3.5rem,13vw,12rem)] font-[700] uppercase leading-[0.85] tracking-[0.02em] [text-shadow:0_0_40px_#5b8cff88]">Niveling</h2>
              <p className="mt-6 max-w-[34ch] px-6 font-[family-name:var(--u-chakra)] text-[clamp(1rem,1.5vw,1.3rem)] font-[500] text-[#aab6d3]">A academia como um RPG: cada treino é um portal, cada série vira XP.</p>
              <p className="mt-8 font-[family-name:var(--u-jet)] text-[0.7rem] text-[#7c8aa8]">PRODUTO PRÓPRIO · APP ANDROID · EM LANÇAMENTO</p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================== NIVELING */}
      <section id="niveling" data-niv className="niv-bg relative px-5 pb-40 pt-24 text-[#e7ecf7] md:px-12">
        {/* HUD */}
        <div className="u-hud pointer-events-none fixed inset-x-0 top-[4.2rem] z-[70] px-5 md:px-8">
          <div className="flex items-center gap-4 font-[family-name:var(--u-jet)] text-[0.68rem] text-[#7c8aa8]">
            <span className="text-[#e7ecf7]">LV 07</span>
            <div className="h-[6px] flex-1 overflow-hidden rounded-full bg-[#1a2338]">
              <div data-hud-fill className="h-full origin-left scale-x-0 bg-[linear-gradient(90deg,#5b8cff,#35d399)] shadow-[0_0_12px_#35d399]" />
            </div>
            <span><span data-hud-xp>0000</span> / 2400 XP</span>
          </div>
        </div>

        <div className="mx-auto grid max-w-6xl gap-24">
          {/* Quest */}
          <div data-quest className="grid gap-6 md:grid-cols-12">
            <p className="font-[family-name:var(--u-jet)] text-[0.72rem] tracking-[0.2em] text-[#f2c14e] md:col-span-3">MISSÃO PRINCIPAL</p>
            <h3 className="font-[family-name:var(--u-chakra)] text-[clamp(1.8rem,3.6vw,3.4rem)] font-[600] leading-[1.02] md:col-span-9">
              Manter a constância na academia é difícil. E se cada treino fosse uma <span className="text-[#5b8cff]">dungeon</span>?
            </h3>
            <p className="max-w-[58ch] font-[family-name:var(--u-chakra)] text-[1.1rem] leading-relaxed text-[#aab6d3] md:col-span-6 md:col-start-4">
              No Niveling, cada treino é um portal, cada exercício é um monstro e cada série vira XP, rank e recompensa.
            </p>
          </div>

          {/* Ranks + play */}
          <div className="grid items-center gap-12 md:grid-cols-2">
            <div>
              <p className="font-[family-name:var(--u-jet)] text-[0.72rem] tracking-[0.2em] text-[#7c8aa8]">DO RANK E AO RANK S</p>
              <div className="mt-5 flex gap-2">
                {ranks.map((r) => (
                  <span key={r} data-rk className="rk grid size-[clamp(2.8rem,5vw,4.5rem)] place-items-center rounded-lg border font-[family-name:var(--u-chakra)] text-[clamp(1.2rem,2.2vw,2rem)] font-[700]">
                    {r}
                  </span>
                ))}
              </div>
              <p className="mt-5 max-w-[40ch] font-[family-name:var(--u-chakra)] text-[1rem] text-[#aab6d3]">Cada rank desbloqueia um capítulo das Crônicas. Rolar esta página também conta como treino.</p>
            </div>
            <div className="relative rounded-2xl border border-[#1a2338] bg-[#0e1420]/80 p-6 backdrop-blur">
              <div data-rankup aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center rounded-2xl bg-[#f2c14e]/10 font-[family-name:var(--u-chakra)] text-4xl font-[700] text-[#f2c14e] opacity-0 [text-shadow:0_0_30px_#f2c14e]">RANK UP</div>
              <div className="flex items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/u/s5-m-curly.webp" alt="Avatar do Niveling" className="size-16 rounded-xl border border-[#5b8cff]/50 object-cover" />
                <div className="flex-1">
                  <p className="font-[family-name:var(--u-chakra)] text-lg font-[600]">Supino reto · 4 × 10</p>
                  <p className="font-[family-name:var(--u-jet)] text-[0.7rem] text-[#7c8aa8]">MONSTRO DO PORTAL · RANK {ranks[rank]}</p>
                </div>
                <span className="font-[family-name:var(--u-chakra)] text-4xl font-[700] text-[#5b8cff]">{ranks[rank]}</span>
              </div>
              <div className="mt-5 h-2 overflow-hidden rounded-full bg-[#1a2338]">
                <div className="h-full bg-[#35d399] transition-[width] duration-500 ease-out" style={{ width: `${xp}%` }} />
              </div>
              <button
                type="button"
                onClick={doSet}
                disabled={rank === 5 && xp > 90}
                className="mt-5 w-full rounded-xl bg-[#5b8cff] py-3.5 font-[family-name:var(--u-chakra)] text-base font-[700] uppercase tracking-[0.1em] text-[#05070d] shadow-[0_0_30px_-6px_#5b8cff] transition active:scale-[0.97] disabled:bg-[#f2c14e]"
              >
                {rank === 5 && xp > 90 ? "Rank S alcançado" : "Completar série"}
              </button>
            </div>
          </div>

          {/* Inventory */}
          <div>
            <div className="flex items-baseline justify-between">
              <h3 className="font-[family-name:var(--u-chakra)] text-[clamp(1.6rem,3vw,2.6rem)] font-[600]">Inventário</h3>
              <p className="font-[family-name:var(--u-jet)] text-[0.7rem] text-[#7c8aa8]">PRODUTO INTEIRO, DO CONCEITO À LOJA</p>
            </div>
            <ul className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
              {loot.map(([item, r]) => (
                <li key={item} data-slot className={`relative rounded-xl border bg-[#0e1420] p-4 ${rarity[r]}`}>
                  <p className="font-[family-name:var(--u-jet)] text-[0.62rem] uppercase tracking-[0.18em]">{r}</p>
                  <p className="mt-2 font-[family-name:var(--u-chakra)] text-[1.05rem] font-[600] text-[#e7ecf7]">{item}</p>
                </li>
              ))}
            </ul>
          </div>

          {/* Stats */}
          <div className="grid gap-10 border-t border-[#1a2338] pt-10 md:grid-cols-12">
            <dl className="grid grid-cols-2 gap-x-8 gap-y-3 font-[family-name:var(--u-jet)] text-[0.75rem] md:col-span-5">
              <dt className="text-[#7c8aa8]">CLASSE</dt><dd>Produto e desenvolvimento</dd>
              <dt className="text-[#7c8aa8]">ATRIBUTOS</dt><dd>React Native, Expo, TypeScript, Supabase, Astro</dd>
              <dt className="text-[#7c8aa8]">STATUS</dt><dd className="text-[#35d399]">Em lançamento na Google Play</dd>
            </dl>
            <div className="md:col-span-6 md:col-start-7">
              <p className="font-[family-name:var(--u-chakra)] text-[1.1rem] leading-relaxed text-[#aab6d3]">
                App Android com login Google, ligas com amigos, duelos, 180 avatares e planos gerados por IA, mais o site de divulgação. Conduzido de ponta a ponta por mim.
              </p>
              <a href="https://niveling.vercel.app" target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-3 rounded-xl border border-[#5b8cff] px-5 py-3 font-[family-name:var(--u-chakra)] font-[700] uppercase tracking-[0.1em] text-[#5b8cff] transition hover:bg-[#5b8cff] hover:text-[#05070d]">
                Abrir site do app ↗
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ============================== Niveling -> Papo Cheio */}
      <section data-swap className="relative h-[240vh]">
        <div className="sticky top-0 h-svh overflow-hidden bg-[#05070d] [perspective:900px]">
          <div className="absolute inset-0 grid grid-cols-8 grid-rows-5 md:grid-cols-12 md:grid-rows-7">
            {Array.from({ length: 96 }, (_, i) => (
              <div key={i} data-coin className={`relative [transform-style:preserve-3d] ${i >= 40 ? "max-md:hidden" : ""}`}>
                <div className="absolute inset-0 border border-[#5b8cff]/15 bg-[#05070d] [backface-visibility:hidden]" />
                <div data-coin-back className="absolute inset-0 rounded-full bg-[#f8e8da] [backface-visibility:hidden] [transform:rotateY(180deg)_scale(0.7)]" style={{ backgroundColor: i % 7 === 0 ? "#f5901f" : undefined }} />
              </div>
            ))}
          </div>
          <div data-pcover className="absolute inset-0 flex flex-col items-center justify-center text-center text-[#2b211d]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img data-joca-drop src="/u/feliz.png" alt="Joca, o mascote do Papo Cheio" className="w-[min(34vh,52vw)]" />
            <h2 className="font-[family-name:var(--u-jakarta)] text-[clamp(3.5rem,11vw,10rem)] font-[800] leading-[0.85] tracking-[-0.05em]">papo cheio</h2>
            <p className="mt-5 max-w-[30ch] px-6 font-[family-name:var(--u-jakarta)] text-[clamp(1.05rem,1.6vw,1.35rem)] font-[500]">Não quanto você gastou: quanto ainda pode gastar até o fim do mês.</p>
          </div>
        </div>
      </section>

      {/* ============================== PAPO CHEIO */}
      <section id="papo-cheio" data-papo className="relative bg-[#f8e8da] px-5 pb-32 pt-10 font-[family-name:var(--u-jakarta)] text-[#2b211d] md:px-12">
        <div className="mx-auto max-w-6xl">
          {/* Play with the month */}
          <div className="grid items-center gap-10 rounded-[2.5rem] bg-[#f0dcc8] p-6 md:grid-cols-12 md:p-12">
            <div className="md:col-span-7">
              <p className="text-sm font-[700] text-[#8f4600]">Ainda pode gastar até o fim do mês</p>
              <p className={`mt-2 text-[clamp(3rem,8vw,7rem)] font-[800] leading-none tracking-[-0.05em] tabular-nums ${saldo < 0 ? "text-[#a81f38]" : ""}`}>{brl(saldo)}</p>
              <p className="mt-3 text-lg font-[500]">{moodLine[m]}</p>
              <div className="mt-8 flex flex-wrap gap-2">
                {spends.map(([label, v]) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => spend(v)}
                    className={`rounded-full px-4 py-2.5 text-[0.95rem] font-[700] transition active:scale-90 ${v > 0 ? "bg-[#136435] text-white" : "bg-[#2b211d] text-[#f8e8da] hover:bg-[#ee7f12] hover:text-[#2b211d]"}`}
                  >
                    {label} {v > 0 ? "+" : "−"}
                    {brl(Math.abs(v)).replace(",00", "")}
                  </button>
                ))}
                <button type="button" onClick={() => setSaldo(START)} className="rounded-full px-4 py-2.5 text-[0.95rem] font-[700] underline decoration-2 underline-offset-4">
                  Começar o mês de novo
                </button>
              </div>
            </div>
            <div className="relative md:col-span-5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img data-joca src={`/u/${m}.png`} alt={`Joca, ${m}`} className="mx-auto w-[min(100%,22rem)]" />
              <p className="text-center text-sm font-[700] text-[#8f4600]">Joca está {m}</p>
            </div>
          </div>

          {/* The conversation */}
          <div className="mx-auto mt-24 grid max-w-3xl gap-4 text-[1.15rem] leading-snug">
            <p data-bubble="l" className="max-w-[85%] justify-self-start rounded-[1.6rem] rounded-bl-md bg-white px-6 py-4">
              Planilha dá trabalho e o extrato do banco só mostra o passado. Cartões, parcelas e contas fixas embaralham a conta.
            </p>
            <p data-bubble="r" className="max-w-[85%] justify-self-end rounded-[1.6rem] rounded-br-md bg-[#f5901f] px-6 py-4 font-[600]">
              Então o Papo Cheio mostra o que importa: quanto ainda dá para gastar. O saldo atualiza a cada gasto.
            </p>
            <p data-bubble="l" className="max-w-[85%] justify-self-start rounded-[1.6rem] rounded-bl-md bg-white px-6 py-4">
              E o Joca? <span className="opacity-60">Um joão-pinto com 4 humores, que reage ao ritmo dos gastos.</span>
            </p>
          </div>

          {/* Stickers */}
          <ul data-stickers className="mt-24 flex flex-wrap justify-center gap-3 text-[1.05rem] font-[800]">
            {[
              ["Previsto × real por categoria", "#3987e5", "white"],
              ["Cartões, parcelas e contas fixas", "#a43fe9", "white"],
              ["Funciona sem internet", "#199e70", "white"],
              ["Sincroniza entre celulares", "#dd3a77", "white"],
              ["Landing em Astro, tema claro e escuro", "#c98500", "#2b211d"],
            ].map(([t, bg, fg], i) => (
              <li key={t} data-sticker className="rounded-full px-5 py-3 shadow-[0_4px_0_#2b211d22]" style={{ backgroundColor: bg, color: fg, rotate: `${(i % 2 ? 1 : -1) * (2 + i)}deg` }}>
                {t}
              </li>
            ))}
          </ul>

          <div className="mt-24 flex flex-col items-start justify-between gap-8 border-t-2 border-[#2b211d] pt-8 md:flex-row md:items-end">
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-[0.95rem]">
              <dt className="font-[800]">Feito com</dt><dd>React Native, Expo, TypeScript, Supabase, Astro</dd>
              <dt className="font-[800]">Status</dt><dd>Em uso no meu dia a dia</dd>
            </dl>
            <a href="https://papo-cheio.vercel.app" target="_blank" rel="noreferrer" className="rounded-full bg-[#f5901f] px-7 py-4 text-lg font-[800] shadow-[0_5px_0_#2b211d] transition hover:translate-y-[2px] hover:shadow-[0_3px_0_#2b211d] active:translate-y-[5px] active:shadow-none">
              Abrir site do app ↗
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

/* --------------------------------------------------------- universe CSS */

const css = `
@keyframes spin { to { transform: rotate(360deg) } }
.u-root { background: #eeebe4; }
@media (pointer: fine) { .u-root, .u-root a, .u-root button, .u-root summary { cursor: none; } }

.niv-bg {
  background-color: #05070d;
  background-image:
    radial-gradient(70% 50% at 50% 0%, #5b8cff22, transparent 70%),
    linear-gradient(#5b8cff0d 1px, transparent 1px),
    linear-gradient(90deg, #5b8cff0d 1px, transparent 1px);
  background-size: 100% 100%, 48px 48px, 48px 48px;
}

/* Rank tiles */
.rk { border-color: #1a2338; color: #2a3550; transition: all .4s cubic-bezier(.2,.9,.3,1.4); }
.rk[data-on] { border-color: #5b8cff; color: #e7ecf7; background: #5b8cff22; box-shadow: 0 0 24px -4px #5b8cff; }
.rk[data-on]:last-child { border-color: #f2c14e; color: #f2c14e; background: #f2c14e1a; box-shadow: 0 0 30px -2px #f2c14e; }

/* Chrome per universe */
.u-nav { transition: color .5s, font-family .5s; font-family: var(--u-home); color: #111; }
.u-pill { background: #1111110d; transition: background .5s, border-radius .5s; }
.u-menu { background: #fff; color: #111; box-shadow: 0 20px 50px -20px #0004; }
.u-hud { opacity: 0; transform: translateY(-8px); transition: opacity .4s, transform .4s; }

html[data-u="niveling"] .u-nav { color: #e7ecf7; font-family: var(--u-chakra); text-transform: uppercase; letter-spacing: .08em; }
html[data-u="niveling"] .u-pill { background: #0e1420; border-radius: 6px; box-shadow: inset 0 0 0 1px #5b8cff55; }
html[data-u="niveling"] .u-menu { background: #0e1420; color: #e7ecf7; border-radius: 8px; box-shadow: 0 0 0 1px #5b8cff55; }
html[data-u="niveling"] .u-hud { opacity: 1; transform: none; }

html[data-u="papo"] .u-nav { color: #2b211d; font-family: var(--u-jakarta); font-weight: 800; }
html[data-u="papo"] .u-pill { background: #f5901f; box-shadow: 0 3px 0 #2b211d; }
html[data-u="papo"] .u-menu { background: #f8e8da; color: #2b211d; border-radius: 22px; box-shadow: 0 5px 0 #2b211d; }

/* Cursor personalities */
.u-cursor-shape { position: absolute; width: 12px; height: 12px; margin: -6px 0 0 -6px; border-radius: 50%; background: #111; transition: width .35s, height .35s, margin .35s, border-radius .35s, background .35s, border .35s, box-shadow .35s; }
html[data-u="niveling"] .u-cursor-shape { width: 34px; height: 34px; margin: -17px 0 0 -17px; border-radius: 2px; background: transparent; border: 1.5px solid #5b8cff; box-shadow: 0 0 14px #5b8cff88, inset 0 0 8px #5b8cff44; clip-path: polygon(0 0,35% 0,35% 8%,8% 8%,8% 35%,0 35%,0 65%,8% 65%,8% 92%,35% 92%,35% 100%,65% 100%,65% 92%,92% 92%,92% 65%,100% 65%,100% 35%,92% 35%,92% 8%,65% 8%,65% 0,100% 0,100% 100%,0 100%); }
html[data-u="papo"] .u-cursor-shape { width: 26px; height: 26px; margin: -13px 0 0 -13px; background: #f5901f; border: 2.5px solid #2b211d; }
`;
