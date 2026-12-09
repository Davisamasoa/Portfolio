"use client";

import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/content";
import { createOre, type Ore } from "@/lib/ore";
import { reducedMotion } from "@/lib/motion";

/** 01: each letter's weight follows the distance to the pointer. */
export function WeightLab({ word }: { word: string }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current!;
    const letters = [...el.querySelectorAll<HTMLElement>("[data-w]")];
    const reduce = reducedMotion();
    let pointer: { x: number; y: number } | null = null;
    let lastMove = 0;
    let raf = 0;
    let visible = false;
    const current = letters.map(() => 300);

    const frame = (now: number) => {
      raf = 0;
      if (!visible) return;
      const idle = !pointer || now - lastMove > 1800;
      const r = el.getBoundingClientRect();
      letters.forEach((letter, i) => {
        const lr = letter.getBoundingClientRect();
        const cx = lr.left + lr.width / 2, cy = lr.top + lr.height / 2;
        let target: number;
        if (idle) {
          // A slow wave travels through the word when nobody is touching it.
          target = 500 + 400 * Math.sin(now / 700 - i * 0.55);
        } else {
          const d = Math.hypot(pointer!.x - cx, pointer!.y - cy) / Math.max(r.width, 1);
          target = 900 - Math.min(1, d * 2.6) * 800;
        }
        current[i] += (target - current[i]) * 0.14;
        letter.style.fontVariationSettings = `'wght' ${current[i].toFixed(0)}`;
      });
      if (!reduce) raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
      pointer = { x: e.clientX, y: e.clientY };
      lastMove = performance.now();
      if (!raf && visible) raf = requestAnimationFrame(frame);
    };
    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerdown", onMove, { passive: true });
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    });
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerdown", onMove);
    };
  }, []);

  return (
    <div ref={box} className="flex min-h-[38svh] touch-pan-y select-none items-center justify-center overflow-hidden" aria-hidden>
      <div className="whitespace-nowrap text-[clamp(3rem,11vw,10rem)] leading-none tracking-[-0.04em]">
        {[...word].map((ch, i) => (
          <span key={i} data-w className="inline-block" style={{ fontVariationSettings: "'wght' 300" }}>
            {ch === " " ? " " : ch}
          </span>
        ))}
      </div>
    </div>
  );
}

/** 02: particles riding a noise field. */
export function FlowLab() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvas.current!;
    const ctx = c.getContext("2d")!;
    const reduce = reducedMotion();
    let w = 0, h = 0, raf = 0, visible = false;
    let seed = Math.random() * 1000;
    const count = window.innerWidth < 768 ? 700 : 1600;
    const px = new Float32Array(count), py = new Float32Array(count), life = new Float32Array(count);
    const fg = getComputedStyle(c).color;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = w * dpr;
      c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (let i = 0; i < count; i++) {
        px[i] = Math.random() * w;
        py[i] = Math.random() * h;
        life[i] = Math.random() * 200;
      }
      ctx.fillStyle = "#0b0a09";
      ctx.fillRect(0, 0, w, h);
    };

    const field = (x: number, y: number) => {
      const s = 0.0035;
      return (
        Math.sin(x * s + seed) * 1.7 +
        Math.cos(y * s * 1.3 - seed * 0.7) * 1.7 +
        Math.sin((x + y) * s * 0.6 + seed * 1.3) * 1.2
      );
    };

    const step = () => {
      ctx.fillStyle = "rgba(11,10,9,0.07)";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < count; i++) {
        const a = field(px[i], py[i]);
        const x0 = px[i], y0 = py[i];
        px[i] += Math.cos(a) * 1.3;
        py[i] += Math.sin(a) * 1.3;
        life[i]--;
        if (life[i] < 0 || px[i] < 0 || px[i] > w || py[i] < 0 || py[i] > h) {
          px[i] = Math.random() * w;
          py[i] = Math.random() * h;
          life[i] = 120 + Math.random() * 160;
          continue;
        }
        ctx.strokeStyle = i % 9 === 0 ? "rgba(201,162,90,0.9)" : fg;
        ctx.globalAlpha = i % 9 === 0 ? 1 : 0.35;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(px[i], py[i]);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const frame = () => {
      raf = 0;
      if (!visible) return;
      step();
      raf = requestAnimationFrame(frame);
    };

    const reseed = () => {
      seed = Math.random() * 1000;
      if (reduce) for (let k = 0; k < 160; k++) step();
    };
    c.addEventListener("pointerdown", reseed);
    const ro = new ResizeObserver(() => {
      resize();
      if (reduce) for (let k = 0; k < 160; k++) step();
    });
    ro.observe(c);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf && !reduce) raf = requestAnimationFrame(frame);
    });
    io.observe(c);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      c.removeEventListener("pointerdown", reseed);
    };
  }, []);

  return <canvas ref={canvas} aria-hidden className="block h-[44svh] w-full cursor-crosshair text-[#ece6da]" />;
}

/** 03: the hero shader alone, with a control to polish all of it. */
function PolishLab({ label }: { label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const ore = useRef<Ore | null>(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    ore.current = createOre(canvas.current!, { pointerTarget: canvas.current, still: reducedMotion(), quality: 0.6 });
    return () => ore.current?.destroy();
  }, []);

  return (
    <div>
      <canvas ref={canvas} aria-hidden className="block aspect-[4/3] w-full touch-pan-y" />
      <label className="mono mt-4 flex items-center gap-4">
        <span className="shrink-0">{label}</span>
        <input
          type="range"
          min={0}
          max={100}
          value={value}
          onChange={(e) => {
            const v = Number(e.target.value);
            setValue(v);
            ore.current?.setGlobal(v / 100);
          }}
          className="polish-range w-full"
        />
        <span className="w-10 shrink-0 text-right tabular-nums">{value}%</span>
      </label>
    </div>
  );
}

export function Lab({ t }: { t: Dictionary }) {
  const [weight, flow, polish] = t.lab.items;
  return (
    <section
      id="lab"
      data-chapter="3"
      data-bg="#0b0a09"
      data-fg="#ece6da"
      data-accent="#c9a25a"
      data-muted="#8d867b"
      className="chapter relative px-5 py-28 md:px-10 md:py-40"
    >
      <div className="grid grid-cols-12 gap-x-4">
        <h2 className="col-span-12 text-[clamp(4rem,16vw,16rem)] leading-[0.8] tracking-[-0.07em] [font-variation-settings:'wght'_200] md:col-span-6">
          {t.lab.title}
        </h2>
        <p className="col-span-12 mt-6 max-w-[26ch] self-end text-[1.25rem] leading-snug text-[var(--muted)] md:col-span-4 md:col-start-9">
          {t.lab.intro}
        </p>
      </div>

      <div className="mt-20 grid grid-cols-12 gap-x-4 gap-y-20 md:mt-28">
        <figure className="col-span-12">
          <WeightLab word={weight.word ?? ""} />
          <figcaption className="mono mt-3 grid grid-cols-12 gap-x-4">
            <span className="col-span-3 text-[var(--accent)] md:col-span-1">01</span>
            <span className="col-span-9 md:col-span-4">
              <b className="font-normal">{weight.name}.</b> <span className="text-[var(--muted)]">{weight.text}</span>
            </span>
          </figcaption>
        </figure>

        <figure className="col-span-12 md:col-span-7">
          <FlowLab />
          <figcaption className="mono mt-3 grid grid-cols-12 gap-x-4">
            <span className="col-span-3 text-[var(--accent)] md:col-span-2">02</span>
            <span className="col-span-9 md:col-span-8">
              <b className="font-normal">{flow.name}.</b> <span className="text-[var(--muted)]">{flow.text}</span>
            </span>
          </figcaption>
        </figure>

        <figure className="col-span-12 md:col-span-4 md:col-start-9 md:mt-40">
          <PolishLab label={polish.control ?? ""} />
          <figcaption className="mono mt-3 grid grid-cols-12 gap-x-4">
            <span className="col-span-3 text-[var(--accent)]">03</span>
            <span className="col-span-9">
              <b className="font-normal">{polish.name}.</b> <span className="text-[var(--muted)]">{polish.text}</span>
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
