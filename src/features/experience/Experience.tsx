"use client";

/**
 * The Experience Engine: ties scroll, the state machine, the space and the universes
 * together. Everything here is derived from the `projects` it receives; no project is
 * named in this file.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ProjectDefinition } from "@/core/types";
import { layoutPortals } from "@/engine/layout";
import { APPROACH, createJourney, enterProgress, segmentAt, viewProgress } from "@/engine/path";
import { detectQuality, type Quality } from "@/engine/quality";
import type { SpaceController } from "@/engine/space/scene";
import { dispatch, frame, getState, useExperience } from "@/engine/store";
import { gsap } from "@/lib/motion";
import { preloadUniverse } from "@/projects/universes";
import { Hud } from "./Hud";
import { UniverseLayer, type UniverseLayerHandle } from "./UniverseLayer";
import "./experience.css";

/** Scroll length of one segment of the journey, in viewport heights. */
const SEGMENT_VH = 2.4;

export interface ExperienceProps {
  projects: ProjectDefinition[];
  /** Project to open inside, for a direct link. */
  initial?: string;
  /** URL of the space itself. */
  basePath: string;
  /** Path prefix of project pages; a project lives at projectBase + slug. */
  projectBase: string;
  /** Server-rendered content, shown without JavaScript or WebGL. */
  children?: React.ReactNode;
  /** Hero and closing content, server-rendered and placed by the engine. */
  hero: React.ReactNode;
  outro: React.ReactNode;
}

export function Experience({ projects, initial, basePath, projectBase, children, hero, outro }: ExperienceProps) {
  const projectPath = useCallback((slug: string) => projectBase + slug, [projectBase]);
  const [quality, setQuality] = useState<Quality | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRefs = useRef<(HTMLElement | null)[]>([]);
  const heroRef = useRef<HTMLDivElement>(null);
  const space = useRef<SpaceController | null>(null);
  const layer = useRef<UniverseLayerHandle>(null);
  const flight = useRef<gsap.core.Tween | null>(null);
  const state = useExperience();

  const placements = useMemo(() => layoutPortals(projects), [projects]);
  const journey = useMemo(() => createJourney(placements), [placements]);
  const index = useCallback((slug: string | null) => projects.findIndex((p) => p.slug === slug), [projects]);

  const segPx = () => window.innerHeight * SEGMENT_VH;
  const scrollToT = (t: number) => window.scrollTo(0, t * segPx());

  const lock = (on: boolean) => {
    document.documentElement.style.overflow = on ? "hidden" : "";
  };

  // ---- entering and leaving universes ------------------------------------------------

  const enter = useCallback(
    (i: number, opts: { instant?: boolean } = {}) => {
      const p = projects[i];
      if (!p || !dispatch({ type: "ENTER", id: p.slug })) return;
      flight.current?.kill();
      lock(true);
      frame.goal = enterProgress(i);
      if (opts.instant) frame.t = frame.goal;
      const from = space.current?.project(i) ?? null;
      layer.current?.open(from, opts.instant ?? false, () => {
        dispatch({ type: "ENTERED" });
        space.current?.setPaused(true);
      });
      if (window.location.pathname !== projectPath(p.slug)) window.history.pushState({ slug: p.slug }, "", projectPath(p.slug));
      document.title = p.seo.title;
    },
    [projects, projectPath],
  );

  /** Leave the universe. `onward`: continue the journey past the portal; otherwise back out in front of it. */
  const leave = useCallback(
    (onward: boolean, then?: () => void) => {
      const s = getState();
      const i = index(s.active);
      if (i < 0 || !dispatch({ type: "EXIT" })) return;
      space.current?.setPaused(false);
      const t = onward ? Math.min(i + 1 + 0.04, journey.length) : viewProgress(i);
      lock(false);
      scrollToT(t);
      frame.goal = t;
      if (!onward) frame.t = Math.max(frame.t - 0.05, t);
      layer.current?.close(onward ? null : () => space.current?.project(i) ?? null, () => {
        dispatch({ type: "EXITED" });
        if (window.location.pathname !== basePath) window.history.pushState({}, "", basePath);
        document.title = initialTitle.current;
        then?.();
      });
    },
    [index, journey.length, basePath],
  );

  /** Fly to portal i and through it. Long trips pass through every portal on the way. */
  const go = useCallback(
    (i: number) => {
      const s = getState();
      if (s.phase === "universe" || s.phase === "entering") {
        if (s.active === projects[i]?.slug) return;
        leave(false, () => go(i));
        return;
      }
      if (s.phase === "exiting" || !projects[i]) return;
      dispatch({ type: "FLY", id: projects[i].slug });
      preloadUniverse(projects[i].universe?.component);
      flight.current?.kill();
      const from = window.scrollY / segPx();
      const to = enterProgress(i) + 0.005;
      const proxy = { t: from };
      const dist = Math.abs(to - from);
      flight.current = gsap.to(proxy, {
        t: to,
        duration: Math.min(1.2 + dist * 0.55, 4),
        ease: "power2.inOut",
        onUpdate: () => scrollToT(proxy.t),
      });
    },
    [projects, leave],
  );

  /** Fly to the view in front of portal i without entering. */
  const look = useCallback(
    (i: number) => {
      if (getState().phase !== "space" || i < 0 || i >= projects.length) return;
      flight.current?.kill();
      const proxy = { t: window.scrollY / segPx() };
      flight.current = gsap.to(proxy, { t: viewProgress(i), duration: 1.3, ease: "power2.inOut", onUpdate: () => scrollToT(proxy.t) });
    },
    [projects.length],
  );

  const initialTitle = useRef("");

  // While the runway folds the universe away, the space runs again and the camera flies on
  const onRunway = useCallback(
    (k: number) => {
      const i = index(getState().active);
      if (i < 0 || getState().phase !== "universe") return;
      space.current?.setPaused(k <= 0);
      if (k > 0) frame.goal = enterProgress(i) + k * (i + 1.04 - enterProgress(i));
    },
    [index],
  );

  // ---- boot ---------------------------------------------------------------------------

  useEffect(() => {
    initialTitle.current = document.title;
    history.scrollRestoration = "manual";
    setQuality(detectQuality());
  }, []);

  useEffect(() => {
    if (!quality || quality === "fallback") {
      return;
    }
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    let disposed = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    import("@/engine/space/scene").then(({ createSpace }) => {
      if (disposed) return;
      try {
        space.current = createSpace({
          canvas,
          stage,
          portals: projects.map((p, i) => ({ config: p.portal, placement: placements[i] })),
          journey,
          quality,
          reducedMotion: reduced,
          labels: () => labelRefs.current,
          onFail: () => setQuality("fallback"),
        });
      } catch {
        setQuality("fallback");
        return;
      }
      const i = index(initial ?? null);
      if (i >= 0) {
        dispatch({ type: "READY" });
        scrollToT(enterProgress(i));
        frame.goal = frame.t = enterProgress(i);
        enter(i, { instant: true });
        dispatch({ type: "ENTERED" });
        space.current.setPaused(true);
      } else {
        window.scrollTo(0, 0);
        frame.goal = frame.t = 0;
        dispatch({ type: "READY" });
      }
    });
    return () => {
      disposed = true;
      space.current?.dispose();
      space.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quality]);

  // ---- scroll, pointer, keyboard, history --------------------------------------------

  useEffect(() => {
    if (!quality || quality === "fallback") return;
    let prev = window.scrollY / segPx();
    const onScroll = () => {
      const s = getState();
      if (s.phase === "universe" || s.phase === "entering" || s.phase === "exiting") return;
      const t = window.scrollY / segPx();
      frame.goal = t;
      const seg = segmentAt(journey, t);
      if (t - seg > APPROACH * 0.4) preloadUniverse(projects[seg]?.universe?.component);
      // Crossing a portal's surface going forward opens its universe. Only the portal the
      // scroll stopped in counts: a long jump passes through the others.
      const at = enterProgress(seg);
      if (t > prev && prev < at && t >= at && t < seg + 1 && (s.phase === "space" || s.target === projects[seg].slug)) {
        prev = t;
        enter(seg);
        return;
      }
      prev = t;
      if (heroRef.current) {
        const k = Math.min(1, t / 0.28);
        heroRef.current.style.opacity = String(1 - k);
        heroRef.current.style.transform = `translate3d(0, ${-k * 40}px, 0) scale(${1 + k * 0.04})`;
        heroRef.current.style.visibility = k >= 1 ? "hidden" : "visible";
      }
    };
    const onWheel = () => {
      // A hand on the wheel cancels a scripted flight
      if (getState().phase === "approaching" && flight.current) {
        flight.current.kill();
        dispatch({ type: "CANCEL" });
      }
    };
    const onMove = (e: PointerEvent) => {
      frame.px = (e.clientX / window.innerWidth) * 2 - 1;
      frame.py = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    const onKey = (e: KeyboardEvent) => {
      const s = getState();
      if (e.key === "Escape" && s.phase === "universe") return leave(false);
      if (s.phase !== "space" || (e.target as HTMLElement)?.closest?.("input, textarea, [role=dialog]")) return;
      const seg = segmentAt(journey, window.scrollY / segPx());
      const u = window.scrollY / segPx() - seg;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        look(u >= APPROACH - 0.05 ? seg + 1 : seg);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        look(u > APPROACH + 0.05 ? seg : seg - 1);
      }
    };
    const onPop = () => {
      const s = getState();
      const slug = projects.find((p) => window.location.pathname === projectPath(p.slug))?.slug ?? null;
      if (slug && slug !== s.active) go(index(slug));
      else if (!slug && (s.phase === "universe" || s.phase === "entering")) leave(false);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onWheel, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onWheel);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", onPop);
    };
  }, [quality, journey, projects, enter, leave, go, look, index, projectPath]);

  // Click and hover on the canvas
  const onStageMove = (e: React.PointerEvent) => {
    if (!space.current || getState().phase !== "space") return;
    const i = space.current.pick(e.clientX, e.clientY);
    frame.hover = i;
    if (stageRef.current) stageRef.current.style.cursor = i >= 0 ? "pointer" : "";
  };
  const onStageClick = (e: React.MouseEvent) => {
    if (!space.current) return;
    const i = space.current.pick(e.clientX, e.clientY);
    if (i >= 0) go(i);
  };

  const fallback = quality === "fallback";
  const active = state.active ? projects[index(state.active)] : null;

  return (
    <div className="dim" data-phase={state.phase} data-quality={quality ?? "pending"}>
      {!fallback && (
        <>
          <div ref={stageRef} className="dim-stage" onPointerMove={onStageMove} onClick={onStageClick} aria-hidden>
            <canvas ref={canvasRef} className="dim-canvas" />
          </div>
          <div className="dim-labels" aria-label="Portais">
            {projects.map((p, i) => (
              <button
                key={p.slug}
                ref={(el) => {
                  labelRefs.current[i] = el;
                }}
                type="button"
                className="dim-label"
                style={{ visibility: "hidden" }}
                onClick={() => go(i)}
                onFocus={() => look(i)}
                onPointerEnter={() => (frame.hover = i)}
                onPointerLeave={() => (frame.hover = -1)}
              >
                <span className="dim-label-name">{p.name}</span>
                <span className="dim-label-cat">{p.category}</span>
              </button>
            ))}
          </div>
          <div ref={heroRef} className="dim-hero">
            {hero}
          </div>
          <div className="dim-track" style={{ height: `${(journey.length + 0.3) * SEGMENT_VH * 100}svh` }} aria-hidden />
          <div className="dim-outro">{outro}</div>
        </>
      )}

      <Hud fallback={fallback} projects={projects} activeIndex={index(state.active)} phase={state.phase} onGo={go} onBack={() => leave(false)} onNext={() => leave(true)} projectPath={projectPath} />

      {!fallback && <UniverseLayer ref={layer} project={active} next={active ? projects[index(active.slug) + 1] ?? null : null} onContinue={() => leave(true)} onRunway={onRunway} />}

      <div className="dim-fallback-content">{children}</div>
    </div>
  );
}
