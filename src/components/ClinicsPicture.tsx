"use client";

import { CodeBlock } from "@chrishayuk/hause/components/CodeBlock";
import { useState } from "react";
import { swap } from "@chrishayuk/hause/sound";

const ACCENT = "var(--color-accent)";
const QUIET = "var(--color-mist)";
const AT = [[185, 38], [415, 38], [520, 190], [415, 342], [185, 342], [80, 190]];
const TEXT = [
	{ title: "No clinic yet.", says: "Every town waits. It is not zero, and it is not an error. The answer just isn't there.", next: "Open a clinic in Ashby" },
	{ title: "One clinic opens.", says: "Every town wakes up. The road is a loop, so the distances pass from town to town until they stop changing.", next: "Open another in Denham" },
	{ title: "Now there are two.", says: "Corley and Elton are closer to the new one, so they switch. Brook and Farley stay as they were.", next: "Close the one in Ashby" },
	{ title: "The first one closes.", says: "The towns that relied on it find the way to Denham. None of them keeps the old answer.", next: "Start again" },
];
export type Clinics = { title: string; towns: { name: string; km: number | null }[] }[];

/** Six towns on a loop, from the recorded clinics example. Orange roads are the way to the nearest clinic. */
export function ClinicsPicture({ steps, roads }: { steps: Clinics; roads: number[] }) {
	const [i, setI] = useState(0);
	const { towns } = steps[i], n = towns.length;
	const used = (a: number) => {
		const p = towns[a].km, q = towns[(a + 1) % n].km;
		return p !== null && q !== null && Math.abs(p - q) === roads[a];
	};
	return (
		<div>
			<svg viewBox="0 0 600 380" className="w-full h-auto" role="img" aria-label={towns.map((t) => `${t.name}: ${t.km === null ? "waiting" : t.km === 0 ? "has a clinic" : t.km + " km"}`).join(". ") + "."} fill="none">
				{AT.map(([x, y], a) => {
					const [u, v] = AT[(a + 1) % n], on = used(a), mx = (x + u) / 2, my = (y + v) / 2;
					return (
						<g key={a}>
							<path d={`M${x} ${y}L${u} ${v}`} stroke={on ? ACCENT : QUIET} strokeWidth={on ? 5 : 2} />
							<rect x={mx - 17} y={my - 14} width={34} height={28} fill="var(--bg)" />
							<text x={mx} y={my + 7} textAnchor="middle" fill="var(--fg)" fontSize={20} style={{ fontFamily: "var(--font-system)" }}>{roads[a]}</text>
						</g>
					);
				})}
				{towns.map((t, a) => {
					const [x, y] = AT[a], open = t.km === 0;
					return (
						<g key={t.name}>
							<rect x={x - 74} y={y - 35} width={148} height={70} fill="var(--bg)" stroke={open ? ACCENT : QUIET} strokeWidth={open ? 3 : 1.5} strokeDasharray={t.km === null ? "8 6" : undefined} />
							{open && <rect x={x - 74} y={y - 35} width={148} height={70} fill={ACCENT} opacity={0.16} />}
							<text x={x} y={y - 5} textAnchor="middle" fill="var(--fg)" fontSize={25} style={{ fontFamily: "var(--font-display)" }}>{t.name}</text>
							<text x={x} y={y + 22} textAnchor="middle" fill="var(--fg)" opacity={0.85} fontSize={19} style={{ fontFamily: "var(--font-system)" }}>{t.km === null ? "waiting" : open ? "clinic" : t.km + " km"}</text>
						</g>
					);
				})}
			</svg>
			<div aria-live="polite" className="sm:min-h-36"><p className="voice-editorial text-4xl leading-none mt-6">{TEXT[i].title}</p><p className="voice-system text-lg leading-relaxed opacity-85 mt-4">{TEXT[i].says}</p></div>
			<button onClick={() => { setI((i + 1) % steps.length); swap(); }} className="voice-system text-lg font-medium min-h-14 px-8 mt-6 w-full sm:w-auto" style={{ background: ACCENT, color: "var(--color-ink)" }}>{TEXT[i].next}</button>
			<details className="border-t pt-4 mt-8" style={{ borderColor: QUIET }}>
				<summary className="voice-system text-base cursor-pointer min-h-11 flex items-center underline underline-offset-4">See the real command</summary>
				<CodeBlock kind="shell" code="cargo run --locked -p knotrail --example clinics --features compute" className="mt-3" />
			</details>
		</div>
	);
}
