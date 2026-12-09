"use client";

import { useEffect } from "react";

/** Adds `data-in` to elements marked `data-reveal` inside `root` as they enter the view. */
export function useReveal(root: HTMLElement | null, scroller: HTMLElement | null) {
  useEffect(() => {
    if (!root) return;
    const els = root.querySelectorAll<HTMLElement>("[data-reveal]");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.setAttribute("data-in", "")),
      { root: scroller, rootMargin: "0px 0px -12% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [root, scroller]);
}
