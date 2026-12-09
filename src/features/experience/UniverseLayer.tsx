"use client";

/**
 * Where a universe lives once its portal is crossed: a full-screen layer with its own
 * scroll, themed by the project's CSS variables. It opens as a mask growing from the
 * portal's outline. At its end an empty runway scrolls the content away, uncovering the
 * space while the camera backs out of the portal. Only the active universe is mounted.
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
  onContinue: () => void;
  onRunway: (e: number) => void;
}

const full = () => Math.hypot(window.innerWidth, window.innerHeight);
const clip = (c: { x: number; y: number; r: number }) => `circle(${c.r.toFixed(1)}px at ${c.x.toFixed(1)}px ${c.y.toFixed(1)}px)`;

export const UniverseLayer = forwardRef<UniverseLayerHandle, Props>(function UniverseLayer({ project, onContinue, onRunway }, ref) {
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
    el.style.pointerEvents = "";
    scroller.current?.scrollTo(0, 0);
    const from = req.from;
    if (req.instant || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.clipPath = "none";
      req.done();
      return;
    }
    // By now the dive has the portal's face filling the screen, so the universe dissolves in
    // over it. A mask growing from the portal's outline started smaller than that face and
    // showed the space around it, which read as a glitch.
    void from;
    el.style.clipPath = "none";
    el.style.opacity = "0";
    tween.current = gsap.to(el, {
      opacity: 1,
      duration: 0.5,
      ease: "power1.out",
      onComplete: () => req.done(),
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
      if (!to) {
        // Leaving onward: the content has already scrolled away, so it just fades
        tween.current = gsap.to(el, { opacity: 0, duration: 0.35, ease: "power1.out", onComplete: done });
        return;
      }
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      const c = { x: cx, y: cy, r: full(), k: 0 };
      const target = to();
      const from = parseCurrent(el) ?? c;
      Object.assign(c, from);
      tween.current = gsap.to(c, {
        k: 1,
        duration: 1.05,
        ease: "power3.inOut",
        onUpdate: () => {
          // Follow the portal while the camera backs away, so the universe folds into it
          const t = to() ?? target ?? { x: cx, y: cy, r: 0 };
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
  // The universe mounts as the dive starts, so it can load, but stays unseen until it opens:
  // shown early, it covered the dive and then flashed when the opening ran
  useLayoutEffect(() => {
    if (!project) return;
    const el = root.current;
    if (el && !pending.current) {
      tween.current?.kill();
      el.style.opacity = "0";
      el.style.pointerEvents = "none";
    }
    runOpen();
  }, [project, runOpen]);

  useEffect(() => setScrollEl(scroller.current), [project]);

  // The runway at the end scrolls the universe away, uncovering the space
  useEffect(() => {
    const s = scroller.current;
    const r = runway.current;
    const el = root.current;
    if (!s || !r || !el) return;
    const onScroll = () => {
      const vh = window.innerHeight;
      const top = r.offsetTop - s.scrollTop;
      const e = Math.min(1, Math.max(0, (vh - top) / r.offsetHeight));
      // The content scrolls away and the space shows through behind it, live
      const k = e;
      onRunway(k);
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
        <div ref={runway} className="dim-runway" aria-hidden />
      </div>
    </div>
  );
});

function parseCurrent(el: HTMLElement) {
  const m = /circle\(([\d.]+)px at ([\d.]+)px ([\d.]+)px\)/.exec(el.style.clipPath);
  if (!m) return null;
  return { r: Number(m[1]), x: Number(m[2]), y: Number(m[3]) };
}
