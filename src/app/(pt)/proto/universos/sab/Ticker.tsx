import React from "react";
import { commodities } from "./commodities";

// The nine sectors running along the foot of the hero, like a board of quotes.
export default function Ticker({ className = "" }: { className?: string }) {
	const items = commodities.map((c) => (
		<span key={c.name} className="flex items-center gap-3 pr-10 min-[1024px]:pr-14">
			<span className="text-[#f4f4f2]">{c.code}</span>
			<span>{c.name}</span>
			<span className="opacity-50">{c.ref}</span>
		</span>
	));
	return (
		<div aria-hidden className={`overflow-hidden label text-[#f4f4f2]/60 ${className}`}>
			<div className="ticker flex w-max">
				<div className="flex">{items}</div>
				<div className="flex">{items}</div>
			</div>
		</div>
	);
}
