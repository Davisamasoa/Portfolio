"use client";

/**
 * Floating navigation between the sections of the space. Each one is a place on the
 * journey; going there flies the camera, which turns on the way (up for about, around
 * for contact). Without the engine the links are plain anchors into the fallback page.
 */
import { useLayoutEffect, useRef } from "react";
import type { Section } from "@/engine/path";

const ITEMS: [Section, string][] = [
  ["inicio", "Início"],
  ["projetos", "Projetos"],
  ["sobre", "Sobre mim"],
  ["contato", "Contato"],
];

export function SpaceNav({ current, fallback, onGo }: { current: Section; fallback: boolean; onGo: (id: Section) => void }) {
  const list = useRef<HTMLUListElement>(null);
  const pill = useRef<HTMLSpanElement>(null);

  // The highlight slides to the current section
  useLayoutEffect(() => {
    const place = () => {
      const nav = pill.current?.parentElement;
      const a = list.current?.querySelector<HTMLElement>(`[data-id="${current}"]`);
      if (!a || !nav || !pill.current) return;
      // Measured from the nav's padding box, where the highlight is positioned
      const n = nav.getBoundingClientRect();
      const r = a.getBoundingClientRect();
      pill.current.style.width = `${r.width}px`;
      pill.current.style.height = `${r.height}px`;
      pill.current.style.transform = `translate(${r.left - n.left - nav.clientLeft}px, ${r.top - n.top - nav.clientTop}px)`;
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [current]);

  return (
    <nav className="dim-nav" aria-label="Seções">
      <span ref={pill} className="dim-nav-pill" aria-hidden />
      <ul ref={list}>
        {ITEMS.map(([id, label]) => (
          <li key={id}>
            <a
              href={`#fb-${id}`}
              data-id={id}
              aria-current={current === id ? "true" : undefined}
              onClick={(e) => {
                if (fallback) return;
                e.preventDefault();
                onGo(id);
              }}
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
