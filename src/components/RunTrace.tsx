"use client";

import { useState } from "react";
import { hatch } from "@chrishayuk/hause/figure";
import { tick } from "@chrishayuk/hause/sound";

/** Replays which operations the released example ran at each step. An instrument. */
export type Step = { name: string; town: string; ran: number[] };
const OPS = [
	{ id: 1, name: "North", kind: "Plant", reads: "its own last output" },
	{ id: 2, name: "South", kind: "Plant", reads: "its own last output" },
	{ id: 3, name: "Spare", kind: "Plant", reads: "its own last output" },
	{ id: 4, name: "East", kind: "Hub", reads: "North × 0.9, and Spare × 0.5 when short" },
	{ id: 5, name: "West", kind: "Hub", reads: "South × 0.9" },
	{ id: 6, name: "Town", kind: "City", reads: "East and West" },
];
const WHY = [
	"Nothing is known yet, so all six operations run.",
	"The line from East to Town goes from 0.8 to 0.9 in a new revision. Only Town reads that line, so only Town runs.",
	"A new tick: North drops to 10 and East falls short, so its reserve line to Spare opens. South gives the same value as before, so West is not run again.",
	"The session was saved and opened again. Every cause is unchanged, so nothing runs and the answer is the same.",
];

export function RunTrace({ steps, source }: { steps: Step[]; source: string }) {
	const [at, setAt] = useState(1);
	const step = steps[at];
	return (
		<div>
			<div className="flex flex-wrap gap-2 mb-8" role="group" aria-label="Steps of the recorded run">
				{steps.map((s, i) => <button key={s.name} aria-pressed={i === at} onClick={() => { setAt(i); tick(); }} className="voice-evidence text-xs sm:text-sm border min-h-11 px-4" style={{ borderColor: i === at ? "var(--color-accent)" : "var(--color-mist)", color: i === at ? "var(--color-accent)" : undefined }}>{i + 1} · {s.name}</button>)}
			</div>
			<div className="grid grid-cols-2 sm:grid-cols-3 border-t border-l" style={{ borderColor: "var(--color-mist)" }}>
				{OPS.map((op) => {
					const ran = step.ran.includes(op.id);
					return (
						<div key={op.id} className="border-r border-b p-4 sm:p-5 min-h-32 flex flex-col justify-between gap-3" style={{ borderColor: "var(--color-mist)", backgroundImage: ran ? hatch("color-mix(in srgb, var(--color-accent) 30%, transparent)", 6) : undefined }}>
							<div>
								<p className="voice-evidence text-[10px] uppercase tracking-[0.1em] opacity-60">{op.id} · {op.kind}</p>
								<p className="voice-editorial text-2xl mt-2">{op.name}</p>
								<p className="voice-system text-xs opacity-60 mt-2 leading-relaxed">{op.reads}</p>
							</div>
							<p className="voice-evidence text-xs uppercase tracking-[0.1em]" style={{ color: ran ? "var(--color-accent)" : undefined, opacity: ran ? 1 : 0.5 }}>{ran ? "ran" : "did not run"}</p>
						</div>
					);
				})}
			</div>
			<div aria-live="polite" className="mt-8 grid sm:grid-cols-[12rem_1fr] gap-4 sm:gap-8 items-baseline">
				<p className="voice-evidence"><span className="text-xs opacity-60 block mb-1">Town receives</span><span className="text-3xl">{step.town}</span></p>
				<p className="voice-system text-base opacity-85 leading-relaxed">{WHY[at]}</p>
			</div>
			<p className="voice-evidence text-xs opacity-50 leading-relaxed max-w-2xl mt-8">
				{steps.map((s) => `${s.name}: Town receives ${s.town}, ${s.ran.length || "no"} operation${s.ran.length === 1 ? "" : "s"} ran`).join(". ")}. {source}.
			</p>
		</div>
	);
}
