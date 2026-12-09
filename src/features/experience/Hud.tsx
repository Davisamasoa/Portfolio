"use client";

/**
 * Conventional navigation on top of the experience: the name (back to space), where you
 * are, previous and next, and an index of every project. Plain HTML and links, so it
 * works by keyboard, with a screen reader, and without WebGL.
 */
import { useEffect, useRef, useState } from "react";
import type { ProjectDefinition } from "@/core/types";
import type { ExperiencePhase } from "@/engine/machine";

interface Props {
  fallback: boolean;
  projects: ProjectDefinition[];
  activeIndex: number;
  phase: ExperiencePhase;
  onGo: (i: number) => void;
  onBack: () => void;
  onNext: () => void;
  projectPath: (slug: string) => string;
}

const pad = (n: number) => String(n).padStart(2, "0");
/** The address as people say it: no protocol, no www, no path. */
const host = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

export function Hud({ fallback, projects, activeIndex, phase, onGo, onBack, projectPath }: Props) {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const inside = activeIndex >= 0 && (phase === "universe" || phase === "entering");
  const active = inside ? projects[activeIndex] : null;

  useEffect(() => {
    if (!open) return;
    dialog.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
        trigger.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open]);

  const pick = (i: number) => (e: React.MouseEvent) => {
    if (fallback) return; // plain links then
    e.preventDefault();
    setOpen(false);
    onGo(i);
  };

  return (
    <>
      <header className="dim-hud" data-inside={inside || undefined}>
        {inside ? (
          <div className="dim-hud-group">
            <button type="button" className="dim-hud-btn" onClick={onBack}>
              <span aria-hidden>←</span> Espaço
            </button>
            {active && (
              <p className="dim-hud-where" aria-live="polite">
                <span>{pad(activeIndex + 1)}</span> {active.name}
              </p>
            )}
          </div>
        ) : (
          <a className="dim-hud-brand" href="#topo" onClick={(e) => (e.preventDefault(), window.scrollTo({ top: 0, behavior: "smooth" }))}>
            Davi Machado
          </a>
        )}
        <nav className={inside ? "dim-hud-nav dim-hud-group" : "dim-hud-nav"} aria-label="Projetos">
          {inside && activeIndex > 0 && (
            <button type="button" className="dim-hud-btn dim-hud-step" onClick={() => onGo(activeIndex - 1)} aria-label={`Anterior: ${projects[activeIndex - 1].name}`}>
              Anterior
            </button>
          )}
          {inside && activeIndex < projects.length - 1 && (
            <button type="button" className="dim-hud-btn dim-hud-step" onClick={() => onGo(activeIndex + 1)} aria-label={`Próxima: ${projects[activeIndex + 1].name}`}>
              Próxima
            </button>
          )}
          {active?.links[0] && (
            <a
              className="dim-hud-live"
              href={active.links[0].url}
              target="_blank"
              rel="noreferrer"
              style={{ "--c": active.portal.color } as React.CSSProperties}
              aria-label={`${active.links[0].label} (abre em nova aba)`}
            >
              <span className="dim-hud-live-dot" aria-hidden />
              <span className="dim-hud-live-host">{host(active.links[0].url)}</span>
              <span className="dim-hud-live-short">Ver site</span>
              <span className="dim-hud-live-arrow" aria-hidden>
                ↗
              </span>
            </a>
          )}
          <button ref={trigger} type="button" className="dim-hud-btn" aria-expanded={open} aria-controls="dim-index" onClick={() => setOpen((o) => !o)}>
            Índice <span className="dim-hud-count">{pad(projects.length)}</span>
          </button>
        </nav>
      </header>

      <div id="dim-index" ref={dialog} role="dialog" aria-modal="true" aria-label="Índice de projetos" className="dim-index" hidden={!open}>
        <button type="button" className="dim-index-close" onClick={() => setOpen(false)}>
          Fechar
        </button>
        <ol className="dim-index-list">
          {projects.map((p, i) => (
            <li key={p.slug} style={{ "--c": p.portal.color } as React.CSSProperties}>
              <a href={projectPath(p.slug)} onClick={pick(i)} aria-current={i === activeIndex ? "page" : undefined}>
                <span className="dim-index-n">{pad(i + 1)}</span>
                <span className="dim-index-name">{p.name}</span>
                <span className="dim-index-cat">{p.category}</span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
