"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { specimenProps } from "./specimen-props";
import type { Shape } from "./specimens";

// A pinned screen that steps through several specimens in place. The stage itself sticks
// for the whole track; under it, one marker per step (`stepVh` of scroll each) tells the
// specimen which shape to take in `frame`. `children` gets the step in focus, so the text
// changes in place beside (or under) the specimen instead of scrolling past it, and `goTo`,
// which scrolls to a step.
export default function Stage({
	steps,
	frame,
	stepVh = 75,
	className = "",
	children,
}: {
	steps: Shape[];
	frame: string;
	stepVh?: number;
	className?: string;
	children: (active: number, goTo: (step: number) => void) => React.ReactNode;
}) {
	const track = useRef<HTMLDivElement>(null);
	const [active, setActive] = useState(0);

	const goTo = useCallback((step: number) => {
		const item = track.current?.children[step];
		if (!item) return;
		const r = item.getBoundingClientRect();
		const top = window.scrollY + r.top + r.height / 2 - window.innerHeight / 2;
		window.scrollTo({ top, behavior: "smooth" });
	}, []);

	useEffect(() => {
		let frameId = 0;
		const update = () => {
			frameId = 0;
			const el = track.current;
			if (!el) return;
			const middle = window.innerHeight / 2;
			const items = Array.from(el.children) as HTMLElement[];
			let next = 0;
			items.forEach((item, i) => {
				if (item.getBoundingClientRect().top <= middle) next = i;
			});
			setActive(next);
		};
		const onScroll = () => {
			if (!frameId) frameId = requestAnimationFrame(update);
		};
		update();
		window.addEventListener("scroll", onScroll, { passive: true });
		window.addEventListener("resize", onScroll);
		return () => {
			cancelAnimationFrame(frameId);
			window.removeEventListener("scroll", onScroll);
			window.removeEventListener("resize", onScroll);
		};
	}, []);

	return (
		<div className={`relative ${className}`}>
			<div className="sticky top-0 h-[100svh] overflow-hidden">{children(active, goTo)}</div>
			{/* The track: as tall as the steps, laid over the stage but letting clicks through
			    to it (the table's tiles are buttons) */}
			<div ref={track} aria-hidden className="relative -mt-[100svh] pointer-events-none" style={{ minHeight: "100svh" }}>
				{steps.map((shape, i) => (
					<div key={i} style={{ height: `${stepVh}svh` }} {...specimenProps(shape, frame)} />
				))}
			</div>
		</div>
	);
}
