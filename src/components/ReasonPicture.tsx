"use client";

import { CodeBlock } from "@chrishayuk/hause/components/CodeBlock";
import { useState } from "react";
import { swap } from "@chrishayuk/hause/sound";

const ACCENT = "var(--color-accent)";
const QUIET = "var(--color-mist)";
const MOVE = "transform var(--motion-considered) var(--ease-hause)";
export type Reason = { command: string; operations: { id: string; name: string; reads: string[]; value?: number }[]; ran: { id: string }[]; noticed?: { id: string }[] };
const TEXT = [
	{ says: "The bill needs the total. The audit keeps a note of how the total was made.", next: "Try a swap first" },
	{ says: "Only a try. Nothing is saved. Knotrail says the audit would change and the bill would not.", next: "Swap them for real" },
	{ says: "The total is the same, so the bill is left alone. The audit runs, because the reason is new.", next: "Swap them back" },
	{ says: "Nothing runs. Knotrail has seen this before and still has every answer.", next: "Start again" },
];

/** One total, worked out two ways. Orange marks what the recorded run worked out again. A dashed edge marks what a try says would change. */
export function ReasonPicture({ steps }: { steps: Reason[] }) {
	const [i, setI] = useState(0);
	const s = steps[i], op = (name: string) => s.operations.find((o) => o.name === name)!;
	const ran = (name: string) => s.ran.some((r) => r.id === op(name).id);
	const would = (name: string) => !!s.noticed?.some((r) => r.id === op(name).id);
	const swapped = op("total").reads[0] === op("right").id;
	const first = steps[0].operations.find((o) => o.name === "audit")!.value;
	const sum = `${op("total").reads.map((id) => s.operations.find((o) => o.id === id)!.value).join(" + ")} = ${op("total").value}`;
	const title = s.noticed ? "What if we swap them?" : sum;
	const box = (name: string, x: number, y: number, label: string, small: string) => (
		<g key={name} style={{ transform: `translate(${x}px, ${y}px)`, transition: MOVE }}>
			<rect width={156} height={72} fill="var(--bg)" stroke={ran(name) || would(name) ? ACCENT : QUIET} strokeWidth={ran(name) || would(name) ? 3 : 1.5} strokeDasharray={would(name) ? "8 6" : undefined} />
			{ran(name) && <rect width={156} height={72} fill={ACCENT} opacity={0.16} />}
			<text x={14} y={32} fill="var(--fg)" fontSize={25} style={{ fontFamily: "var(--font-display)" }}>{label}</text>
			<text x={14} y={57} fill="var(--fg)" opacity={0.8} fontSize={17} style={{ fontFamily: "var(--font-system)" }}>{small}</text>
		</g>
	);
	return (
		<div>
			<svg viewBox="-3 -3 606 250" className="w-full h-auto" role="img" aria-label={`${title}. ${s.noticed ? `Would change: ${s.operations.filter((o) => would(o.name)).map((o) => o.name).join(", ")}. ` : ""}Worked out: ${s.operations.filter((o) => ran(o.name)).map((o) => o.name).join(", ") || "nothing"}.`} fill="none">
				{[["M156 39C190 39 188 121 222 121", false], ["M156 203C190 203 188 121 222 121", false], ["M378 121C412 121 410 39 444 39", ran("bill")], ["M378 121C412 121 410 203 444 203", ran("audit")]].map(([d, on]) => <path key={String(d)} d={String(d)} stroke={on ? ACCENT : QUIET} strokeWidth={on ? 5 : 2} />)}
				{box("left", 0, swapped ? 167 : 3, String(op("left").value), "a number")}
				{box("right", 0, swapped ? 3 : 167, String(op("right").value), "a number")}
				{box("total", 222, 85, "Total", String(op("total").value))}
				{box("bill", 444, 3, "Bill", `${op("bill").value}`)}
				{box("audit", 444, 167, "Audit", would("audit") ? "would change" : op("audit").value === first ? "note A" : "note B")}
			</svg>
			<div aria-live="polite" className="sm:min-h-36"><p className="voice-editorial text-4xl leading-none mt-6">{title}</p><p className="voice-system text-lg leading-relaxed opacity-85 mt-4">{TEXT[i].says}</p></div>
			<button onClick={() => { setI((i + 1) % steps.length); swap(); }} className="voice-system text-lg font-medium min-h-14 px-8 mt-6 w-full sm:w-auto" style={{ background: ACCENT, color: "var(--color-ink)" }}>{TEXT[i].next}</button>
			<details className="border-t pt-4 mt-8" style={{ borderColor: QUIET }}>
				<summary className="voice-system text-base cursor-pointer min-h-11 flex items-center underline underline-offset-4">See the real command</summary>
				<CodeBlock kind="shell" code={s.command} className="mt-3" />
			</details>
		</div>
	);
}
