"use client";

/**
 * The template universe. Any project without a custom one gets this: its theme colours,
 * its cover, its own words. Finished enough to stand on its own.
 */
import { useState } from "react";
import type { UniverseProps } from "../../core/types";
import { useReveal } from "./useReveal";
import "./default-universe.css";

const pad = (n: number) => String(n).padStart(2, "0");

export default function DefaultUniverse({ project: p, scroller }: UniverseProps) {
  const [root, setRoot] = useState<HTMLElement | null>(null);
  useReveal(root, scroller);
  return (
    <article ref={setRoot} className="du">
      <header className="du-open">
        <div className="du-cover" data-reveal>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.assets.cover} alt={`Tela do projeto ${p.name}`} />
        </div>
        <div className="du-title">
          <p className="du-kicker" data-reveal>
            {p.category}
            {p.status ? <span className="du-pill">{p.status}</span> : null}
          </p>
          <h1 data-reveal>{p.name}</h1>
        </div>
      </header>

      <p className="du-line" data-reveal>
        {p.content.line}
      </p>

      <section className="du-story">
        {(
          [
            ["Desafio", p.content.challenge],
            ["Solução", p.content.solution],
            ["Resultado", p.content.result],
          ] as const
        ).map(([label, text], i) => (
          <div key={label} className="du-block" data-reveal>
            <h2>
              <span>{pad(i + 1)}</span> {label}
            </h2>
            <p>{text}</p>
          </div>
        ))}
      </section>

      {p.highlights?.length ? (
        <section className="du-highlights" aria-labelledby="du-h">
          <h2 id="du-h" data-reveal>
            O que tem dentro
          </h2>
          <ol>
            {p.highlights.map((h, i) => (
              <li key={h} data-reveal style={{ transitionDelay: `${i * 60}ms` }}>
                <span>{pad(i + 1)}</span>
                {h}
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      <footer className="du-foot" data-reveal>
        <dl>
          <div>
            <dt>Papel</dt>
            <dd>{p.role}</dd>
          </div>
          <div>
            <dt>Tecnologias</dt>
            <dd className="du-stack">
              {p.stack.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </dd>
          </div>
        </dl>
        <div className="du-links">
          {p.links.map((l) => (
            <a key={l.url} href={l.url} target="_blank" rel="noreferrer">
              {l.label} <span aria-hidden>↗</span>
            </a>
          ))}
        </div>
      </footer>
    </article>
  );
}
