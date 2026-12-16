"use client";

/**
 * Federal Folia's universe: the party's purple, condensed type shouting in yellow,
 * sticker borders, and the real party posters fanning out as you scroll.
 */
import { Archivo } from "next/font/google";
import { useEffect, useRef, useState } from "react";
import type { UniverseProps } from "../../core/types";
import { useReveal } from "../templates/useReveal";
import "./folia.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--ff-sans", preload: false });

const festas = [
  { name: "Ouro Loco", bg: "#ff30a8", fg: "#f2e9be" },
  { name: "Federal Fantasy", bg: "#fabf0a", fg: "#141414" },
  { name: "Baile da Igrejinha", bg: "#48d800", fg: "#141414" },
  { name: "Submundo do Federal", bg: "#ff7818", fg: "#141414" },
  { name: "Neon White Party", bg: "#9030d8", fg: "#f2e9be" },
];

function Strip({ images }: { images: string[] }) {
  const row = festas.map((f, i) => (
    <span key={f.name} className="ffu-chip" style={{ background: f.bg, color: f.fg }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={images[i]} alt="" />
      {f.name}
    </span>
  ));
  return (
    <div className="ffu-strip" aria-hidden>
      <div className="ffu-strip-track">
        {row}
        {row}
      </div>
    </div>
  );
}

export default function FoliaUniverse({ project: p, scroller }: UniverseProps) {
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const deck = useRef<HTMLDivElement>(null);
  useReveal(root, scroller);
  const posters = p.assets.gallery ?? [];

  // The posters fan out while their section crosses the screen
  useEffect(() => {
    const el = deck.current;
    if (!el || !scroller) return;
    const cards = Array.from(el.querySelectorAll<HTMLElement>(".ffu-poster"));
    const n = cards.length;
    const onScroll = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const k = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height * 0.4)));
      const e = k * k * (3 - 2 * k);
      const spread = Math.min(window.innerWidth * 0.17, 250);
      cards.forEach((c, i) => {
        const o = i - (n - 1) / 2;
        c.style.transform = `translate3d(${o * spread * e}px, ${Math.abs(o) * 26 * e}px, 0) rotate(${o * 7 * e + (1 - e) * (i % 2 ? 4 : -4)}deg)`;
      });
    };
    onScroll();
    scroller.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      scroller.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [scroller]);

  const blocks = [
    { label: "O desafio", text: p.content.challenge, bg: "#ff30a8", fg: "#f2e9be", r: -1.5 },
    { label: "O que fiz", text: p.content.solution, bg: "#fabf0a", fg: "#141414", r: 1 },
    { label: "No ar", text: p.content.result, bg: "#48d800", fg: "#141414", r: -0.8 },
  ];

  return (
    <article ref={setRoot} className={`ffu ${archivo.variable}`}>
      <Strip images={posters} />
      <header className="ffu-open">
        <div className="ffu-rays" aria-hidden />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="ffu-logo" src="/u/folia/logo-folia.webp" alt="Federal Folia" />
        <p className="ffu-sticker ffu-sticker-a" data-reveal>
          {p.category}
        </p>
        <p className="ffu-sticker ffu-sticker-b" data-reveal>
          {p.role}
        </p>
        <h1 className="ffu-title" data-reveal>
          {p.content.line}
        </h1>
      </header>

      <section className="ffu-deck-wrap" aria-label="Cartazes das festas">
        <div ref={deck} className="ffu-deck">
          {posters.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={src} src={src} alt={`Cartaz: ${festas[i]?.name ?? "festa"}`} className="ffu-poster" style={{ zIndex: i === 2 ? 5 : 5 - Math.abs(i - 2) }} />
          ))}
        </div>
      </section>

      <section className="ffu-story">
        {blocks.map((b) => (
          <div key={b.label} className="ffu-card" style={{ background: b.bg, color: b.fg, rotate: `${b.r}deg` }} data-reveal>
            <h2 className="ffu-card-label">{b.label}</h2>
            <p>{b.text}</p>
          </div>
        ))}
      </section>

      <section className="ffu-list-wrap">
        <h2 className="ffu-display" data-reveal>
          Dentro da página
        </h2>
        <ul className="ffu-list">
          {p.highlights?.map((h) => (
            <li key={h} data-reveal>
              <span className="ffu-check" aria-hidden>
                ✓
              </span>
              {h}
            </li>
          ))}
        </ul>
      </section>

      <footer className="ffu-foot" data-reveal>
        <div className="ffu-stack">
          {p.stack.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
        {p.links.map((l) => (
          <a key={l.url} className="ffu-cta" href={l.url} target="_blank" rel="noreferrer">
            {l.label} <span aria-hidden>↗</span>
          </a>
        ))}
      </footer>
    </article>
  );
}
