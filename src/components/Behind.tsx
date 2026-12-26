"use client";

import { useState, type ReactNode } from "react";
import { swap } from "@chrishayuk/hause/sound";

const A = "var(--color-accent)", QUIET = "var(--color-mist)";
export type Version = { name: string; ran: number | null; kept: number; ms: number; back?: () => void };
export type Dot = { id: number; x: number; y: number; label?: string; shape?: "square" | "round"; ran?: boolean; on?: boolean; hollow?: boolean };
export type Wire = [from: number, to: number];

/** Run something and say how long it took. Browsers round this clock. */
export function timed<T>(run: () => T): [T, number] {
	const start = performance.now(), result = run();
	return [result, performance.now() - start];
}
const time = (ms: number) => (ms < 1 ? "under 1 ms" : `${Math.round(ms)} ms`);
const count = (n: number) => n.toLocaleString("en-GB");

/** Things as shapes and what they read as lines. Orange ones ran in the last change. */
export function Dots({ dots, wires, width, height, r, label }: { dots: Dot[]; wires: Wire[]; width: number; height: number; r: number; label: string }) {
	const at = new Map(dots.map((d) => [d.id, d]));
	return (
		<svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto" role="img" aria-label={label}>
			{wires.map(([from, to], i) => {
				const a = at.get(from)!, b = at.get(to)!, hot = a.ran && b.ran;
				return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={hot ? A : QUIET} strokeWidth={hot ? 1.6 : 0.8} opacity={hot ? 0.9 : 0.55} />;
			})}
			{dots.map((d) => {
				const look = { fill: d.ran ? A : d.on ? QUIET : "var(--bg)", stroke: d.ran ? A : QUIET, strokeWidth: 1.4, strokeDasharray: d.hollow ? "2 2" : undefined };
				return (
					<g key={d.id}>
						{d.shape === "round" ? <circle cx={d.x} cy={d.y} r={r} {...look} /> : <rect x={d.x - r} y={d.y - r} width={2 * r} height={2 * r} {...look} />}
						{d.label && <text x={d.x} y={d.y + r * 0.36} textAnchor="middle" fontSize={d.label.length > 2 ? r * 0.75 : r} className="voice-system" fill={d.ran || d.on ? "var(--color-ink)" : "var(--fg)"}>{d.label}</text>}
					</g>
				);
			})}
		</svg>
	);
}

/** What Knotrail did for the change above: the graph, the counts and the versions so far. */
export function Behind({ things, links, says, versions, waiting, code, children }: { things: number; links: number; says: string; versions: Version[]; waiting?: string; code: string; children: ReactNode }) {
	const [open, setOpen] = useState(false);
	const last = versions[versions.length - 1];
	const facts = last && [
		["Worked out", last.ran === null ? "everything" : count(last.ran)],
		["Found, not redone", last.ran === null ? "nothing yet" : count(last.kept)],
		...(waiting ? [["Still waiting", waiting]] : []),
		["Time", time(last.ms)],
	];
	return (
		<div className="border-t mt-10 pt-6" style={{ borderColor: QUIET }}>
			<button onClick={() => { setOpen(!open); swap(); }} aria-expanded={open} className="voice-system text-lg min-h-14 px-6 border w-full sm:w-auto" style={{ borderColor: QUIET }}>{open ? "Hide the graph" : "Show me the graph"}</button>
			{open && facts && (
				<div className="mt-8">
					<p className="voice-system text-lg leading-relaxed opacity-85">{says}</p>
					<div className="mt-6 max-w-[34rem]">{children}</div>
					<p className="voice-system text-base opacity-75 mt-4">{count(things)} things and {count(links)} links. Orange ones were worked out for the last change.</p>
					<dl className="grid grid-cols-2 gap-px mt-8 border" style={{ borderColor: QUIET, background: QUIET }}>
						{facts.map(([name, value], i) => <div key={name} className={`p-4 ${i === 2 && facts.length === 3 ? "col-span-2" : ""}`} style={{ background: "var(--bg)" }}><dt className="voice-system text-base opacity-75">{name}</dt><dd className="voice-editorial text-2xl sm:text-3xl mt-1">{value}</dd></div>)}
					</dl>
					<p className="voice-system text-base opacity-75 mt-4">What Knotrail had no need to look at isn&apos;t counted.</p>
					<h3 className="voice-editorial text-2xl mt-10">Versions so far</h3>
					<ol className="mt-3">
						{versions.slice(-6).map((v, i, all) => {
							const n = versions.length - all.length + i + 1, now = i === all.length - 1;
							return (
								<li key={n} className="border-t flex flex-wrap items-center gap-x-4 gap-y-1 py-3 voice-system text-base" style={{ borderColor: QUIET }}>
									<span className="opacity-60 w-6">{n}</span><span className="flex-1 min-w-0">{v.name}</span>
									<span className="opacity-75">{v.ran === null ? "all worked out" : v.ran === 0 ? "nothing ran" : `${count(v.ran)} ran`}</span>
									{now ? <span style={{ color: A }}>now</span> : v.back && <button onClick={v.back} className="border-b min-h-8" style={{ borderColor: A }} aria-label={`Go back to version ${n}, ${v.name}`}>Go back</button>}
								</li>
							);
						})}
					</ol>
					<a href={`https://github.com/chrishayuk/knotrail-site/blob/main/playground/${code}`} className="voice-system text-lg inline-block border-b pb-1 mt-8" style={{ borderColor: A }}>Read the Rust behind it →</a>
				</div>
			)}
		</div>
	);
}
