import React from "react";

// The specimen's frame: corner brackets, a faint crosshair and mono readouts in the corners,
// like the stage of an assay microscope. The element with `id` is what the specimen fills;
// `children` (the film's thumbnail) sit inside, inset clear of the corner readouts.
export default function Viewer({
	id,
	labels = [],
	className = "",
	children,
}: {
	id?: string;
	// Top left, top right, bottom left, bottom right
	labels?: React.ReactNode[];
	className?: string;
	children?: React.ReactNode;
}) {
	const corner = "absolute w-3 h-3 border-current opacity-60";
	const spots = ["top-3 left-4", "top-3 right-4 text-right", "bottom-3 left-4", "bottom-3 right-4 text-right"];
	return (
		<div className={`relative ${className}`}>
			{id && <div id={id} className="absolute inset-0" />}
			{children && <div className="relative px-4 min-[640px]:px-6 py-9 min-[640px]:py-10">{children}</div>}
			<span aria-hidden className={`${corner} top-0 left-0 border-t border-l`} />
			<span aria-hidden className={`${corner} top-0 right-0 border-t border-r`} />
			<span aria-hidden className={`${corner} bottom-0 left-0 border-b border-l`} />
			<span aria-hidden className={`${corner} bottom-0 right-0 border-b border-r`} />
			<span aria-hidden className="absolute left-1/2 top-1/2 w-5 h-px -translate-x-1/2 bg-current opacity-20" />
			<span aria-hidden className="absolute left-1/2 top-1/2 h-5 w-px -translate-y-1/2 bg-current opacity-20" />
			{labels.map((label, i) =>
				label ? (
					<span key={i} className={`absolute label opacity-50 ${spots[i]}`}>
						{label}
					</span>
				) : null,
			)}
		</div>
	);
}
