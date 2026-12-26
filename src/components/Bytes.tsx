"use client";

import { useState } from "react";
import { tick } from "@chrishayuk/hause/sound";

export type Field = { name: string; bytes: number; says: string; holds: string };
const ACCENT = "var(--color-accent)", LINE = { borderColor: "var(--color-mist)" };

/** Real bytes from a real file. Press a part to see which bytes it is. */
export function Bytes({ title, from = 0, hex, fields }: { title: string; from?: number; hex: string; fields: Field[] }) {
	const [on, setOn] = useState(0);
	const owner = fields.flatMap((f, i) => Array<number>(f.bytes).fill(i));
	const all = hex.match(/../g) ?? [];
	if (owner.length !== all.length) throw new Error(title + ": the parts do not add up to the bytes.");
	const starts = fields.map((_, i) => from + fields.slice(0, i).reduce((n, f) => n + f.bytes, 0));
	const pick = (i: number) => { setOn(i); tick(); };
	return (
		<figure className="guide-figure">
			<figcaption className="voice-system text-lg font-medium mb-4">{title}</figcaption>
			<div className="grid md:grid-cols-[21rem_minmax(0,1fr)] gap-6 items-start">
				<div className="grid grid-cols-[2.6rem_repeat(8,minmax(0,1fr))] voice-evidence text-sm" aria-hidden="true">
					{all.map((b, i) => [
						i % 8 === 0 && <span key={"at" + i} className="opacity-60 text-xs self-center">{from + i}</span>,
						<span key={i} onClick={() => pick(owner[i])} className="py-1.5 text-center cursor-pointer" style={owner[i] === on ? { background: ACCENT, color: "var(--color-ink)" } : { background: owner[i] % 2 ? "color-mix(in srgb, var(--fg) 16%, var(--bg))" : "color-mix(in srgb, var(--fg) 7%, var(--bg))", color: b === "00" ? "color-mix(in srgb, var(--fg) 60%, var(--bg))" : undefined }}>{b}</span>,
					])}
				</div>
				<div role="group" aria-label={"The parts of: " + title} className="border-t" style={LINE}>
					{fields.map((f, i) => (
						<div key={f.name} className="border-b" style={LINE}>
							<button onClick={() => pick(i)} aria-expanded={on === i} className="w-full min-h-11 py-2 flex items-baseline justify-between gap-4 text-left" style={on === i ? { color: ACCENT } : undefined}>
								<span className="voice-system text-base font-medium">{f.name}</span><span className="voice-evidence text-xs whitespace-nowrap">{f.bytes === 1 ? "byte " + starts[i] : `bytes ${starts[i]} to ${starts[i] + f.bytes - 1}`}</span>
							</button>
							{on === i && <div className="pb-4"><span className="voice-system text-base block opacity-85">{f.says}</span><span className="voice-evidence text-sm block mt-2 break-all">Here: {f.holds}</span></div>}
						</div>
					))}
				</div>
			</div>
		</figure>
	);
}
