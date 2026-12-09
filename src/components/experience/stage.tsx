"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, reducedMotion } from "@/lib/motion";

/**
 * Runs once for the whole page: smooth scroll, the change of atmosphere
 * between chapters, and the chapter counter.
 */
export function Stage({ chapters }: { chapters: string[] }) {
  useEffect(() => {
    const root = document.documentElement;
    const reduce = reducedMotion();
    root.classList.add("js-stage");

    let lenis: Lenis | null = null;
    const tick = (time: number) => lenis?.raf(time * 1000);
    if (!reduce) {
      lenis = new Lenis({ lerp: 0.1, anchors: { offset: 0 } });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    // Atmosphere: each chapter carries its colours; the page fades between them.
    const apply = (el: HTMLElement) => {
      const d = el.dataset;
      gsap.to(root, {
        "--bg": d.bg,
        "--fg": d.fg,
        "--accent": d.accent,
        "--muted": d.muted,
        duration: reduce ? 0 : 0.9,
        ease: "power2.out",
        overwrite: true,
      });
    };
    const label = document.querySelector<HTMLElement>("[data-chapter-label]");
    const num = document.querySelector<HTMLElement>("[data-chapter-num]");
    const triggers = [
      ...gsap.utils.toArray<HTMLElement>("[data-bg]").map((el) =>
        ScrollTrigger.create({
          trigger: el,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) => self.isActive && apply(el),
        }),
      ),
      ...gsap.utils.toArray<HTMLElement>("[data-chapter]").map((el) =>
        ScrollTrigger.create({
          trigger: el,
          start: "top 50%",
          end: "bottom 50%",
          onToggle: (self) => {
            if (!self.isActive) return;
            const i = Number(el.dataset.chapter);
            if (label) label.textContent = chapters[i];
            if (num) num.textContent = String(i + 1).padStart(2, "0");
          },
        }),
      ),
    ];

    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);

    return () => {
      triggers.forEach((t) => t.kill());
      gsap.ticker.remove(tick);
      lenis?.destroy();
      window.removeEventListener("load", refresh);
      root.classList.remove("js-stage");
    };
  }, [chapters]);

  return null;
}
