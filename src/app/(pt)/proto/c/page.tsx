"use client";

import { useEffect, useRef } from "react";
import { protoFonts } from "../fonts";
import { gsap } from "@/lib/motion";

/**
 * C: digital abstraction woven into photography.
 * The portrait exists only as the density of thousands of generative strokes
 * drifting through a noise field. The pointer has gravity. Scrolling calms the
 * field until the abstraction settles into the real photograph.
 */
export default function ProtoC() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current!;
    const c = canvas.current!;
    const ctx = c.getContext("2d")!;
    const state = { calm: 0 };
    let w = 0, h = 0, raf = 0;
    let lum = new Float32Array(0);
    const S = 220;
    const count = innerWidth < 768 ? 3000 : 8000;
    const px = new Float32Array(count), py = new Float32Array(count), age = new Float32Array(count);
    const pointer = { x: -9999, y: -9999 };
    let box = { x: 0, y: 0, s: 1 };

    const img = new Image();
    img.src = "/portrait.webp";
    img.onload = () => {
      const o = document.createElement("canvas");
      o.width = o.height = S;
      const g = o.getContext("2d", { willReadFrequently: true })!;
      g.drawImage(img, 0, 0, S, S);
      const d = g.getImageData(0, 0, S, S).data;
      lum = new Float32Array(S * S);
      for (let i = 0; i < S * S; i++) lum[i] = Math.pow((d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) / 255, 0.8);
    };

    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = w * dpr;
      c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const s = Math.min(h * 0.92, w * 0.62);
      box = { x: w - s - w * 0.04, y: (h - s) / 2, s };
      for (let i = 0; i < count; i++) reset(i);
      ctx.fillStyle = "#0a0a09";
      ctx.fillRect(0, 0, w, h);
    };
    const reset = (i: number) => {
      px[i] = box.x + Math.random() * box.s;
      py[i] = box.y + Math.random() * box.s;
      age[i] = Math.random() * 90;
    };
    const L = (x: number, y: number) => {
      if (!lum.length) return 0;
      const u = Math.floor(((x - box.x) / box.s) * S), v = Math.floor(((y - box.y) / box.s) * S);
      if (u < 0 || v < 0 || u >= S || v >= S) return 0;
      return lum[v * S + u];
    };

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      const calm = state.calm;
      ctx.fillStyle = `rgba(10,10,9,${0.035 + calm * 0.2})`;
      ctx.fillRect(0, 0, w, h);
      const time = t * 0.00012;
      const buckets: number[][] = [[], [], [], [], [], []];
      for (let i = 0; i < count; i++) {
        const x = px[i], y = py[i];
        const l = L(x, y);
        // Flow follows noise; the image's own contours pull the strokes along them.
        const n = Math.sin(x * 0.006 + time * 7) + Math.cos(y * 0.0055 - time * 5) + Math.sin((x - y) * 0.003 + time * 3);
        const gx = L(x + 3, y) - L(x - 3, y), gy = L(x, y + 3) - L(x, y - 3);
        let a = n * 1.6 * (1 - calm) + Math.atan2(gx, -gy) * calm;
        let vx = Math.cos(a), vy = Math.sin(a);
        const dx = pointer.x - x, dy = pointer.y - y, d2 = dx * dx + dy * dy;
        if (d2 < 40000) {
          const f = (1 - d2 / 40000) * 2.4;
          vx += (-dy / Math.sqrt(d2 + 1)) * f;
          vy += (dx / Math.sqrt(d2 + 1)) * f;
        }
        const sp = 1.2 + l * 2.6 * (1 - calm * 0.7);
        px[i] = x + vx * sp;
        py[i] = y + vy * sp;
        age[i]--;
        if (l > 0.05) {
          const b = i % 300 === 0 ? 5 : Math.min(4, Math.floor(l * 5));
          const seg = buckets[b];
          seg.push(x, y, px[i], py[i]);
        }
        if (age[i] < 0 || l < 0.02 && Math.random() < 0.08) {
          reset(i);
          age[i] = 60 + Math.random() * 120;
        }
      }
      ctx.lineWidth = 1.1;
      buckets.forEach((seg, b) => {
        if (!seg.length) return;
        ctx.strokeStyle = b === 5 ? "rgba(200,40,30,1)" : `rgba(235,230,218,${0.18 + b * 0.18})`;
        ctx.beginPath();
        for (let k = 0; k < seg.length; k += 4) {
          ctx.moveTo(seg[k], seg[k + 1]);
          ctx.lineTo(seg[k + 2], seg[k + 3]);
        }
        ctx.stroke();
      });
    };

    const onMove = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    };
    addEventListener("pointermove", onMove);
    const ro = new ResizeObserver(resize);
    ro.observe(c);
    raf = requestAnimationFrame(frame);

    const g = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.8 } });
      tl.to(state, { calm: 1, duration: 0.6, ease: "none" }, 0)
        .to("[data-copy]", { opacity: 0, duration: 0.2 }, 0)
        .fromTo("[data-photo]", { opacity: 0 }, { opacity: 1, duration: 0.35 }, 0.55)
        .to(c, { opacity: 0, duration: 0.3 }, 0.75)
        .fromTo("[data-next]", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3 }, 0.95);
    }, el);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      removeEventListener("pointermove", onMove);
      g.revert();
    };
  }, []);

  return (
    <main className={`${protoFonts} bg-[#0a0a09] text-[#ebe6da]`}>
      <div ref={root} className="relative h-[300vh]">
        <div className="sticky top-0 h-svh overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            data-photo
            src="/portrait.webp"
            alt="Retrato de Davi Machado"
            className="absolute right-[4vw] top-1/2 aspect-square w-[min(92vh,62vw)] -translate-y-1/2 object-cover opacity-0 [filter:grayscale(1)_contrast(1.1)]"
          />
          <canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full" />

          <header data-copy className="absolute inset-x-0 top-0 flex justify-between px-8 pt-7 font-[family-name:var(--font-geist-mono)] text-[0.72rem] text-[#8b938a]">
            <span className="text-[#ebe6da]">Davi Machado</span>
            <nav className="flex gap-8">
              <span>Trabalhos</span>
              <span>Lab</span>
              <span>Contato</span>
            </nav>
          </header>

          <div data-copy className="absolute bottom-10 left-8 max-w-[22ch]">
            <h1 className="font-[family-name:var(--font-geist)] text-[clamp(2.4rem,4.6vw,4.8rem)] font-[300] leading-[0.95] tracking-[-0.045em]">
              Davi
              <br />
              Machado
            </h1>
            <p className="mt-5 font-[family-name:var(--font-geist-mono)] text-[0.72rem] leading-relaxed text-[#8b938a]">
              Desenvolvedor criativo.
              <br />
              Sites, aplicações e experiências interativas.
              <br />
              <span className="text-[#b5241c]">O cursor tem gravidade.</span>
            </p>
          </div>

          <div data-next className="absolute inset-y-0 left-8 flex w-[30vw] flex-col justify-center opacity-0">
            <p className="font-[family-name:var(--font-geist-mono)] text-[0.72rem] text-[#b5241c]">Percepção</p>
            <p className="mt-6 font-[family-name:var(--font-geist)] text-[clamp(1.4rem,2.2vw,2.2rem)] font-[300] leading-[1.12] tracking-[-0.02em]">
              Estudo Ciência da Computação na UFOP e programo desde 2021. Cuido de tudo, da estrutura do código ao último detalhe de movimento.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
