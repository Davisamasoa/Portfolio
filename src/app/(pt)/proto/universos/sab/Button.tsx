import React from "react";

type Props = {
	text: string;
	// Renders a link when set; otherwise a <button>.
	href?: string;
	type?: "button" | "submit";
	// `light` sits on the black sections, `dark` on the white ones
	variant?: "dark" | "light";
	className?: string;
};

export function Arrow({ className = "" }: { className?: string }) {
	return (
		<svg viewBox="0 0 10 10" className={`w-2.5 h-2.5 ${className}`} aria-hidden>
			<path d="M1 5h7.5M5.5 2l3 3-3 3" fill="none" stroke="currentColor" strokeWidth="1.2" />
		</svg>
	);
}

// Mono CTA with an arrow, e.g. "ARRANGE A MEETING →". Hover turns it to an outline.
export default function Button({ text, href, type = "button", variant = "dark", className = "" }: Props) {
	const classes = `group inline-flex items-center gap-5 h-11 pl-5 pr-4 label border transition-colors duration-300 ${
		variant === "dark"
			? "bg-[#0a0a0a] text-[#f4f4f2] border-[#0a0a0a] hover:bg-transparent hover:text-[#0a0a0a]"
			: "bg-[#f4f4f2] text-[#0a0a0a] border-[#f4f4f2] hover:bg-transparent hover:text-[#f4f4f2]"
	} ${className}`;

	const content = (
		<>
			<span>{text}</span>
			<Arrow className="transition-transform duration-300 group-hover:translate-x-1" />
		</>
	);

	return href ? (
		<a href={href} className={classes}>
			{content}
		</a>
	) : (
		<button type={type} className={classes}>
			{content}
		</button>
	);
}
