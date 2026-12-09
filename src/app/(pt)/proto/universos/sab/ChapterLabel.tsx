"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "@/lib/motion";

// "(01) --- THE APPROACH", the rule drawing in on view.
export default function ChapterLabel({
	number,
	title,
	className = "",
}: {
	number: number;
	title: string;
	className?: string;
}) {
	const rule = useRef<HTMLSpanElement>(null);

	useEffect(() => {
		const el = rule.current;
		if (!el) return;
		let tween: gsap.core.Tween | undefined;
		const io = new IntersectionObserver(([entry]) => {
			if (!entry.isIntersecting) return;
			io.disconnect();
			// cubic-bezier(0.65, 0, 0.35, 1) is easeInOutCubic
			tween = gsap.fromTo(el, { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: "power3.inOut" });
		});
		io.observe(el);
		return () => {
			io.disconnect();
			tween?.kill();
		};
	}, []);

	return (
		<div className={`label flex items-center gap-4 ${className}`}>
			<span className="opacity-50 tabular-nums">({String(number).padStart(2, "0")})</span>
			<span
				ref={rule}
				aria-hidden
				className="block h-px w-10 bg-current opacity-50 origin-left"
				style={{ transform: "scaleX(0)" }}
			/>
			<span>{title}</span>
		</div>
	);
}
