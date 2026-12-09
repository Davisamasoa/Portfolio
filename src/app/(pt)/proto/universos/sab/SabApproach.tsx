"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "@/lib/motion";
import Reveal from "./Reveal";
import ChapterLabel from "./ChapterLabel";
import Stage from "./Stage";
import Viewer from "./Viewer";
import { specimenProps } from "./specimen-props";
import type { Shape } from "./specimens";

// From raw ore to refined bar: each beat of the approach turns the specimen one step further.
const beats: { headline: string; tag: string; text: string; shape: Shape; specimen: string }[] = [
	{
		headline: "We recognize the field.",
		tag: "Field recognition",
		text: "We validate the end-seller and end-buyer with a rigorous due diligence process.",
		shape: "crystal",
		specimen: "Quartz cluster",
	},
	{
		headline: "We work hands-on.",
		tag: "Hands-on technical approach",
		text: "With significant expertise at all levels of the team, we ensure optimal execution, reducing the burden on clients.",
		shape: "lattice",
		specimen: "Crystal lattice",
	},
	{
		headline: "We optimize the outcome.",
		tag: "Outcome optimization",
		text: "Delivering the best results based on deep market knowledge and a strong transaction track record.",
		shape: "ingot",
		specimen: "Refined bar",
	},
];

const STATEMENT = "We have a unique proposition and approach that we apply to each and every transaction.";

// The text of a beat, opening to its height when in focus and closing when not (the source
// used AnimatePresence: height and opacity over 0.5s, cubic-bezier(0.22, 1, 0.36, 1)).
function BeatText({ on, children }: { on: boolean; children: React.ReactNode }) {
	const ref = useRef<HTMLParagraphElement>(null);
	const prev = useRef(on);

	useEffect(() => {
		if (prev.current === on) return;
		prev.current = on;
		const tween = gsap.to(ref.current, {
			height: on ? "auto" : 0,
			opacity: on ? 1 : 0,
			duration: 0.5,
			ease: "power4.out",
			overwrite: true,
		});
		return () => {
			tween.kill();
		};
	}, [on]);

	return (
		<p
			ref={ref}
			aria-hidden={!on}
			className="overflow-hidden pl-10 pr-4 text-[15px] min-[1024px]:text-lg leading-snug text-[#0a0a0a]/70 max-w-[46ch]"
			style={on ? undefined : { height: 0, opacity: 0 }}
		>
			{children}
		</p>
	);
}

// A pinned screen: the specimen in its viewer (right on desktop, on top on a phone) and the
// three beats as an index that opens on the beat in focus. On a phone the statement comes
// first, on its own screen, with the specimen put away.
export default function SabApproach() {
	return (
		<section id="approach" className="relative bg-[#f4f4f2] text-[#0a0a0a]">
			<div className="min-[1024px]:hidden gutter pt-24 pb-16" {...specimenProps("ore", undefined, 0)}>
				<ChapterLabel number={1} title="The Approach" />
				<Reveal
					as="h2"
					text={STATEMENT}
					mutedFrom={7}
					className="font-light text-[2.4rem] min-[640px]:text-6xl leading-[0.98] tracking-[-0.035em] mt-10"
				/>
			</div>

			<Stage steps={beats.map((b) => b.shape)} frame="frame-approach" stepVh={80}>
				{(active) => (
					<div className="gutter h-full flex flex-col min-[1024px]:grid min-[1024px]:grid-cols-[1fr_1.1fr] gap-5 min-[1024px]:gap-12 pt-[calc(64px+0.75rem)] min-[1024px]:pt-[calc(72px+1.5rem)] pb-5 min-[1024px]:pb-8">
						<div className="order-2 min-[1024px]:order-1 flex flex-col justify-between min-h-0">
							<div className="hidden min-[1024px]:block">
								<ChapterLabel number={1} title="The Approach" />
								<Reveal
									as="h2"
									text={STATEMENT}
									mutedFrom={7}
									className="font-light text-[clamp(2.25rem,min(3.6vw,6.5vh),4rem)] leading-[1] tracking-[-0.035em] max-w-[17ch] mt-8"
								/>
							</div>

							<ol className="border-b border-[rgba(10,10,10,0.14)]">
								{beats.map((beat, i) => {
									const on = i === active;
									return (
										<li
											key={beat.tag}
											className={`border-t border-[rgba(10,10,10,0.14)] transition-opacity duration-500 ${on ? "" : "opacity-35"}`}
										>
											<div className="flex items-baseline gap-4 pt-3 min-[1024px]:pt-4 pb-3 min-[1024px]:pb-4">
												<span className="label tabular-nums w-6 shrink-0">{String(i + 1).padStart(2, "0")}</span>
												<span className="flex-1 text-[1.6rem] min-[640px]:text-3xl min-[1024px]:text-[clamp(1.6rem,2.3vw,2.4rem)] leading-[1.05] tracking-[-0.03em]">
													{beat.headline}
												</span>
												<span className="hidden min-[640px]:block label text-[#0a0a0a]/60">{beat.tag}</span>
											</div>
											<BeatText on={on}>
												<span className="block pb-4 min-[1024px]:pb-6">{beat.text}</span>
											</BeatText>
										</li>
									);
								})}
							</ol>
						</div>

						<Viewer
							id="frame-approach"
							className="order-1 min-[1024px]:order-2 flex-1 min-h-0 text-[#0a0a0a]"
							labels={[
								`Fig. ${String(active + 1).padStart(2, "0")}`,
								beats[active].specimen,
								"From raw to refined",
								`${String(active + 1).padStart(2, "0")} / 03`,
							]}
						/>
					</div>
				)}
			</Stage>
		</section>
	);
}
