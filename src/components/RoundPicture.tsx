"use client";

import { useState } from "react";
import { swap, tick } from "@chrishayuk/hause/sound";
import { STOPS } from "@/data/round";

const ACCENT = "var(--color-accent)";
const QUIET = "var(--color-mist)";
const MOVE = "transform var(--motion-considered) var(--ease-hause), opacity var(--motion-considered) var(--ease-hause)";
type View = "all" | "letter" | "parcel" | "off";
const list = (load: string) => STOPS.filter((s) => s.load === load).map((s) => s.house).join(", ").replace(/, (\d+)$/, " and $1");
const VIEWS: { id: View; button: string; says: string }[] = [
	{ id: "all", button: "The whole round", says: "Five stops, in order. House 9 gets two letters, and both count." },
	{ id: "letter", button: "Only letters", says: `Letters go to ${list("letter")}. It goes straight to them, without checking the parcels.` },
	{ id: "parcel", button: "Only parcels", says: `Parcels go to ${list("parcel")}, still in the right order.` },
	{ id: "off", button: "Cancel the letters", says: "The parcels move up. Press another button and the letters come back exactly where they were." },
];

/** A delivery van's stops. One kind can be picked out, or taken off and put back. */
export function RoundPicture() {
	const [view, setView] = useState<View>("all");
	let gone = 0;
	return (
		<div>
			<div role="group" aria-label="Choose what to deliver" className="flex flex-wrap gap-3 mb-8">
				{VIEWS.map((v) => <button key={v.id} aria-pressed={v.id === view} onClick={() => { setView(v.id); if (v.id === "off") swap(); else tick(); }} className="voice-system text-base min-h-11 px-4 border" style={{ borderColor: v.id === view ? ACCENT : QUIET, background: v.id === view ? ACCENT : "transparent", color: v.id === view ? "var(--color-ink)" : "inherit" }}>{v.button}</button>)}
			</div>
			<svg viewBox="0 0 600 190" className="w-full h-auto" role="img" aria-label={VIEWS.find((v) => v.id === view)!.says} fill="none">
				<path d="M0 164H600" stroke={QUIET} strokeWidth={2} /><path d="M0 178H600" stroke={QUIET} strokeWidth={2} strokeDasharray="14 12" />
				<g stroke="var(--fg)" strokeWidth={2.5}><path d="M6 128H50V108H70L84 128V152H6Z" fill="var(--bg)" /><circle cx={24} cy={153} r={8} fill="var(--bg)" /><circle cx={66} cy={153} r={8} fill="var(--bg)" /></g>
				{STOPS.map((s, i) => {
					const off = view === "off" && s.load === "letter", on = view === s.load, dim = (view === "letter" || view === "parcel") && !on;
					const x = 104 + (i - (view === "off" ? gone : 0)) * 100;
					if (s.load === "letter") gone++;
					return (
						<g key={i} style={{ transform: `translate(${x}px, 0px)`, opacity: off ? 0 : dim ? 0.28 : 1, transition: MOVE }}>
							<path d="M4 92L42 60L80 92V152H4Z" fill="var(--bg)" stroke={on ? ACCENT : QUIET} strokeWidth={on ? 4 : 2} />
							<text x={42} y={132} textAnchor="middle" fill="var(--fg)" fontSize={36} style={{ fontFamily: "var(--font-display)" }}>{s.house}</text>
							{s.load === "letter"
								? <path d="M22 16H62V42H22ZM22 16L42 32L62 16" stroke={on ? ACCENT : "var(--fg)"} strokeWidth={2.5} />
								: <path d="M25 10H59V44H25ZM25 22H59M42 10V22" stroke={on ? ACCENT : "var(--fg)"} strokeWidth={2.5} />}
						</g>
					);
				})}
			</svg>
			<p aria-live="polite" className="voice-system text-lg leading-relaxed opacity-85 mt-6 sm:min-h-16">{VIEWS.find((v) => v.id === view)!.says}</p>
		</div>
	);
}
