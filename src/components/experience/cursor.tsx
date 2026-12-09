"use client";

import { useEffect, useRef } from "react";
import { gsap, finePointer, reducedMotion } from "@/lib/motion";

/** A ring that trails the pointer and names what a click will do. */
export function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!finePointer() || reducedMotion()) return;
    const el = ring.current!;
    el.style.display = "flex";
    const x = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3.out" });
    const y = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3.out" });
    let active: Element | null = null;

    const move = (e: PointerEvent) => {
      x(e.clientX);
      y(e.clientY);
      const hit = (e.target as Element)?.closest?.("[data-cursor]") ?? null;
      if (hit === active) return;
      active = hit;
      if (hit) {
        label.current!.textContent = hit.getAttribute("data-cursor");
        gsap.to(el, { width: "auto", height: 44, paddingLeft: 18, paddingRight: 18, duration: 0.35, ease: "power3.out" });
        gsap.to(label.current, { opacity: 1, duration: 0.2, delay: 0.1 });
      } else {
        gsap.to(label.current, { opacity: 0, duration: 0.15 });
        gsap.to(el, { width: 14, height: 14, paddingLeft: 0, paddingRight: 0, duration: 0.35, ease: "power3.out" });
      }
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  return (
    <div
      ref={ring}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-50 hidden h-[14px] w-[14px] -translate-x-1/2 -translate-y-1/2 items-center justify-center whitespace-nowrap rounded-full bg-[#ece6da] mix-blend-difference"
    >
      <span ref={label} className="mono text-[0.75rem] text-black opacity-0" />
    </div>
  );
}
