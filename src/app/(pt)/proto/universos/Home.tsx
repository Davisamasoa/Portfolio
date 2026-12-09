"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/motion";

/* The home opens as an editor typing the component that describes Davi. When it compiles,
   every string flies from its place in the code to its place on the page, in its real type. */

type Tok = [cls: string, text: string, id?: string];
const str = (t: string, id: string): Tok[] => [["s", '"'], ["s", t, id], ["s", '"']];
const code: Tok[][] = [
  [["c", "// davi.tsx"]],
  [["k", "export function "], ["f", "Davi"], ["p", "() {"]],
  [["p", "  "], ["k", "return"], ["p", " ("]],
  [["p", "    <"], ["t", "Dev"]],
  [["a", "      nome"], ["p", "="], ...str("Davi Machado", "nome")],
  [["a", "      cidade"], ["p", "="], ...str("Ouro Preto", "cidade")],
  [["a", "      faz"], ["p", "={["]],
  [["p", "        "], ...str("sites", "faz0"), ["p", ","]],
  [["p", "        "], ...str("aplicações", "faz1"), ["p", ","]],
  [["p", "        "], ...str("experiências interativas", "faz2"), ["p", ","]],
  [["p", "      ]}"]],
  [["a", "      jeito"], ["p", "="], ...str("cada uma com a cara de quem ela serve", "jeito")],
  [["p", "    />"]],
  [["p", "  );"]],
  [["p", "}"]],
];
const ids = ["nome", "cidade", "faz0", "faz1", "faz2", "jeito"];

export type Face = "sabbatai" | "folia" | "niveling";
export const projects: { face: Face; n: string; name: string; cat: string; href: string; site: string }[] = [
  { face: "sabbatai", n: "01", name: "Sabbatai", cat: "Site institucional em WebGL", href: "https://sabbatai.in", site: "sabbatai.in" },
  { face: "folia", n: "02", name: "Federal Folia", cat: "Landing page de evento", href: "https://www.federalfolia.com", site: "federalfolia.com" },
  { face: "niveling", n: "03", name: "Niveling", cat: "App Android, RPG de treino", href: "https://niveling.vercel.app", site: "niveling.vercel.app" },
];

export default function Home({ setFace, onReplay }: { setFace: (f: Face | null) => void; onReplay: () => void }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const q = <T extends Element = HTMLElement>(s: string) => el.querySelector<T>(s)!;
    const status = q("[data-status-text]");
    let m: Record<string, { x: number; y: number; s: number }> = {};
    const measure = () => {
      m = {};
      for (const id of ids) {
        const tok = q(`[data-tok="${id}"]`);
        const tgt = q(`[data-tgt="${id}"]`);
        const a = tok.getBoundingClientRect();
        const b = tgt.getBoundingClientRect();
        m[id] = { x: a.left - b.left, y: a.top - b.top, s: parseFloat(getComputedStyle(tok).fontSize) / parseFloat(getComputedStyle(tgt).fontSize) };
      }
    };

    const ctx = gsap.context(() => {
      const t = gsap.timeline({ delay: 0.4 });
      gsap.set("[data-tgt]", { opacity: 0 });
      gsap.set("[data-after]", { opacity: 0, y: 16 });

      /* typing, line by line, the caret riding the edge */
      el.querySelectorAll<HTMLElement>("[data-line]").forEach((line, i, all) => {
        const typed = line.querySelector<HTMLElement>("[data-typed]")!;
        const caret = line.querySelector<HTMLElement>("[data-caret]")!;
        const len = Math.max(1, typed.textContent!.length);
        t.set(caret, { display: "inline-block" })
          .to(typed, { width: () => typed.scrollWidth, duration: Math.max(0.06, len * 0.016), ease: `steps(${len})` })
          .set(caret, { display: i === all.length - 1 ? "inline-block" : "none" });
      });
      t.addLabel("typed")
        .call(() => (status.textContent = "● compilando davi.tsx"))
        .to({}, { duration: 0.55 })
        .call(() => (status.textContent = "✓ compilado em 0,41 s"))
        .call(measure, [], "+=0.15")
        .addLabel("compile");

      /* every string lands where the page needs it */
      for (const id of ids) {
        t.fromTo(
          `[data-tgt="${id}"]`,
          { x: () => m[id].x, y: () => m[id].y, scale: () => m[id].s, opacity: 1, transformOrigin: "0 0" },
          { x: 0, y: 0, scale: 1, duration: 1.15, ease: "expo.inOut", immediateRender: false },
          "compile",
        );
      }
      t.to("[data-tok]", { opacity: 0, duration: 0.3 }, "compile")
        .to("[data-line]", { opacity: 0, x: () => gsap.utils.random(-40, 40), duration: 0.5, stagger: { each: 0.025, from: "random" }, ease: "power2.in" }, "compile")
        .to("[data-ed-chrome]", { opacity: 0, duration: 0.4 }, "compile+=0.1")
        .to("[data-ed-bg]", { opacity: 0, duration: 0.7, ease: "power2.inOut" }, "compile+=0.25")
        .set("[data-editor]", { pointerEvents: "none" }, "compile+=0.5")
        .to("[data-after]", { opacity: 1, y: 0, duration: 0.8, stagger: 0.06, ease: "expo.out" }, "compile+=0.9");

      if (reduce) t.progress(1);
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className="absolute inset-0">
      {/* the page, as it compiles */}
      <div className="absolute inset-0 flex flex-col justify-between px-5 pb-6 pt-20 md:px-8">
        <div className="flex items-start justify-between gap-6">
          <p data-after className="font-[family-name:var(--u-jet)] text-[0.75rem] opacity-50">
            {"<Dev /> · desenvolvedor criativo"}
          </p>
          <p data-inspect="cidade" className="text-[0.95rem]">
            <span data-tgt="cidade" className="inline-block">
              Ouro Preto
            </span>
            <span data-after className="inline-block">
              , MG
            </span>
          </p>
        </div>

        <h1 data-inspect="h1 · nome" className="u-name -ml-[0.04em] w-fit text-[clamp(4.6rem,15.5vw,16rem)] leading-[0.82] tracking-[-0.045em] max-md:text-[23vw]">
          <span data-tgt="nome" className="block">
            Davi
            <br />
            Machado
          </span>
        </h1>

        <div className="grid gap-8 md:grid-cols-2 md:items-end">
          <p data-inspect="p · faz + jeito" className="max-w-[36ch] text-[clamp(1.15rem,1.8vw,1.7rem)] leading-[1.3] tracking-[-0.01em]">
            <span data-after className="inline-block">Faço</span>{" "}
            <span data-tgt="faz0" className="inline-block">
              sites
            </span>
            ,{" "}
            <span data-tgt="faz1" className="inline-block">
              aplicações
            </span>{" "}
            e{" "}
            <span data-tgt="faz2" className="inline-block">
              experiências interativas
            </span>
            ,{" "}
            <span data-tgt="jeito" className="inline">
              cada uma com a cara de quem ela serve
            </span>
            .
          </p>

          <div data-after>
            <div className="mb-3 flex items-end justify-between gap-4">
              <p className="text-[clamp(1.2rem,2vw,1.8rem)] font-[700] leading-none tracking-[-0.02em]">Três projetos, três universos.</p>
              <button type="button" onClick={onReplay} className="u-code-btn shrink-0 font-[family-name:var(--u-jet)] text-[0.72rem]">
                {"</> ver o código"}
              </button>
            </div>
            <ul id="projetos" aria-label="Projetos" className="border-t border-current/20" onPointerLeave={() => setFace(null)}>
              {projects.map((p) => (
                <li key={p.face} className="border-b border-current/20">
                  <a
                    href={`#${p.face}`}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setFace(p.face)}
                    onFocus={() => setFace(p.face)}
                    onBlur={() => setFace(null)}
                    className="group flex items-baseline gap-4 py-2.5"
                  >
                    <span className="font-[family-name:var(--u-jet)] text-[0.7rem] opacity-50">{p.n}</span>
                    <span className="text-[1.05rem] font-[600]">{p.name}</span>
                    <span className="ml-auto truncate text-[0.8rem] opacity-60">
                      {p.cat} <span className="inline-block transition-transform group-hover:translate-y-0.5">↓</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* the editor, on top until it compiles */}
      <div data-editor aria-hidden className="absolute inset-0 z-20 flex flex-col font-[family-name:var(--u-jet)] text-[clamp(10.5px,1.5vw,23px)] leading-[1.7] text-[#c9d1d9]">
        <div data-ed-bg className="absolute inset-0 bg-[#0f1115]" />
        <div data-ed-chrome className="relative flex items-end gap-2 border-b border-white/10 px-5 pt-16 md:px-8">
          <span className="rounded-t-md border border-b-0 border-white/10 bg-white/[0.04] px-3 py-1.5 text-[0.8em] text-white/70">davi.tsx</span>
          <span className="px-3 py-1.5 text-[0.8em] text-white/30">projetos.tsx</span>
        </div>
        <pre className="relative flex-1 overflow-hidden px-5 py-6 md:px-8">
          {code.map((l, i) => (
            <div key={i} data-line className="flex">
              <span className="w-8 shrink-0 select-none tabular-nums text-white/25">{i + 1}</span>
              <span data-typed className="inline-block overflow-hidden whitespace-pre align-bottom" style={{ width: 0 }}>
                {l.map(([c, t, id], k) => (
                  <span key={k} className={`tk-${c}`} data-tok={id}>
                    {t}
                  </span>
                ))}
              </span>
              <span data-caret className="u-caret hidden" />
            </div>
          ))}
        </pre>
        <div data-ed-chrome className="relative flex justify-between border-t border-white/10 px-5 py-2 text-[0.75em] text-white/45 md:px-8">
          <span data-status-text>● digitando</span>
          <span>TSX · UTF-8 · Ouro Preto</span>
        </div>
      </div>
    </div>
  );
}

/* A line of code that announces the next project */
export function CodeLine({ n, name }: { n: number; name: string }) {
  return (
    <div data-cl={n} className="pointer-events-none absolute left-1/2 top-1/2 z-30 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-lg border border-white/10 bg-[#0f1115] px-5 py-4 font-[family-name:var(--u-jet)] text-[clamp(11px,1.3vw,17px)] text-[#c9d1d9] opacity-0 shadow-[0_20px_60px_rgba(0,0,0,.45)]">
      <span data-cl-typed className="inline-block overflow-hidden whitespace-pre align-bottom" style={{ width: 0 }}>
        <span className="tk-p">{"<"}</span>
        <span className="tk-t">Projeto</span> <span className="tk-a">n</span>
        <span className="tk-p">{"={"}</span>
        <span className="tk-n">{n}</span>
        <span className="tk-p">{"}"}</span> <span className="tk-a">nome</span>
        <span className="tk-p">=</span>
        <span className="tk-s">&quot;{name}&quot;</span> <span className="tk-p">{"/>"}</span>
      </span>
      <span className="u-caret inline-block" />
    </div>
  );
}
