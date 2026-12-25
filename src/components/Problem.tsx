"use client";

import { useState } from "react";
import { tick } from "@chrishayuk/hause/sound";

const ACCENT = "var(--color-accent)";
const QUIET = "var(--color-mist)";
/** Three everyday computational graphs with the same shape. The first box is the one that changes. */
const EXAMPLES = [
	{ name: "Spreadsheet", boxes: ["Price", "Quantity", "Tax rate", "Subtotal", "Total"], says: "Change the price. The subtotal and the total are now out of date. The tax rate is fine." },
	{ name: "Software build", boxes: ["Code", "Library", "Images", "Program", "App"], says: "Change the code. The program and the app are now out of date. The images are fine." },
	{ name: "AI model", boxes: ["Words", "Weights A", "Weights B", "Layer", "Answer"], says: "Change the words. The layer and the answer are now out of date. The weights are fine." },
];
const SPOTS = [[0, 8], [0, 108], [0, 208], [222, 58], [444, 133]];
const WIRES = [[0, 3], [1, 3], [3, 4], [2, 4]];
const HIT = [0, 3, 4];

export function ProblemPicture() {
	const [i, setI] = useState(0);
	const e = EXAMPLES[i];
	return (
		<div>
			<div role="group" aria-label="Choose an example" className="flex flex-wrap gap-3 mb-8">
				{EXAMPLES.map((x, k) => <button key={x.name} aria-pressed={k === i} onClick={() => { setI(k); tick(); }} className="voice-system text-base min-h-11 px-5 border" style={{ borderColor: k === i ? ACCENT : QUIET, background: k === i ? ACCENT : "transparent", color: k === i ? "var(--color-ink)" : "inherit" }}>{x.name}</button>)}
			</div>
			<svg viewBox="-3 0 606 290" className="w-full h-auto" role="img" aria-label={`${e.boxes[0]} and ${e.boxes[1]} feed ${e.boxes[3]}. ${e.boxes[3]} and ${e.boxes[2]} feed ${e.boxes[4]}.`}>
				{WIRES.map(([a, b]) => {
					const on = HIT.includes(a) && HIT.includes(b), x = SPOTS[a][0] + 156, y = SPOTS[a][1] + 36, u = SPOTS[b][0], v = SPOTS[b][1] + 36, m = (x + u) / 2;
					return <path key={a + "-" + b} d={`M${x} ${y}C${m} ${y} ${m} ${v} ${u} ${v}`} fill="none" stroke={on ? ACCENT : QUIET} strokeWidth={on ? 5 : 2} />;
				})}
				{SPOTS.map(([x, y], k) => <g key={k}><rect x={x} y={y} width={156} height={72} fill="var(--bg)" stroke={HIT.includes(k) ? ACCENT : QUIET} strokeWidth={HIT.includes(k) ? 3 : 1.5} /><text x={x + 78} y={y + 44} textAnchor="middle" fill="var(--fg)" fontSize={25} style={{ fontFamily: "var(--font-display)" }}>{e.boxes[k]}</text></g>)}
			</svg>
			<p aria-live="polite" className="voice-system text-base opacity-85 mt-6">{e.says}</p>
		</div>
	);
}
