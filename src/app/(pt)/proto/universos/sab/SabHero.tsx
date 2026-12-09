"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "@/lib/motion";
import Reveal from "./Reveal";
import Button from "./Button";
import Viewer from "./Viewer";
import Ticker from "./Ticker";
import { specimenProps } from "./specimen-props";

const pillars = ["Client focused", "Uncompromising standards", "Unobvious solutions"];

// Black opening screen. The specimen gathers from dust as a raw lump of ore in its viewer:
// on the right on desktop, between the bar and the title on a phone.
// `play` starts the entrance (the source waited for its intro overlay with a fixed delay).
// The delays below are the source's own, counted from the moment `play` turns true.
export default function SabHero({ play }: { play: boolean }) {
	const viewer = useRef<HTMLDivElement>(null);
	const list = useRef<HTMLUListElement>(null);
	const cta = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!play) return;
		// Opacity in the source used motion's default ease [0.25, 0.1, 0.35, 1] and 0.3s
		// unless a duration was given; the y offset used a spring (stiffness 500, damping 25)
		const tweens = [
			gsap.to(viewer.current, { opacity: 1, delay: 0.3, duration: 1, ease: "power2.out" }),
			gsap.to(list.current, { opacity: 1, delay: 0.8, duration: 0.8, ease: "power2.out" }),
			gsap.to(cta.current, { opacity: 1, delay: 1, duration: 0.3, ease: "power2.out" }),
			gsap.to(cta.current, { y: 0, delay: 1, duration: 0.5, ease: "back.out(1.2)" }),
		];
		return () => {
			tweens.forEach((t) => t.kill());
		};
	}, [play]);

	return (
		<section
			id="top"
			className="relative bg-[#0a0a0a] text-[#f4f4f2] flex flex-col min-h-[100svh] min-[1024px]:h-[100svh] min-[1024px]:min-h-[680px]"
			{...specimenProps("ore", "frame-hero")}
		>
			<div className="gutter flex-1 min-h-0 flex flex-col min-[1024px]:grid min-[1024px]:grid-cols-[1.1fr_1fr] min-[1024px]:gap-12 pt-[calc(64px+0.75rem)] min-[1024px]:pt-[calc(72px+1.5rem)]">
				<div className="flex flex-col justify-end order-2 min-[1024px]:order-1 pt-6 min-[1024px]:pt-0 min-[1024px]:pb-8">
					<Reveal
						as="h1"
						text="Commodity Market Redefined."
						play={play}
						mutedFrom={2}
						className="font-light text-[clamp(3rem,14vw,4.5rem)] min-[640px]:text-[clamp(4.5rem,11vw,7rem)] min-[1024px]:text-[clamp(4.5rem,min(8.5vw,16vh),10rem)] leading-[0.88] tracking-[-0.045em]"
					/>
				</div>

				<div
					ref={viewer}
					className="order-1 min-[1024px]:order-2 flex-1 flex flex-col min-h-[38svh] min-[1024px]:min-h-0 min-[1024px]:pb-8"
					style={{ opacity: 0 }}
				>
					<Viewer
						id="frame-hero"
						className="flex-1 text-[#f4f4f2]"
						labels={["Specimen 00", "Raw ore", "Commodity advisory", "Asia · LatAm · ME · EU · US"]}
					/>
				</div>
			</div>

			<div className="gutter">
				<div className="pt-5 pb-5 min-[1024px]:pb-6 border-t border-[rgba(244,244,242,0.16)] grid gap-5 min-[1024px]:grid-cols-[1.1fr_1fr] min-[1024px]:gap-12 min-[1024px]:items-end">
					<ul
						ref={list}
						className="flex flex-wrap gap-x-6 gap-y-2 label text-[#f4f4f2]/60"
						style={{ opacity: 0 }}
					>
						{pillars.map((p, i) => (
							<li key={p} className="flex gap-2">
								<span className="text-[#f4f4f2]/30 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
								{p}
							</li>
						))}
					</ul>
					<div className="flex flex-col min-[640px]:flex-row min-[640px]:items-end gap-5 min-[640px]:justify-between">
						<Reveal
							as="p"
							text="Through our strategic approach, we provide clients with unique solutions that enable them to succeed."
							play={play}
							delay={0.6}
							className="text-base min-[1024px]:text-lg leading-snug text-[#f4f4f2]/80 max-w-[40ch]"
						/>
						<div ref={cta} className="shrink-0" style={{ opacity: 0, transform: "translateY(8px)" }}>
							<Button href="#contact" text="Arrange a meeting" variant="light" />
						</div>
					</div>
				</div>
			</div>
			<Ticker className="border-t border-[rgba(244,244,242,0.16)] py-4" />
		</section>
	);
}
