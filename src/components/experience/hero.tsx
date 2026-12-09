"use client";

import { useEffect, useRef } from "react";
import type { Dictionary } from "@/content";
import { createOre } from "@/lib/ore";
import { gsap, finePointer, reducedMotion } from "@/lib/motion";

export function Hero({ t, name }: { t: Dictionary; name: string }) {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const hint = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = section.current!;
    const reduce = reducedMotion();
    const fine = finePointer();
    if (hint.current) hint.current.textContent = fine ? t.hero.hint : t.hero.hintTouch;

    const ore = createOre(canvas.current!, {
      pointerTarget: el,
      ghost: !reduce,
      still: reduce,
      quality: fine ? 0.7 : 0.5,
    });

    const ctx = gsap.context(() => {
      if (reduce) return;
      // The name is "refined": letters rise and gain weight, thin to solid.
      gsap.fromTo(
        "[data-letter]",
        { yPercent: 105, "--w": 100 },
        { yPercent: 0, "--w": 560, duration: 1.4, ease: "expo.out", stagger: 0.045, delay: 0.15 },
      );
      gsap.from("[data-hero-fade]", { opacity: 0, y: 16, duration: 1, ease: "power3.out", stagger: 0.08, delay: 0.7 });
      gsap.fromTo(canvas.current, { opacity: 0 }, { opacity: 1, duration: 2, ease: "power2.out" });

      // Leaving the intro: the name drifts up slower than the page, the stone darkens.
      gsap.to("[data-hero-name]", {
        yPercent: -35,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
      });
      gsap.to(canvas.current, {
        opacity: 0.25,
        scale: 1.08,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
      });
    }, el);

    return () => {
      ctx.revert();
      ore?.destroy();
    };
  }, [t]);

  const words = name.split(" ");

  return (
    <section
      ref={section}
      id="top"
      data-chapter="0"
      data-bg="#0b0a09"
      data-fg="#ece6da"
      data-accent="#c9a25a"
      data-muted="#8d867b"
      className="chapter relative flex min-h-svh flex-col justify-end overflow-hidden"
    >
      <canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full origin-center" />

      <div className="pointer-events-none relative grid grid-cols-12 gap-x-4 px-5 pt-28 md:px-10">
        <p data-hero-fade className="mono col-span-12 text-[var(--muted)] md:col-span-3">
          {t.hero.role}
          <br />
          {t.hero.location}
        </p>
        <p
          data-hero-fade
          className="col-span-11 mt-10 max-w-[18ch] text-[clamp(1.6rem,3vw,2.6rem)] leading-[1.05] tracking-[-0.03em] md:col-span-5 md:col-start-8 md:mt-0"
        >
          {t.hero.statement}
        </p>
      </div>

      <h1
        data-hero-name
        aria-label={name}
        className="hero-name relative mt-auto px-3 pb-3 pt-16 leading-[0.8] tracking-[-0.065em] md:whitespace-nowrap md:px-6 md:pb-4"
      >
        {words.map((word, wi) => (
          <span key={wi} aria-hidden className="block overflow-hidden whitespace-nowrap md:inline-block md:pr-[0.2em] md:last:pr-0">
            {[...word].map((ch, i) => (
              <span key={i} data-letter className="hero-letter inline-block">
                {ch}
              </span>
            ))}
          </span>
        ))}
      </h1>

      <div className="pointer-events-none relative flex items-end justify-between px-5 pb-5 md:px-10 md:pb-7">
        <span data-hero-fade className="mono flex items-center gap-2 text-[var(--muted)]">
          <span className="size-1.5 rounded-full bg-[var(--accent)]" />
          <span ref={hint}>{t.hero.hint}</span>
        </span>
        <span data-hero-fade className="mono text-[var(--muted)]">
          {t.hero.scroll} ↓
        </span>
      </div>
    </section>
  );
}
