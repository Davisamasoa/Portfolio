"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { Dictionary, Project } from "@/content";
import { gsap, reducedMotion } from "@/lib/motion";

type Labels = Dictionary["work"]["labels"];

const style = (p: Project) =>
  ({
    backgroundColor: p.theme.bg,
    color: p.theme.fg,
    "--fg": p.theme.fg,
    "--accent": p.theme.accent,
    "--muted": p.theme.muted,
  }) as CSSProperties;

function Shot({ p, className = "", sizes, tone = "" }: { p: Project; className?: string; sizes: string; tone?: string }) {
  return (
    <a
      href={p.links[0].url}
      target="_blank"
      rel="noreferrer"
      data-cursor={p.links[0].label}
      aria-label={p.links[0].label}
      className={`group block ${className}`}
    >
      <div data-shot className="relative aspect-[16/10] w-full overflow-hidden">
        <Image
          data-shot-img
          src={p.image}
          alt=""
          fill
          sizes={sizes}
          className={`scale-[1.12] object-cover object-top transition-[filter] duration-700 ${tone}`}
        />
      </div>
    </a>
  );
}

function Meta({ p, l, className = "" }: { p: Project; l: Labels; className?: string }) {
  return (
    <dl className={`mono grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 ${className}`}>
      <dt className="text-[var(--muted)]">{l.category}</dt>
      <dd>{p.category}</dd>
      <dt className="text-[var(--muted)]">{l.role}</dt>
      <dd>{p.role}</dd>
      <dt className="text-[var(--muted)]">{l.stack}</dt>
      <dd>{p.stack.join(", ")}</dd>
      {p.status && (
        <>
          <dt className="text-[var(--muted)]">Status</dt>
          <dd>{p.status}</dd>
        </>
      )}
    </dl>
  );
}

function Story({ p, l, className = "" }: { p: Project; l: Labels; className?: string }) {
  return (
    <div className={className}>
      <p className="text-[1.05rem] leading-snug">{p.result}</p>
      <details className="story mt-5">
        <summary className="mono inline-flex min-h-11 cursor-pointer list-none items-center gap-2 text-[var(--accent)]">
          <span className="story-plus" aria-hidden>
            +
          </span>
          {l.more}
        </summary>
        <div className="mt-3 space-y-4 text-[0.98rem] leading-relaxed opacity-85">
          <p>
            <strong className="mono mb-1 block font-normal text-[var(--muted)]">{l.challenge}</strong>
            {p.challenge}
          </p>
          <p>
            <strong className="mono mb-1 block font-normal text-[var(--muted)]">{l.solution}</strong>
            {p.solution}
          </p>
        </div>
      </details>
      <div className="mt-4 flex flex-wrap gap-x-6">
        {p.links.map((link) => (
          <a key={link.url} href={link.url} target="_blank" rel="noreferrer" className="link-line mono inline-flex min-h-11 items-center">
            {link.label} ↗
          </a>
        ))}
      </div>
    </div>
  );
}

function Title({ children, className = "", style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <h3 className={`-mb-[0.12em] overflow-hidden pb-[0.12em] ${className}`} style={style}>
      <span data-title className="block">
        {children}
      </span>
    </h3>
  );
}

function Index({ i, total }: { i: number; total: number }) {
  return (
    <span className="mono text-[var(--muted)]">
      {String(i + 1).padStart(2, "0")}/{String(total).padStart(2, "0")}
    </span>
  );
}

function Chapter({ p, l, i, total }: { p: Project; l: Labels; i: number; total: number }) {
  const common = {
    id: p.slug,
    "data-project": p.layout,
    "data-bg": p.theme.bg,
    "data-fg": p.theme.fg,
    "data-accent": p.theme.accent,
    "data-muted": p.theme.muted,
    style: style(p),
  };

  switch (p.layout) {
    case "carnival":
      return (
        <article {...common} className="chapter relative overflow-hidden pb-24 pt-28 md:pb-36">
          <div className="grid grid-cols-12 gap-x-4 px-5 md:px-10">
            <div className="col-span-12 flex justify-between">
              <Index i={i} total={total} />
              <span className="mono text-[var(--muted)]">{p.category}</span>
            </div>
            <Title className="col-span-12 mt-6 -skew-y-3 text-[clamp(3.6rem,15vw,15rem)] uppercase leading-[0.8] tracking-[-0.05em] text-[var(--accent)] [font-variation-settings:'wght'_900]">
              {p.name}
            </Title>
          </div>
          <div data-marquee-wrap className="my-10 -rotate-2 bg-[var(--accent)] py-2 text-[var(--carnival-ink)] md:my-14" style={{ "--carnival-ink": p.theme.bg } as CSSProperties}>
            <div data-marquee className="mono flex w-max gap-8 whitespace-nowrap text-[0.95rem] uppercase">
              {Array.from({ length: 10 }, (_, k) => (
                <span key={k} aria-hidden={k > 0}>
                  {p.line} ✶
                </span>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-12 gap-x-4 gap-y-10 px-5 md:px-10">
            <div className="col-span-12 space-y-8 md:col-span-4">
              <Meta p={p} l={l} />
              <Story p={p} l={l} />
            </div>
            <Shot p={p} sizes="(min-width: 768px) 60vw, 100vw" className="col-span-12 rotate-[1.5deg] md:col-span-7 md:col-start-6" />
          </div>
        </article>
      );

    case "mono":
      return (
        <article {...common} className="chapter relative py-28 md:py-40">
          <div className="flex justify-between px-5 md:px-10">
            <Index i={i} total={total} />
            <span className="mono text-[var(--muted)]">{p.category}</span>
          </div>
          <Title className="mt-10 text-center text-[clamp(4rem,19vw,19rem)] leading-[0.8] tracking-[-0.07em] [font-variation-settings:'wght'_120]">
            {p.name}
          </Title>
          <Shot
            p={p}
            sizes="(min-width: 768px) 56vw, 92vw"
            tone="grayscale contrast-125 group-hover:grayscale-0"
            className="relative z-10 mx-auto -mt-[4vw] w-[92vw] md:w-[56vw]"
          />
          <div className="mt-14 grid grid-cols-12 gap-x-4 gap-y-10 px-5 md:px-10">
            <p className="col-span-12 max-w-[26ch] text-[clamp(1.4rem,2.4vw,2.2rem)] leading-[1.08] tracking-[-0.03em] md:col-span-5">
              {p.line}
            </p>
            <div className="col-span-12 space-y-8 md:col-span-4 md:col-start-9">
              <Meta p={p} l={l} />
              <Story p={p} l={l} />
            </div>
          </div>
        </article>
      );

    case "stone":
      return (
        <article {...common} className="chapter relative py-28 md:py-40">
          <div className="grid grid-cols-12 gap-x-4 gap-y-10 px-5 md:px-10">
            <div className="col-span-12 flex items-start justify-between">
              <Index i={i} total={total} />
              <span className="mono text-right text-[var(--muted)]">{p.status}</span>
            </div>
            <Title className="mono col-span-12 text-[clamp(6rem,30vw,30rem)] font-bold leading-[0.75] tracking-[-0.08em] md:col-span-8">
              {p.name}
            </Title>
            <p className="col-span-12 self-end text-[clamp(1.25rem,2vw,1.9rem)] leading-[1.1] tracking-[-0.025em] md:col-span-4">
              {p.line}
            </p>
            {p.flow && (
              <ol data-flow className="mono col-span-12 grid grid-cols-4 border-y border-[color-mix(in_srgb,var(--fg)_25%,transparent)]">
                {p.flow.map((step, k) => (
                  <li key={step} data-flow-step className="flex items-center gap-2 py-4 text-[0.75rem] md:text-[0.85rem]">
                    <span className="size-2 shrink-0 bg-[var(--accent)]" aria-hidden />
                    {step}
                    {k < p.flow!.length - 1 && <span className="ml-auto pr-2 text-[var(--muted)]" aria-hidden>→</span>}
                  </li>
                ))}
              </ol>
            )}
            <Shot p={p} sizes="(min-width: 768px) 66vw, 100vw" className="col-span-12 md:col-span-8" />
            <div className="col-span-12 space-y-8 md:col-span-4">
              <Meta p={p} l={l} />
              <Story p={p} l={l} />
            </div>
          </div>
        </article>
      );

    case "editorial":
      return (
        <article {...common} className="chapter relative py-28 md:py-40">
          <div className="grid grid-cols-12 gap-x-4 gap-y-8 px-5 md:px-10">
            <div className="col-span-12 flex justify-between border-t border-[var(--fg)] pt-3">
              <span className="mono">{p.category}</span>
              <Index i={i} total={total} />
            </div>
            <Title className="col-span-12 text-[clamp(3.2rem,10vw,10rem)] leading-[0.86] tracking-[-0.055em] [font-variation-settings:'wght'_480] md:col-span-9">
              {p.name}
            </Title>
            <p className="col-span-12 max-w-[30ch] self-end text-[1.15rem] leading-snug md:col-span-3">{p.line}</p>
          </div>
          <Shot p={p} sizes="100vw" className="mt-12 px-5 md:px-10" />
          <div className="mt-10 grid grid-cols-12 gap-x-4 gap-y-10 px-5 md:px-10">
            <Meta p={p} l={l} className="col-span-12 md:col-span-4" />
            <Story p={p} l={l} className="col-span-12 md:col-span-5 md:col-start-6" />
          </div>
        </article>
      );

    case "system":
      return (
        <article {...common} className="chapter relative py-28 md:py-40">
          <div className="grid grid-cols-12 gap-x-4 gap-y-10 px-5 md:px-10">
            <div className="mono col-span-12 flex justify-between text-[var(--accent)]">
              <span>[ {p.category} ]</span>
              <Index i={i} total={total} />
            </div>
            <div className="col-span-12 md:col-span-5">
              <Title className="text-[clamp(3rem,8.5vw,8.5rem)] uppercase leading-[0.85] tracking-[0.02em] [font-variation-settings:'wght'_300]">
                {p.name}
              </Title>
              <p className="mt-8 max-w-[24ch] text-[clamp(1.25rem,2vw,1.8rem)] leading-[1.1] tracking-[-0.02em]">{p.line}</p>
              <div className="mono mt-10" aria-hidden>
                <div className="mb-2 flex justify-between text-[var(--muted)]">
                  <span>XP</span>
                  <span data-xp-num>0%</span>
                </div>
                <div className="h-1.5 w-full bg-[color-mix(in_srgb,var(--accent)_18%,transparent)]">
                  <div data-xp className="h-full origin-left scale-x-0 bg-[var(--accent)] shadow-[0_0_18px_var(--accent)]" />
                </div>
              </div>
            </div>
            <Shot p={p} sizes="(min-width: 768px) 58vw, 100vw" className="col-span-12 md:col-span-7" />
            <Meta p={p} l={l} className="col-span-12 md:col-span-4 md:col-start-2" />
            <Story p={p} l={l} className="col-span-12 md:col-span-5 md:col-start-7" />
          </div>
        </article>
      );

    case "ledger":
      return (
        <article {...common} className="chapter relative py-28 md:py-40">
          <div className="grid grid-cols-12 gap-x-4 gap-y-10 px-5 md:px-10">
            <div className="col-span-12 flex justify-between">
              <Index i={i} total={total} />
              <span className="mono text-[var(--muted)]">{p.category}</span>
            </div>
            <Shot p={p} sizes="(min-width: 768px) 50vw, 100vw" className="col-span-12 md:col-span-6 md:row-span-2" />
            <div className="col-span-12 md:col-span-6">
              <Title className="text-[clamp(3.4rem,10vw,10rem)] leading-[0.82] tracking-[-0.06em] text-[var(--accent)] [font-variation-settings:'wght'_700]">
                {p.name}
              </Title>
              <p className="mt-6 max-w-[20ch] text-[clamp(1.5rem,2.6vw,2.4rem)] leading-[1.04] tracking-[-0.035em]">{p.line}</p>
            </div>
            <div className="col-span-12 space-y-8 md:col-span-6">
              <Meta p={p} l={l} />
              <Story p={p} l={l} />
            </div>
          </div>
        </article>
      );
  }
}

export function Work({ t }: { t: Dictionary }) {
  const root = useRef<HTMLElement>(null);
  const projects = t.work.projects as Project[];

  useEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-project]").forEach((chapter) => {
        const shot = chapter.querySelector("[data-shot]");
        const img = chapter.querySelector("[data-shot-img]");
        const title = chapter.querySelector("[data-title]");

        gsap.fromTo(
          shot,
          { clipPath: "inset(22% 14% 22% 14%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: { trigger: shot, start: "top 92%", end: "top 30%", scrub: 0.5 },
          },
        );
        gsap.fromTo(
          img,
          { yPercent: -6 },
          { yPercent: 6, ease: "none", scrollTrigger: { trigger: shot, start: "top bottom", end: "bottom top", scrub: true } },
        );
        gsap.from(title, {
          yPercent: 102,
          duration: 1.2,
          ease: "expo.out",
          scrollTrigger: { trigger: title, start: "top 88%" },
        });

        const marquee = chapter.querySelector("[data-marquee]");
        if (marquee)
          gsap.fromTo(
            marquee,
            { xPercent: 0 },
            { xPercent: -30, ease: "none", scrollTrigger: { trigger: chapter, start: "top bottom", end: "bottom top", scrub: true } },
          );

        const xp = chapter.querySelector("[data-xp]");
        const xpNum = chapter.querySelector("[data-xp-num]");
        if (xp)
          gsap.to(xp, {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: chapter,
              start: "top 60%",
              end: "bottom 70%",
              scrub: 0.4,
              onUpdate: (self) => {
                if (xpNum) xpNum.textContent = self.progress >= 0.999 ? "LEVEL UP" : `${Math.round(self.progress * 100)}%`;
              },
            },
          });

        const steps = chapter.querySelectorAll("[data-flow-step]");
        if (steps.length)
          gsap.from(steps, {
            opacity: 0.15,
            x: -12,
            stagger: 0.15,
            duration: 0.6,
            ease: "power2.out",
            scrollTrigger: { trigger: steps[0], start: "top 85%" },
          });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="work" data-chapter="2" aria-labelledby="work-title">
      <header
        data-bg="#0b0a09"
        data-fg="#ece6da"
        data-accent="#c9a25a"
        data-muted="#8d867b"
        className="chapter grid grid-cols-12 gap-x-4 px-5 pb-24 pt-10 md:px-10 md:pb-40"
      >
        <h2
          id="work-title"
          className="col-span-12 text-[clamp(3rem,11vw,11rem)] leading-[0.85] tracking-[-0.06em] [font-variation-settings:'wght'_300]"
        >
          {t.work.title}
          <sup className="mono ml-2 align-top text-[0.9rem] tracking-normal text-[var(--accent)]">({String(projects.length).padStart(2, "0")})</sup>
        </h2>
        <p className="col-span-12 mt-8 max-w-[28ch] text-[1.25rem] leading-snug text-[var(--muted)] md:col-span-4 md:col-start-9">
          {t.work.intro}
        </p>
      </header>
      {projects.map((p, i) => (
        <Chapter key={p.slug} p={p} l={t.work.labels} i={i} total={projects.length} />
      ))}
    </section>
  );
}
