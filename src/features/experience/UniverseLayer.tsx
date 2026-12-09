"use client";

/**
 * Where a universe lives once its portal is crossed: a full-screen layer with its own
 * scroll, themed by the project's CSS variables. It opens as a mask growing from the
 * portal's outline, and at its end a runway folds it back into space while the camera
 * flies on. Only the active universe is mounted.
 */
import { Suspense, forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import type { ProjectDefinition } from "@/core/types";
import { gsap } from "@/lib/motion";
import { getUniverse } from "@/projects/universes";

type Circle = { x: number; y: number; r: number } | null;

export interface UniverseLayerHandle {
  open: (from: Circle, instant: boolean, done: () => void) => void;
  close: (to: (() => Circle) | null, done: () => void) => void;
}

interface Props {
  project: ProjectDefinition | null;
  next: ProjectDefinition | null;
  onContinue: () => void;
  onRunway: (e: number) => void;
}

const full = () => Math.hypot(window.innerWidth, window.innerHeight);
const clip = (c: { x: number; y: number; r: number }) => `circle(${c.r.toFixed(1)}px at ${c.x.toFixed(1)}px ${c.y.toFixed(1)}px)`;

export const UniverseLayer = forwardRef<UniverseLayerHandle, Props>(function UniverseLayer({ project, next, onContinue, onRunway }, ref) {
  const root = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const runway = useRef<HTMLDivElement>(null);
  const pending = useRef<{ from: Circle; instant: boolean; done: () => void } | null>(null);
  const tween = useRef<gsap.core.Tween | null>(null);
  const continued = useRef(false);
  const [scrollEl, setScrollEl] = useState<HTMLElement | null>(null);

  const runOpen = useCallback(() => {
    const el = root.current;
    const req = pending.current;
    if (!el || !req) return;
    pending.current = null;
    continued.current = false;
    tween.current?.kill();
    el.style.opacity = "1";
    scroller.current?.scrollTo(0, 0);
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const from = req.from ?? { x: cx, y: cy, r: 0 };
    if (req.instant || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.clipPath = "none";
      req.done();
      return;
    }
    const c = { ...from, r: Math.min(from.r, full()) };
    el.style.clipPath = clip(c);
    tween.current = gsap.to(c, {
      r: full(),
      x: cx,
      y: cy,
      duration: 0.85,
      ease: "power2.inOut",
      onUpdate: () => {
        el.style.clipPath = clip(c);
      },
      onComplete: () => {
        el.style.clipPath = "none";
        req.done();
      },
    });
  }, []);

  useImperativeHandle(ref, () => ({
    open(from, instant, done) {
      pending.current = { from, instant, done };
      runOpen();
    },
    close(to, done) {
      const el = root.current;
      tween.current?.kill();
      if (!el) return done();
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      const c = { x: cx, y: cy, r: full(), k: 0 };
      const target = to?.();
      const from = parseCurrent(el) ?? c;
      Object.assign(c, from);
      tween.current = gsap.to(c, {
        k: 1,
        duration: to ? 1.05 : 0.5,
        ease: to ? "power3.inOut" : "power2.in",
        onUpdate: () => {
          // Follow the portal while the camera backs away, so the universe folds into it
          const t = (to?.() ?? target) || { x: cx, y: cy, r: 0 };
          const r = from.r + (t.r - from.r) * c.k;
          const x = from.x + (t.x - from.x) * c.k;
          const y = from.y + (t.y - from.y) * c.k;
          el.style.clipPath = clip({ x, y, r });
          el.style.opacity = String(c.k > 0.75 ? 1 - (c.k - 0.75) / 0.25 : 1);
        },
        onComplete: done,
      });
    },
  }));

  // An open request made before the layer mounted runs once it has
  useLayoutEffect(() => {
    if (project) runOpen();
  }, [project, runOpen]);

  useEffect(() => setScrollEl(scroller.current), [project]);

  // The runway at the end folds the universe away as it is scrolled
  useEffect(() => {
    const s = scroller.current;
    const r = runway.current;
    const el = root.current;
    if (!s || !r || !el) return;
    const onScroll = () => {
      const vh = window.innerHeight;
      const top = r.offsetTop - s.scrollTop;
      const e = Math.min(1, Math.max(0, (vh - top) / r.offsetHeight));
      const k = Math.max(0, (e - 0.25) / 0.75);
      onRunway(k);
      if (k > 0) {
        const radius = full() * Math.pow(1 - k, 1.6);
        el.style.clipPath = clip({ x: window.innerWidth / 2, y: vh / 2, r: radius });
      } else if (!tween.current?.isActive()) el.style.clipPath = "none";
      if (k >= 0.98 && !continued.current) {
        continued.current = true;
        onContinue();
      }
    };
    s.addEventListener("scroll", onScroll, { passive: true });
    return () => s.removeEventListener("scroll", onScroll);
  }, [project, onContinue, onRunway]);

  if (!project) return null;
  const Universe = getUniverse(project.universe?.component);
  const t = project.theme;

  return (
    <div
      ref={root}
      className="dim-universe"
      data-scheme={t.colorScheme}
      style={
        {
          "--u-bg": t.background,
          "--u-fg": t.foreground,
          "--u-accent": t.accent,
          "--u-muted": t.muted,
          colorScheme: t.colorScheme,
        } as React.CSSProperties
      }
    >
      <div ref={scroller} className="dim-universe-scroll" tabIndex={-1}>
        <main id="universo" aria-label={project.name}>
          <Suspense fallback={<div className="dim-universe-loading" style={{ backgroundImage: `url(${project.portal.layers[0]})` }} />}>
            <Universe project={project} scroller={scrollEl} />
          </Suspense>
        </main>
        <div ref={runway} className="dim-runway">
          <div className="dim-runway-inner">
            <p className="dim-runway-kicker">Continue rolando</p>
            <p className="dim-runway-title">{next ? <>Próxima dimensão: {next.name}</> : <>De volta ao espaço</>}</p>
            <button type="button" className="dim-runway-btn" onClick={onContinue}>
              {next ? "Seguir viagem" : "Voltar ao espaço"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});

function parseCurrent(el: HTMLElement) {
  const m = /circle\(([\d.]+)px at ([\d.]+)px ([\d.]+)px\)/.exec(el.style.clipPath);
  if (!m) return null;
  return { r: Number(m[1]), x: Number(m[2]), y: Number(m[3]) };
}
