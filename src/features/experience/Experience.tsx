"use client";

/**
 * The Experience Engine: ties scroll, the state machine, the space and the universes
 * together. Everything here is derived from the `projects` it receives; no project is
 * named in this file.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ProjectDefinition } from "@/core/types";
import { layoutPortals } from "@/engine/layout";
import { APPROACH, TAIL, createJourney, nearestStop, nextStop, sectionAt, sectionProgress, segmentAt, viewProgress, type Section } from "@/engine/path";
import { createWheelGesture } from "@/engine/gesture";
import { detectQuality, type Quality } from "@/engine/quality";
import type { SpaceController } from "@/engine/space/scene";
import { dispatch, frame, getState, useExperience } from "@/engine/store";
import { gsap } from "@/lib/motion";
import { preloadUniverse } from "@/projects/universes";
import { Hud } from "./Hud";
import { SpaceNav } from "./SpaceNav";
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
  about: React.ReactNode;
  outro: React.ReactNode;
}

export function Experience({ projects, initial, basePath, projectBase, children, hero, about, outro }: ExperienceProps) {
  const projectPath = useCallback((slug: string) => projectBase + slug, [projectBase]);
  const [quality, setQuality] = useState<Quality | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRefs = useRef<(HTMLElement | null)[]>([]);
  const heroRef = useRef<HTMLDivElement>(null);
  const aboutRef = useRef<HTMLDivElement>(null);
  const contactRef = useRef<HTMLDivElement>(null);
  const [section, setSection] = useState<Section>("inicio");
  const rootRef = useRef<HTMLDivElement>(null);
  const jumping = useRef(false);
  const syncRef = useRef<() => void>(() => {});
  const space = useRef<SpaceController | null>(null);
  const layer = useRef<UniverseLayerHandle>(null);
  const flight = useRef<gsap.core.Tween | null>(null);
  /** Progress the current flight is heading for. */
  const dest = useRef(0);
  const state = useExperience();

  const placements = useMemo(() => layoutPortals(projects), [projects]);
  const journey = useMemo(() => createJourney(placements), [placements]);
  // Every technology across the projects, and which portals used it (the constellation)
  const techs = useMemo(() => {
    const m = new Map<string, number[]>();
    projects.forEach((p, i) => p.stack.forEach((s) => m.set(s, [...(m.get(s) ?? []), i])));
    return [...m].map(([name, portals]) => ({ name, portals }));
  }, [projects]);
  const index = useCallback((slug: string | null) => projects.findIndex((p) => p.slug === slug), [projects]);

  // Measured from the track itself, in svh: on a phone innerHeight changes as the browser's
  // bar folds, and with it the far stops (contact) ended up past the end of the page
  const unitRef = useRef<HTMLDivElement>(null);
  const segPx = () => unitRef.current?.getBoundingClientRect().height || window.innerHeight * SEGMENT_VH;
  /** Progress the page is scrolled to. The very end is always the last stop. */
  const progress = () => {
    const last = journey.length + TAIL;
    const end = document.documentElement.scrollHeight - window.innerHeight;
    if (end > 0 && window.scrollY >= end - 2) return last;
    return Math.min(window.scrollY / segPx(), last);
  };
  const scrollToT = (t: number) => window.scrollTo(0, t * segPx());

  const lock = (on: boolean) => {
    document.documentElement.style.overflow = on ? "hidden" : "";
  };

  // ---- entering and leaving universes ------------------------------------------------

  const dive = useRef<gsap.core.Tween | null>(null);

  /** Dive into portal i (in view) and open its universe as the camera reaches the surface. */
  const enter = useCallback(
    (i: number, opts: { instant?: boolean } = {}) => {
      const p = projects[i];
      if (!p || !dispatch({ type: "ENTER", id: p.slug })) return;
      flight.current?.kill();
      dive.current?.kill();
      lock(true);
      preloadUniverse(p.universe?.component);
      frame.diveIndex = i;
      const open = () =>
        layer.current?.open(space.current?.project(i) ?? null, opts.instant ?? false, () => {
          dispatch({ type: "ENTERED" });
          space.current?.setPaused(true);
        });
      if (opts.instant) {
        frame.dive = 1;
        open();
      } else {
        let opened = false;
        dive.current = gsap.to(frame, {
          dive: 1,
          duration: 1.25,
          ease: "power2.in",
          onUpdate: () => {
            if (!opened && frame.dive > 0.82) {
              opened = true;
              open();
            }
          },
        });
      }
      if (window.location.pathname !== projectPath(p.slug)) window.history.pushState({ slug: p.slug }, "", projectPath(p.slug));
      document.title = p.seo.title;
    },
    [projects, projectPath],
  );

  /**
   * Leave the universe: the camera pulls back out of the portal and stops in front of it.
   * `onward`: the content has already scrolled away (the runway), so it just fades;
   * otherwise it folds back into the portal's outline.
   */
  const leave = useCallback(
    (onward: boolean, then?: () => void) => {
      const s = getState();
      const i = index(s.active);
      if (i < 0 || !dispatch({ type: "EXIT" })) return;
      dive.current?.kill();
      space.current?.setPaused(false);
      lock(false);
      scrollToT(viewProgress(i));
      frame.goal = viewProgress(i);
      frame.diveIndex = i;
      // Out of the portal no dive is left: while one was still set, no portal showed its button
      const out = () => {
        frame.diveIndex = -1;
      };
      dive.current = gsap.to(frame, { dive: 0, duration: onward ? 0.6 : 1.1, ease: "power2.out", onComplete: out });
      layer.current?.close(onward ? null : () => space.current?.project(i) ?? null, () => {
        dispatch({ type: "EXITED" });
        if (window.location.pathname !== basePath) window.history.pushState({}, "", basePath);
        document.title = initialTitle.current;
        then?.();
      });
    },
    [index, basePath],
  );

  /** Fly to journey progress `to`, heading for portal i. The flight crosses other portals without opening them. */
  const travel = useCallback((id: string, to: number, onDone?: () => void) => {
    dest.current = to;
    dispatch({ type: "FLY", id });
    flight.current?.kill();
      const from = progress();
      const proxy = { t: from };
      flight.current = gsap.to(proxy, {
        t: to,
        duration: Math.min(1.1 + Math.abs(to - from) * 0.55, 4),
        ease: "power2.inOut",
        onUpdate: () => scrollToT(proxy.t),
        onComplete: () => {
          flight.current = null;
          onDone?.();
        },
      });
  }, []);

  const fly = useCallback(
    (i: number, to: number, onDone?: () => void) => {
      preloadUniverse(projects[i].universe?.component);
      travel(projects[i].slug, to, onDone);
    },
    [projects, travel],
  );

  /**
   * Travel to a section of the space. Along the journey the flight is the scroll itself;
   * the about and contact stations lie off it, so the camera flies straight there on an
   * arc and their panels only show on arrival.
   */
  const flyTo = useCallback(
    (id: string, to: number) => {
      const from = progress();
      const off = journey.length + 0.3;
      dest.current = to;
      if (from < off && to < off) return travel(id, to, () => dispatch({ type: "CANCEL" }));
      if (!space.current) return;
      flight.current?.kill();
      flight.current = null;
      dispatch({ type: "FLY", id });
      jumping.current = true;
      setSection(sectionAt(journey, to));
      // What is on screen fades as the camera leaves
      gsap.to([heroRef.current, aboutRef.current, contactRef.current].filter(Boolean), { opacity: 0, duration: 0.35, ease: "power1.out" });
      scrollToT(to);
      space.current.travelTo(to, Math.min(2.2 + Math.abs(to - from) * 0.12, 3.4), () => {
        jumping.current = false;
        dispatch({ type: "CANCEL" });
        const root = rootRef.current;
        root?.setAttribute("data-arriving", "");
        syncRef.current();
        window.setTimeout(() => root?.removeAttribute("data-arriving"), 800);
      });
    },
    [journey, travel],
  );

  const toSection = useCallback(
    (id: Section) => {
      const go2 = () => flyTo(`section:${id}`, sectionProgress(journey, id));
      const s = getState();
      if (s.phase === "universe" || s.phase === "entering") return leave(false, go2);
      if (s.phase === "space" || s.phase === "approaching") go2();
    },
    [journey, leave, flyTo],
  );

  /** One gesture, one stop: the next or previous resting place, never anywhere between. */
  const step = useCallback(
    (dir: 1 | -1) => {
      const s = getState();
      if (jumping.current || (s.phase !== "space" && s.phase !== "approaching")) return;
      // Mid-flight, count from where it is heading, so turning back works at once
      const at = flight.current ? dest.current : progress();
      const to = nextStop(journey, at, dir);
      if (to !== null) flyTo("stop", to);
    },
    [journey, flyTo],
  );

  /** Fly to the view in front of portal i, without entering. */
  const look = useCallback(
    (i: number) => {
      if (getState().phase !== "space" || i < 0 || i >= projects.length) return;
      fly(i, viewProgress(i), () => dispatch({ type: "CANCEL" }));
    },
    [projects.length, fly],
  );

  /**
   * Navigate to portal i. Scrolling only travels; this is how a universe opens: a click on
   * the portal in view dives into it, a click on any other one flies to it first.
   */
  const go = useCallback(
    (i: number) => {
      const s = getState();
      if (!projects[i]) return;
      if (s.phase === "universe" || s.phase === "entering") {
        if (s.active === projects[i].slug) return;
        leave(false, () => look(i));
        return;
      }
      if (s.phase === "exiting") return;
      const t = progress();
      const inView = segmentAt(journey, t) === i && Math.abs(t - viewProgress(i)) < 0.15;
      if (inView) enter(i);
      else look(i);
    },
    [projects, journey, leave, look, enter],
  );

  const initialTitle = useRef("");

  // While the runway scrolls the universe away, the space runs again and the camera backs out
  const onRunway = useCallback((k: number) => {
    if (getState().phase !== "universe") return;
    space.current?.setPaused(k <= 0);
    dive.current?.kill();
    frame.dive = 1 - k * 0.9;
  }, []);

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
          constellation: techs,
          onFail: () => setQuality("fallback"),
        });
      } catch {
        setQuality("fallback");
        return;
      }
      const i = index(initial ?? null);
      if (i >= 0) {
        dispatch({ type: "READY" });
        scrollToT(viewProgress(i));
        frame.goal = frame.t = viewProgress(i);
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
    const onScroll = () => {
      const s = getState();
      if (s.phase === "universe" || s.phase === "entering" || s.phase === "exiting" || jumping.current) return;
      const t = progress();
      frame.goal = t;
      const seg = segmentAt(journey, t);
      if (t - seg > APPROACH * 0.4) preloadUniverse(projects[seg]?.universe?.component);
      if (heroRef.current) {
        const k = Math.min(1, t / 0.28);
        heroRef.current.style.opacity = String(1 - k);
        heroRef.current.style.transform = `translate3d(0, ${-k * 40}px, 0) scale(${1 + k * 0.04})`;
        heroRef.current.style.visibility = k >= 1 ? "hidden" : "visible";
      }
      // About and contact appear as the camera turns past the last portal
      const tail = t - journey.length;
      const clamp = (x: number) => Math.min(1, Math.max(0, x));
      reveal(aboutRef.current, Math.min(clamp((tail - 0.45) / 0.35), 1 - clamp((tail - 1.15) / 0.25)));
      reveal(contactRef.current, clamp((tail - 1.55) / 0.35));
      const sec = sectionAt(journey, t);
      setSection((prev) => (prev === sec ? prev : sec));
    };
    const reveal = (el: HTMLElement | null, k: number) => {
      if (!el) return;
      el.style.opacity = k.toFixed(3);
      el.style.transform = `translate3d(0, ${((1 - k) * 28).toFixed(1)}px, 0)`;
      el.style.visibility = k > 0.01 ? "visible" : "hidden";
      el.toggleAttribute("data-on", k > 0.6);
      if (el === aboutRef.current && k < 0.3 && frame.lit.length) {
        frame.lit = [];
        frame.litTech = -1;
      }
    };
    onScroll();
    syncRef.current = onScroll;
    // ---- stops: the page rests only at the opening, in front of a portal, at about or at contact
    const gesture = createWheelGesture();
    const inUniverse = () => getState().phase === "universe";
    const isBusy = () => jumping.current || getState().phase !== "space";
    /** Something under the pointer (a tall panel on a small screen) that can still scroll that way. */
    const scrollsInside = (target: EventTarget | null, dir: number) => {
      for (let el = target as HTMLElement | null; el && el !== document.body; el = el.parentElement) {
        if (el.scrollHeight <= el.clientHeight + 1 || !/auto|scroll/.test(getComputedStyle(el).overflowY)) continue;
        if (dir > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
      }
      return false;
    };
    const onWheel = (e: WheelEvent) => {
      if (inUniverse() || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (scrollsInside(e.target, e.deltaY)) return gesture.hold(e.deltaY, e.timeStamp);
      e.preventDefault();
      const dir = gesture.push(e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY, e.timeStamp, isBusy());
      if (dir) step(dir);
    };
    let touchY: number | null = null;
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches.length === 1 && !inUniverse() ? e.touches[0].clientY : null;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (inUniverse() || e.touches.length !== 1) return;
      const dy = touchY === null ? 0 : touchY - e.touches[0].clientY;
      if (touchY !== null && scrollsInside(e.target, dy)) {
        touchY = null;
        return;
      }
      // Pulling down at the opening stays native (pull to refresh)
      if (dy < 0 && window.scrollY <= 0 && !isBusy()) return;
      if (e.cancelable) e.preventDefault();
      if (Math.abs(dy) < 36) return;
      touchY = null; // one step per touch
      step(dy > 0 ? 1 : -1);
    };
    // Whatever else moves the page (dragging the scrollbar) settles on the nearest stop
    let settleTimer = 0;
    const settle = () => {
      if (isBusy() || flight.current) return;
      const to = nearestStop(journey, progress());
      const end = document.documentElement.scrollHeight - window.innerHeight;
      if (Math.abs(window.scrollY - Math.min(to * segPx(), end)) > 2) travel("stop", to, () => dispatch({ type: "CANCEL" }));
    };
    const onSettle = () => {
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(settle, 160);
    };
    // Scroll is measured in viewport heights: a new height would leave the page between stops
    let rest = segPx();
    const onResize = () => {
      const next = segPx();
      if (Math.abs(next - rest) < 1) return; // only the browser's bar moved
      const t = window.scrollY / rest;
      rest = next;
      if (!isBusy()) scrollToT(nearestStop(journey, t));
    };
    const onMove = (e: PointerEvent) => {
      frame.px = (e.clientX / window.innerWidth) * 2 - 1;
      frame.py = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    const onKey = (e: KeyboardEvent) => {
      const s = getState();
      if (e.key === "Escape" && s.phase === "universe") return leave(false);
      // The browser's own key scrolling would stop anywhere: these keys move by stops
      const scrollKey = ["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End"].includes(e.key);
      if (scrollKey && s.phase !== "universe" && s.phase !== "space") e.preventDefault();
      if (s.phase !== "space" || (e.target as HTMLElement)?.closest?.("input, textarea, [role=dialog]")) return;
      const seg = segmentAt(journey, progress());
      const u = progress() - seg;
      const onControl = (e.target as HTMLElement)?.closest?.("button, a");
      const dir = e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !e.shiftKey && !onControl) ? 1 : e.key === "ArrowUp" || e.key === "PageUp" || (e.key === " " && !onControl) ? -1 : 0;
      if (dir) {
        if (scrollsInside(e.target, dir)) return;
        e.preventDefault();
        return step(dir);
      }
      if (e.key === "Home" || e.key === "End") {
        e.preventDefault();
        return toSection(e.key === "Home" ? "inicio" : "contato");
      }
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
    window.addEventListener("scroll", onSettle, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("popstate", onPop);
    // About lights portals by technology and can fly to one
    const onLit = (e: Event) => {
      const { tech, slugs } = (e as CustomEvent<{ tech: string | null; slugs: string[] }>).detail;
      frame.lit = projects.flatMap((p, i) => (slugs.includes(p.slug) ? [i] : []));
      frame.litTech = tech ? techs.findIndex((x) => x.name === tech) : -1;
    };
    const onGoTo = (e: Event) => {
      const i = projects.findIndex((p) => p.slug === (e as CustomEvent<string>).detail);
      frame.lit = [];
      frame.litTech = -1;
      if (i >= 0) look(i);
    };
    window.addEventListener("dim:lit", onLit);
    window.addEventListener("dim:go", onGoTo);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(settleTimer);
      window.removeEventListener("scroll", onSettle);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("dim:lit", onLit);
      window.removeEventListener("dim:go", onGoTo);
    };
  }, [quality, journey, projects, techs, enter, leave, go, look, step, travel, toSection, index, projectPath]);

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
    <div ref={rootRef} className="dim" data-phase={state.phase} data-quality={quality ?? "pending"}>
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
                <span className="dim-label-tap">Toque no portal para entrar</span>
                <span className="dim-label-enter" aria-hidden>
                  Ver apresentação
                </span>
              </button>
            ))}
          </div>
          <div ref={heroRef} className="dim-hero">
            {hero}
          </div>
          <div ref={aboutRef} className="dim-section" style={{ visibility: "hidden", opacity: 0 }}>
            {about}
          </div>
          <div ref={contactRef} className="dim-section" style={{ visibility: "hidden", opacity: 0 }}>
            {outro}
          </div>
          {/* Scrolls to the last section: the journey, then the turns (TAIL). The final screen is
              lvh, so the last stop is within reach whether the browser's bar is open or folded */}
          <div className="dim-track" style={{ height: `calc(${(journey.length + TAIL) * SEGMENT_VH * 100}svh + 100lvh)` }} aria-hidden>
            <div ref={unitRef} style={{ height: `${SEGMENT_VH * 100}svh` }} />
          </div>
        </>
      )}

      <Hud fallback={fallback} projects={projects} activeIndex={index(state.active)} phase={state.phase} onGo={go} onBack={() => leave(false)} onNext={() => leave(true)} projectPath={projectPath} />

      <SpaceNav current={state.phase === "universe" || state.phase === "entering" ? "projetos" : section} fallback={fallback} onGo={toSection} />

      {!fallback && <UniverseLayer ref={layer} project={active} onContinue={() => leave(true)} onRunway={onRunway} />}

      <div className="dim-fallback-content">{children}</div>
    </div>
  );
}
