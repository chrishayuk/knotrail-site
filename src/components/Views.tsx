"use client";

import { hatch } from "@chrishayuk/hause/figure";

/** The guide's one diagram, drawn in the house hand. */
export function Views() {
	const box = "border p-4 voice-evidence text-xs sm:text-sm flex items-center min-h-14";
	const line = { borderColor: "var(--color-mist)" };
	return (
		<figure className="my-10" style={{ maxWidth: "none" }}>
			<div className="grid gap-3 sm:grid-cols-[1fr_1fr_1fr]">
				<div className="grid gap-3">
					<div className={box} style={line}>Resident rows</div>
					<div className={box} style={line}>Snapshot bytes, or one revision read from the journal</div>
				</div>
				<div className="grid gap-3">
					<div className={box + " opacity-60"} style={{ ...line, borderStyle: "dashed" }}>Already trusted by the application</div>
					<div className={box} style={line}>Validate layout and inverse</div>
				</div>
				<div className={box + " justify-center text-center"} style={{ borderColor: "var(--color-accent)", backgroundImage: hatch("color-mix(in srgb, var(--color-accent) 22%, transparent)", 6) }}>visit → ordered witnesses</div>
			</div>
			<figcaption className="voice-evidence text-xs opacity-60 leading-relaxed mt-4">Two sources, one visitor. The application pins a view or a root. Stored bytes are validated first. Both reach the same row interface, and ordered witnesses return to the application. Validated bytes can also be inspected under a budget.</figcaption>
		</figure>
	);
}
