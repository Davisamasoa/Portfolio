"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { Dictionary } from "@/content";
import { ORE_FRAGMENT } from "@/lib/ore";
import { gsap, reducedMotion } from "@/lib/motion";

const RAMP = " .,:;-=+*cs#%@";

/**
 * Logic becomes art: the shader's own source runs as characters, settles into
 * the portrait (light coming from the left, like the photo), then the photo.
 */
function makeAscii(canvas: HTMLCanvasElement, src: string, monoFamily: string) {
  const ctx = canvas.getContext("2d")!;
  const code = ORE_FRAGMENT.replace(/\s+/g, " ").replace(/ /g, "");
  let cols = 0, rows = 0, cw = 0, ch = 0;
  let bright = new Float32Array(0);
  let gate = new Float32Array(0);
  let progress = 0;
  let ready = false;

  const img = new window.Image();
  img.src = src;

  const layout = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const fontSize = w < 500 ? 7 : 9;
    cw = fontSize * 0.62;
    ch = fontSize * 1.05;
    cols = Math.floor(w / cw);
    rows = Math.floor(h / ch);
    ctx.font = `${fontSize}px ${monoFamily}`;
    ctx.textBaseline = "top";

    const off = document.createElement("canvas");
    off.width = cols;
    off.height = rows;
    const o = off.getContext("2d", { willReadFrequently: true })!;
    // Cover-crop the square portrait into the canvas aspect.
    const ar = w / h;
    const sw = ar >= 1 ? img.width : img.width * ar;
    const sh = ar >= 1 ? img.height / ar : img.height;
    o.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, 0, 0, cols, rows);
    const data = o.getImageData(0, 0, cols, rows).data;
    bright = new Float32Array(cols * rows);
    gate = new Float32Array(cols * rows);
    for (let i = 0; i < cols * rows; i++) {
      const l = (0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2]) / 255;
      bright[i] = Math.min(1, Math.pow(l, 0.75) * 1.35);
      const x = (i % cols) / cols;
      gate[i] = 0.08 + 0.55 * x + Math.random() * 0.3;
    }
    ready = true;
    draw(progress);
  };

  function draw(p: number) {
    progress = p;
    if (!ready) return;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h);
    const shift = Math.floor(p * 220);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = y * cols + x;
        const b = bright[i];
        const g = gate[i];
        if (p < g) {
          // Still logic: the source code, dim.
          const near = g - p < 0.06;
          ctx.fillStyle = near ? "rgba(201,162,90,0.85)" : "rgba(236,230,218,0.16)";
          ctx.fillText(code[(i + shift) % code.length], x * cw, y * ch);
        } else {
          if (b < 0.06) continue;
          const c = RAMP[Math.min(RAMP.length - 1, Math.floor(b * RAMP.length))];
          const warm = Math.min(1, b * 1.3);
          ctx.fillStyle = `rgba(${236 - 35 * warm},${230 - 68 * warm},${218 - 128 * warm},${0.35 + 0.65 * b})`;
          ctx.fillText(c, x * cw, y * ch);
        }
      }
    }
  }

  img.onload = layout;
  const ro = new ResizeObserver(() => img.complete && img.naturalWidth && layout());
  ro.observe(canvas);
  return { draw, destroy: () => ro.disconnect() };
}

export function Manifest({ t, photo }: { t: Dictionary; photo: string }) {
  const section = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = section.current!;
    const mono = getComputedStyle(document.querySelector(".mono") ?? document.body).fontFamily;
    const ascii = makeAscii(canvas.current!, photo, mono);
    const reduce = reducedMotion();

    const ctx = gsap.context(() => {
      const lines = gsap.utils.toArray<HTMLElement>("[data-line]");
      if (reduce) {
        ascii.draw(1);
        gsap.set(lines, { opacity: 1 });
        gsap.set(photoRef.current, { opacity: 1 });
        gsap.set(canvas.current, { opacity: 0 });
        return;
      }
      const state = { p: 0 };
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: pin.current,
          start: "top top",
          end: () => `+=${window.innerHeight * 3}`,
          scrub: 0.6,
          pin: true,
          anticipatePin: 1,
        },
      });
      tl.to(state, { p: 1, duration: 4, ease: "none", onUpdate: () => ascii.draw(state.p) }, 0);
      lines.forEach((line, i) => {
        tl.fromTo(line, { opacity: 0.12 }, { opacity: 1, duration: 0.5, ease: "none" }, i * 0.9 + 0.2);
      });
      tl.fromTo(photoRef.current, { opacity: 0 }, { opacity: 1, duration: 0.7, ease: "none" }, 3.6);
      tl.to(canvas.current, { opacity: 0, duration: 0.7, ease: "none" }, 3.7);
      tl.to({}, { duration: 0.4 });
    }, el);

    return () => {
      ctx.revert();
      ascii.destroy();
    };
  }, [photo]);

  const m = t.manifest;
  return (
    <section
      ref={section}
      id="about"
      data-chapter="1"
      data-bg="#0d0b09"
      data-fg="#ece6da"
      data-accent="#c9a25a"
      data-muted="#8d867b"
      className="chapter relative"
    >
      <div ref={pin} className="grid min-h-svh grid-cols-12 items-center gap-x-4 gap-y-8 px-5 py-20 md:px-10">
        <div className="col-span-12 md:col-span-6 md:col-start-1 md:row-start-1">
          <h2 className="mono mb-8 text-[var(--accent)]">{m.title}</h2>
          <div className="space-y-3 md:space-y-5">
            {m.lines.map((line, i) => (
              <p
                key={i}
                data-line
                className="max-w-[22ch] text-[clamp(1.35rem,3.1vw,3rem)] leading-[1.06] tracking-[-0.035em]"
              >
                {line}
              </p>
            ))}
          </div>
        </div>

        <figure className="relative col-span-10 col-start-2 row-start-1 aspect-square max-h-[42svh] w-full justify-self-center md:col-span-5 md:col-start-8 md:max-h-[78svh]">
          <div ref={photoRef} className="ascii-photo absolute inset-0">
            <Image src={photo} alt={m.photoAlt} fill sizes="(min-width: 768px) 40vw, 80vw" className="object-cover" />
          </div>
          <canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full" />
          <figcaption className="mono absolute -bottom-7 left-0 text-[var(--muted)]">{m.caption}</figcaption>
        </figure>
      </div>

      <div className="grid grid-cols-12 gap-x-4 gap-y-14 px-5 pb-32 pt-16 md:px-10 md:pb-48">
        <p className="col-span-12 max-w-[34ch] text-[clamp(1.25rem,2.2vw,2rem)] leading-[1.2] tracking-[-0.025em] md:col-span-7 md:col-start-2">
          {m.bio}
        </p>
        {[m.logic, m.art, m.makes].map((group, gi) => (
          <div
            key={group.title}
            className={`col-span-6 md:col-span-3 ${gi === 0 ? "md:col-start-2" : ""} ${gi === 2 ? "col-span-12" : ""}`}
          >
            <h3 className="mono mb-4 text-[var(--accent)]">{group.title}</h3>
            <ul className={`space-y-1.5 text-[1.05rem] ${gi === 0 ? "mono-list" : ""}`}>
              {group.items.map((item) => (
                <li key={item} className={gi === 0 ? "mono !text-[0.8rem] text-[var(--fg)]" : ""}>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
