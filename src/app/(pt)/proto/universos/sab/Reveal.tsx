"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "@/lib/motion";

type Props = {
	text: string;
	// Index of the word from which the rest is dimmed, a second voice closing the line
	mutedFrom?: number;
	className?: string;
	delay?: number;
	as?: "h1" | "h2" | "h3" | "p" | "div";
	// When set, the words rise as soon as it is true (after `delay`) instead of on scroll
	play?: boolean;
};

// Each word rises out of its own line mask once, when scrolled into view. The source's
// cubic-bezier(0.22, 1, 0.36, 1) is easeOutQuint, which is GSAP's power4.out.
export default function Reveal({ text, mutedFrom = Infinity, className = "", delay = 0, as = "div", play }: Props) {
	const ref = useRef<HTMLElement>(null);
	const words = text.split(" ");

	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		const targets = el.querySelectorAll("[data-word]");
		let tween: gsap.core.Tween | undefined;
		const run = () => {
			tween = gsap.fromTo(
				targets,
				{ yPercent: 105, y: 0 },
				{ yPercent: 0, y: 0, duration: 0.8, ease: "power4.out", stagger: 0.03, delay },
			);
		};

		if (play !== undefined) {
			if (play) run();
			return () => {
				tween?.kill();
			};
		}

		const io = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				io.disconnect();
				run();
			},
			{ rootMargin: "0px 0px -10% 0px" },
		);
		io.observe(el);
		return () => {
			io.disconnect();
			tween?.kill();
		};
	}, [play, delay]);

	return React.createElement(
		as,
		{ ref, "aria-label": text, className },
		words.map((w, i) => (
			<React.Fragment key={i}>
				<span aria-hidden className="inline-block overflow-hidden align-bottom pb-[0.1em] -mb-[0.1em]">
					<span
						data-word
						className={`inline-block ${i >= mutedFrom ? "opacity-40" : ""}`}
						style={{ transform: "translateY(105%)" }}
					>
						{w}
					</span>
				</span>
				{i < words.length - 1 && " "}
			</React.Fragment>
		)),
	);
}
