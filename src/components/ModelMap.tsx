"use client";

import { useState } from "react";
import { tick } from "@chrishayuk/hause/sound";

const ACCENT = "var(--color-accent)";
const QUIET = "var(--color-mist)";
export type Model = { name: string; weights: number; map: number; parts: number; files: number };
const size = (b: number) => b >= 1e9 ? (b / 1e9).toFixed(1) + " GB" : b >= 1e6 ? Math.round(b / 1e6) + " MB" : Math.round(b / 1e3) + " KB";

/** A big container on the left, the small map made from it on the right. */
export function ModelMap({ models }: { models: Model[] }) {
	const [i, setI] = useState(0);
	const m = models[i];
	return (
		<div>
			<div role="group" aria-label="Choose a model" className="flex flex-wrap gap-3 mb-8">
				{models.map((x, k) => <button key={x.name} aria-pressed={k === i} onClick={() => { setI(k); tick(); }} className="voice-system text-base min-h-11 px-5 border" style={{ borderColor: k === i ? ACCENT : QUIET, background: k === i ? ACCENT : "transparent", color: k === i ? "var(--color-ink)" : "inherit" }}>{x.name}</button>)}
			</div>
			<svg viewBox="0 0 600 270" className="w-full h-auto" role="img" aria-label={`${m.name}: a ${size(m.weights)} container and the ${size(m.map)} map made from it`} fill="none">
				<rect x={2} y={2} width={270} height={266} stroke={QUIET} strokeWidth={1.5} />
				{Array.from({ length: m.files }, (_, k) => <rect key={k} x={22} y={96 + k * (156 / m.files)} width={230} height={156 / m.files - 10} stroke={QUIET} strokeWidth={1.5} />)}
				<text x={22} y={40} fill="var(--fg)" fontSize={18} opacity={0.75} style={{ fontFamily: "var(--font-system)" }}>The container</text>
				<text x={22} y={76} fill="var(--fg)" fontSize={34} style={{ fontFamily: "var(--font-display)" }}>{size(m.weights)}</text>
				<path d="M290 135H386M374 125l14 10-14 10" stroke={ACCENT} strokeWidth={3} />
				<rect x={410} y={80} width={186} height={110} stroke={ACCENT} strokeWidth={3} />
				<text x={428} y={112} fill="var(--fg)" fontSize={18} opacity={0.75} style={{ fontFamily: "var(--font-system)" }}>The map</text>
				<text x={428} y={152} fill="var(--fg)" fontSize={34} style={{ fontFamily: "var(--font-display)" }}>{size(m.map)}</text>
			</svg>
			<p aria-live="polite" className="voice-system text-base opacity-85 mt-6">{m.name} has {m.parts} blocks of numbers in {m.files} files. The map lists every one. The numbers themselves stay in the container.</p>
		</div>
	);
}
