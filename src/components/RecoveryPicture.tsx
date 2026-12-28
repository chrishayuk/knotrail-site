"use client";

import { useState } from "react";
import { refuse, swap, tick } from "@chrishayuk/hause/sound";
import type { Part, Scenario } from "@/data/recovery";

const A = "var(--color-accent)", QUIET = "var(--color-mist)";
const LOOK: Record<Part, { word: string; border: string; background?: string; dash?: boolean }> = {
	whole: { word: "whole", border: QUIET, background: "color-mix(in srgb, var(--fg) 14%, transparent)" },
	gone: { word: "gone", border: QUIET, dash: true },
	wrong: { word: "damaged", border: A, background: `repeating-linear-gradient(135deg, ${A} 0 3px, transparent 3px 11px)` },
	moved: { word: "out of order", border: A, background: `repeating-linear-gradient(90deg, ${A} 0 3px, transparent 3px 22px)` },
	refused: { word: "refused", border: A, dash: true },
	again: { word: "made again", border: A, background: "color-mix(in srgb, var(--color-accent) 55%, transparent)" },
};
const PARTS = [["told", "What the shop was told", "It can't be worked out. Only a backup brings it back."], ["graph", "The graph and its versions", "Kept with a fingerprint for every piece."], ["results", "What was worked out", "It follows from the two above."]] as const;

/** Break one file in several ways. Each frame is what a recording of the engine says. */
export function RecoveryPicture({ scenarios, source }: { scenarios: Scenario[]; source: string }) {
	const [which, setWhich] = useState(0);
	const [at, setAt] = useState(0);
	const scene = scenarios[which], frame = at ? scene.frames[at - 1] : null, next = scene.frames[at];
	const choose = (i: number) => { setWhich(i); setAt(0); tick(); };
	const go = () => {
		if (!next) { setAt(0); tick(); return; }
		setAt(at + 1);
		if (next.reply) refuse(); else swap();
	};
	return (
		<div className="hause-grid gap-y-10">
			<div className="col-span-12 lg:col-span-4">
				<p className="voice-system text-base opacity-75 mb-3">What goes wrong?</p>
				<ul className="border-t" style={{ borderColor: QUIET }}>
					{scenarios.map((s, i) => (
						<li key={s.id} className="border-b" style={{ borderColor: QUIET }}>
							<button type="button" aria-pressed={i === which} onClick={() => choose(i)} className="voice-system text-lg text-left w-full min-h-12 py-3 pl-4 border-l-4" style={{ borderColor: i === which ? A : "transparent" }}>{s.name}</button>
						</li>
					))}
				</ul>
			</div>
			<div className="col-span-12 lg:col-start-6 lg:col-span-7 min-w-0">
				<div className="space-y-3">
					{PARTS.map(([key, name, about]) => {
						const part = frame ? frame[key] : "whole", look = LOOK[part];
						return (
							<div key={key} className="grid sm:grid-cols-[1fr_14rem] gap-x-6 gap-y-2 items-center">
								<div><p className="voice-system text-lg">{name}</p><p className="voice-system text-sm opacity-70">{about}</p></div>
								<div className="h-16 border-2 flex items-center justify-center" style={{ borderColor: look.border, borderStyle: look.dash ? "dashed" : "solid", background: look.background }}><span className="voice-system text-base font-medium px-2" style={{ background: "var(--bg)" }}>{look.word}</span></div>
							</div>
						);
					})}
				</div>
				<div role="status" className="mt-8 min-h-48 sm:min-h-44">
					<p className="voice-evidence text-sm opacity-70">{at} of {scene.frames.length}</p>
					<h2 className="voice-editorial text-3xl sm:text-4xl mt-1">{frame ? frame.title : "A shop, after a hundred days."}</h2>
					<p className="voice-system text-lg leading-relaxed opacity-85 mt-3">{frame ? frame.says : "All of it lies in one file. Now something goes wrong."}</p>
					{frame?.reply && <pre className="voice-evidence text-xs whitespace-pre-wrap break-words border-l-2 pl-4 mt-4" style={{ borderColor: A }}>{frame.reply}</pre>}
				</div>
				<button type="button" onClick={go} className="voice-system text-lg font-medium min-h-14 px-8 mt-6 w-full sm:w-auto" style={{ background: A, color: "var(--color-ink)" }}>{next ? next.button : "Start again"}</button>
				<p className="voice-evidence text-xs opacity-65 mt-6">A recording of the engine, not a simulation in this page. {source}</p>
			</div>
		</div>
	);
}
