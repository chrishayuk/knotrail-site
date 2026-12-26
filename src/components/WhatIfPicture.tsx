"use client";

import { CodeBlock } from "@chrishayuk/hause/components/CodeBlock";
import { useState } from "react";
import { tick } from "@chrishayuk/hause/sound";

const ACCENT = "var(--color-accent)";
const QUIET = "var(--color-mist)";
const signed = (n: number) => (n > 0 ? "+" + n : String(n).replace("-", "−"));
type Step = { members: { name: string; trust: number; says: number }[]; result: number; ran: number | null };
const TEXT = [
	{ ask: "", says: "Ada and Ben are trusted most, so only their scores are added. Now ask a question." },
	{ ask: "What if Ben said nothing?", says: "Ben still has a seat, but adds nothing. Only the sum was done again." },
	{ ask: "What if nobody trusted Ben?", says: "Cleo takes the seat, and the answer drops below zero." },
	{ ask: "What if Cleo loved the plan?", says: "Cleo has no seat, so nobody looked at that score. Knotrail noticed, and ran nothing." },
];

/** Three questions asked of one running vote, from the recorded example. Orange marks who counts. */
export function WhatIfPicture({ steps, names }: { steps: Step[]; names: string[][] }) {
	const [i, setI] = useState(0);
	const s = steps[i], ask = (n: number) => { setI(n); tick(); };
	return (
		<div>
			<p className="voice-system text-base opacity-75">Three people score a plan. Only the two most trusted count.</p>
			<div className="grid grid-cols-3 gap-2 sm:gap-4 mt-4">
				{s.members.map((m, n) => {
					const on = names[i].includes(m.name), was = steps[0].members[n];
					const mark = (changed: boolean) => (changed ? { color: ACCENT, fontWeight: 600 } : undefined);
					return (
						<div key={m.name} className="border-2 p-3 sm:p-5 min-w-0" style={{ borderColor: on ? ACCENT : QUIET, borderStyle: on ? "solid" : "dashed" }}>
							<p className="voice-editorial text-2xl sm:text-3xl">{m.name}</p>
							<p className="voice-system text-sm sm:text-base mt-2" style={mark(m.trust !== was.trust)}>Trust {m.trust}</p>
							<p className="voice-system text-sm sm:text-base" style={mark(m.says !== was.says)}>Score {signed(m.says)}</p>
							<p className="voice-system text-sm mt-2 opacity-85">{on ? "counts" : "no seat"}</p>
						</div>
					);
				})}
			</div>
			<div aria-live="polite" className="sm:min-h-44 mt-6">
				<p className="voice-editorial text-4xl leading-tight">{i ? "The answer would be" : "The answer is"} {signed(s.result)}</p>
				<p className="voice-system text-lg leading-relaxed opacity-85 mt-3">{TEXT[i].says}</p>
				{s.ran !== null && <p className="voice-evidence text-sm mt-3" style={{ color: ACCENT }}>{s.ran} OF 12 STEPS WORKED OUT · NOTHING SAVED</p>}
			</div>
			<div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 mt-6">
				{steps.map((_, n) => n > 0 && <button key={n} onClick={() => ask(n)} aria-pressed={n === i} className="voice-system text-base font-medium min-h-12 px-5 border text-left" style={n === i ? { background: ACCENT, borderColor: ACCENT, color: "var(--color-ink)" } : { borderColor: QUIET }}>{TEXT[n].ask}</button>)}
				{i > 0 && <button onClick={() => ask(0)} className="voice-system text-base min-h-12 px-3 text-left underline underline-offset-4">Take it back</button>}
			</div>
			<details className="border-t pt-4 mt-8" style={{ borderColor: QUIET }}>
				<summary className="voice-system text-base cursor-pointer min-h-11 flex items-center underline underline-offset-4">See the real command</summary>
				<CodeBlock kind="shell" code="cargo run --locked -p knotrail --example vote --features compute" className="mt-3" />
			</details>
		</div>
	);
}
