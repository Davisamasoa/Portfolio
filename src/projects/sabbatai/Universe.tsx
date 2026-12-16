"use client";

/**
 * Sabbatai's universe: black and white, thin type, precise grid, and the project's own
 * WebGL specimen (the particle cloud that becomes each commodity) running through it.
 */
import { IBM_Plex_Mono, Inter_Tight } from "next/font/google";
import { useState } from "react";
import type { UniverseProps } from "../../core/types";
import { useReveal } from "../templates/useReveal";
import Specimen from "./components/Specimen";
import { specimenProps } from "./components/specimen-props";
import type { Shape } from "./components/specimens";
import "./sabbatai.css";

const sans = Inter_Tight({ subsets: ["latin"], weight: ["200", "300", "400"], variable: "--sb-sans", preload: false });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400"], variable: "--sb-mono", preload: false });

// The commodities named in the project's description, in that order
const chapters: { shape: Shape; name: string; key: "challenge" | "solution" | "highlights" | "result"; label: string }[] = [
  { shape: "gold", name: "Ouro", key: "challenge", label: "O cliente" },
  { shape: "drop", name: "Petróleo", key: "solution", label: "O que fiz" },
  { shape: "coffee", name: "Café", key: "highlights", label: "Na página" },
  { shape: "soy", name: "Soja", key: "result", label: "Depois" },
];

const symbol = (s: string) => s.replace(/[^A-Za-z]/g, "").slice(0, 2);

export default function SabbataiUniverse({ project: p, scroller }: UniverseProps) {
  const [root, setRoot] = useState<HTMLElement | null>(null);
  useReveal(root, scroller);
  return (
    <article ref={setRoot} className={`sbu ${sans.variable} ${mono.variable}`}>
      <Specimen />

      <header className="sbu-open">
        <p className="sbu-label" data-reveal>
          {p.category}, {p.role}
        </p>
        <h1 className="sbu-name" data-reveal>
          {p.name}
        </h1>
        <div id="sbu-f0" className="sbu-frame sbu-frame-open" {...specimenProps("ore", "sbu-f0")} />
        <p className="sbu-line" data-reveal>
          {p.content.line}
        </p>
        <p className="sbu-coord" aria-hidden>
          <span>Minério</span>
          <span>00</span>
        </p>
      </header>

      {chapters.map((c, i) => (
        <section key={c.shape} className="sbu-chapter" data-side={i % 2 ? "r" : "l"}>
          <div id={`sbu-f${i + 1}`} className="sbu-frame" {...specimenProps(c.shape, `sbu-f${i + 1}`)} />
          <div className="sbu-text">
            <p className="sbu-label" data-reveal>
              {String(i + 1).padStart(2, "0")}&nbsp;&nbsp;{c.label}
            </p>
            <h2 className="sbu-commodity" data-reveal>
              {c.name}
            </h2>
            {c.key === "highlights" ? (
              <ul className="sbu-list">
                {p.highlights?.map((h) => (
                  <li key={h} data-reveal>
                    {h}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="sbu-body" data-reveal>
                {p.content[c.key]}
              </p>
            )}
          </div>
        </section>
      ))}

      <section className="sbu-table" {...specimenProps("dust", undefined, 0)}>
        <p className="sbu-label" data-reveal>
          Tecnologias
        </p>
        <ol className="sbu-cells">
          {p.stack.map((s, i) => (
            <li key={s} data-reveal style={{ transitionDelay: `${i * 50}ms` }}>
              <span className="sbu-cell-n">{i + 1}</span>
              <span className="sbu-cell-sym">{symbol(s)}</span>
              <span className="sbu-cell-name">{s}</span>
            </li>
          ))}
        </ol>
        <div className="sbu-links" data-reveal>
          {p.links.map((l) => (
            <a key={l.url} href={l.url} target="_blank" rel="noreferrer">
              {l.label} <span aria-hidden>↗</span>
            </a>
          ))}
        </div>
      </section>
    </article>
  );
}
