"use client";

import { useEffect, useId, useState } from "react";
import { swap as sound } from "@chrishayuk/hause/sound";
import { timed } from "@/components/Behind";
import { Stage } from "@/components/Stage";
import { LIVE, steps, type Row, type Steps } from "@/lib/steps";

const A = "var(--color-accent)", QUIET = "var(--color-mist)", FG = "var(--fg)";
const DISPLAY = { fontFamily: "var(--font-display)" }, SYSTEM = { fontFamily: "var(--font-system)" };
const MOVE = "var(--motion-considered) var(--ease-hause)";
const count = (n: number) => n.toLocaleString("en-GB");
const time = (ms: number) => (ms < 1 ? "under 1 ms" : ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} s`);
type Did = { row: Row; ms: number; what: "start" | "swap" | "number" | "follow" | "why"; n: number };

/** A total with a hundred thousand steps behind it. Knotrail itself runs them, compiled for the browser. */
export function StepsPicture({ million }: { million: { all: number; early: number } }) {
	const [play, setPlay] = useState<Steps | null>(null);
	const [failed, setFailed] = useState(false);
	const [did, setDid] = useState<Did | null>(null);
	const dots = useId();
	useEffect(() => {
		let gone = false;
		// Building the row takes a second, so let the page show first.
		steps().then((s) => setTimeout(() => { if (gone) return; const [row, ms] = timed(() => s.start(LIVE)); setPlay(s); setDid({ row, ms, what: "start", n: 0 }); }, 60)).catch(() => !gone && setFailed(true));
		return () => { gone = true; };
	}, []);
	if (failed) return <p className="voice-system text-lg">This browser couldn&apos;t load the demo. Reload the page, or try another browser.</p>;
	const row = did?.row, early = row?.early ?? false;
	const act = (what: Did["what"], run: (s: Steps) => Row) => { if (!play || !did) return; const [next, ms] = timed(() => run(play)); setDid({ row: next, ms, what, n: did.n + 1 }); sound(); };
	const swap = () => act("swap", (s) => s.swap());
	const number = () => act("number", (s) => s.setRight(row?.right === 2 ? 3 : 2));
	const follow = (to: boolean) => { if (to !== early) act("follow", (s) => s.follow(to)); };
	const why = () => act("why", (s) => s.why());
	const again = () => act("start", (s) => s.start(LIVE));
	// How far the last change went, as a share of the row, and whether it ran what it reached.
	const behind = row ? Math.max(0, row.looked - (did.what === "number" ? 2 : 1)) : 0, share = row && did.what !== "why" && did.what !== "start" ? Math.min(1, behind / row.steps) : 0;
	const ran = Boolean(row && row.ran > 2), touched = did?.what === "swap" || did?.what === "number";
	const says = !row || !did ? `Building ${count(LIVE)} steps.` : did.what === "start" ? `${count(row.steps)} steps rest on this total. Each one reads the step before it. Swap the two numbers. How many need another look?`
		: did.what === "swap" ? (row.looked > 1 ? `The total is still ${row.total}. Knotrail followed the change to the end anyway, and found ${count(row.kept)} results still good. Now let it stop early.` : `The total is still ${row.total}, so nothing after it can be different. Knotrail looked at the total and stopped.`)
		: did.what === "number" ? `Now the total is ${row.total}. Every step reads a new number, so every step ran. Nothing can be left alone, early or not.`
		: did.what === "follow" ? (early ? "From now on a change is followed only as far as numbers change." : `Every step knows again how its number was made. That took a look at ${count(row.looked)} of them, and none had to run.`)
		: row.knows ? "The last step knows how its number was made, as it always does when changes are followed to the end." : `Worked out for the last step alone, and not kept. That is the price of stopping early: a step that was left alone has to find out when somebody asks.`;
	const title = !row || !did ? "One moment." : did.what === "why" ? (row.knows ? "It knows." : "It can find out.") : did.what === "follow" ? (early ? "Stop where nothing changes." : "Follow every change to the end.") : did.what === "start" ? `${row.left} + ${row.right} = ${row.total}` : did.what === "number" ? `${row.total}. All of them ran.` : row.looked > 1 ? "A lot of looking." : `Still ${row.total}. So it stops.`;
	const box = (value: number, y: number, hot: boolean) => (
		<g style={{ transform: `translate(0px, ${y}px)`, transition: "transform " + MOVE }}>
			<rect width={84} height={72} fill="var(--bg)" stroke={hot ? A : QUIET} strokeWidth={hot ? 3 : 1.5} />
			<text x={42} y={48} textAnchor="middle" fill={FG} fontSize={34} style={DISPLAY}>{value}</text>
		</g>
	);
	const button = "voice-system text-lg min-h-14 px-6";
	return (
		<Stage keys={[{ key: " ", label: "swap", run: swap }, { key: "c", label: "change a number", run: number }, { key: "e", label: "early or to the end", run: () => follow(!early) }, { key: "w", label: "ask why", run: why }, { key: "r", label: "start again", run: again }]}>
			<svg viewBox="-3 -3 606 206" className="w-full h-auto" role="img" fill="none" aria-label={row ? `${row.leftFirst ? row.left : row.right} plus ${row.leftFirst ? row.right : row.left} is ${row.total}, with ${count(row.steps)} steps after it. The last change looked at ${count(row.looked)} and ran ${count(row.ran)}.` : "Loading."}>
				<defs>
					<pattern id={dots + "quiet"} width={7.5} height={8} patternUnits="userSpaceOnUse"><circle cx={3.75} cy={4} r={2.2} fill={FG} opacity={0.28} /></pattern>
					<pattern id={dots + "ran"} width={7.5} height={8} patternUnits="userSpaceOnUse"><circle cx={3.75} cy={4} r={2.4} fill={A} /></pattern>
					<pattern id={dots + "kept"} width={7.5} height={8} patternUnits="userSpaceOnUse"><circle cx={3.75} cy={4} r={1.9} stroke={A} strokeWidth={1.1} fill="var(--bg)" /></pattern>
				</defs>
				<path d="M84 39C112 39 104 102 132 102M84 165C112 165 104 102 132 102" stroke={QUIET} strokeWidth={2} />
				<path d="M252 102H294" stroke={share ? A : QUIET} strokeWidth={share ? 5 : 2} />
				{box(row?.left ?? 1, row && !row.leftFirst ? 129 : 3, false)}
				{box(row?.right ?? 2, row && !row.leftFirst ? 3 : 129, did?.what === "number")}
				<rect x={132} y={66} width={120} height={72} fill="var(--bg)" stroke={touched ? A : QUIET} strokeWidth={touched ? 3 : 1.5} />
				{touched && <rect x={132} y={66} width={120} height={72} fill={A} opacity={0.16} />}
				<text x={146} y={98} fill={FG} fontSize={25} style={DISPLAY}>Total</text>
				<text x={146} y={123} fill={FG} opacity={0.8} fontSize={17} style={SYSTEM}>{row?.total ?? 3}</text>
				<rect x={300} y={0} width={300} height={200} fill={`url(#${dots}quiet)`} />
				{share > 0 && did && <rect key={did.n} className="sweep" x={300} y={0} width={300 * share} height={200} fill={`url(#${dots}${ran ? "ran" : "kept"})`} style={{ animation: `sweep ${Math.round(Math.max(250, Math.min(2500, did.ms)))}ms linear both` }} />}
			</svg>
			<p className="voice-system text-base opacity-75 mt-3 sm:text-right">Each dot is 100 steps. Filled: worked out again. Rings: looked at, and still good.</p>
			<div aria-live="polite" className="sm:min-h-44 mt-6">
				<p className="voice-evidence text-sm" style={{ color: row && did?.what !== "start" ? A : undefined }}>{!row || !did ? "LOADING" : did.what === "start" ? `${count(row.steps)} STEPS WAITING` : did.what === "why" ? `${time(did.ms).toUpperCase()} TO FIND OUT` : `${count(row.looked)} LOOKED AT · ${count(row.ran)} WORKED OUT AGAIN · ${time(did.ms).toUpperCase()}`}</p>
				<p className="voice-editorial text-4xl leading-none mt-3">{title}</p>
				<p className="voice-system text-lg leading-relaxed opacity-85 mt-4">{says}</p>
			</div>
			<div className="flex flex-wrap gap-3 mt-6">
				<button onClick={swap} disabled={!row} className={button + " font-medium"} style={{ background: A, color: "var(--color-ink)" }}>Swap the two numbers</button>
				<button onClick={number} disabled={!row} className={button + " border"} style={{ borderColor: QUIET }}>Change {row?.right ?? 2} to {row?.right === 2 || !row ? 3 : 2}</button>
				<button onClick={why} disabled={!row} className={button + " border"} style={{ borderColor: QUIET }}>Ask the last step why</button>
			</div>
			<div className="flex flex-wrap items-center gap-2 mt-5" role="group" aria-label="How far a change is followed">
				{[[false, "Follow every change to the end"], [true, "Stop where nothing changes"]].map(([to, label]) => <button key={String(to)} onClick={() => follow(Boolean(to))} disabled={!row} aria-pressed={early === to} className="voice-system text-base min-h-12 px-4 border-2" style={{ borderColor: early === to ? A : QUIET, background: early === to ? A : "transparent", color: early === to ? "var(--color-ink)" : undefined }}>{label}</button>)}
			</div>
			<p className="voice-system text-base opacity-75 mt-6">With a million steps, recorded from the released Knotrail: {count(million.all)} looked at when followed to the end, and {count(million.early)} when stopped early.</p>
			<a href="https://github.com/chrishayuk/knotrail-site/blob/main/playground/steps/src/lib.rs" className="voice-system text-lg inline-block border-b pb-1 mt-6" style={{ borderColor: A }}>Read the Rust behind it →</a>
		</Stage>
	);
}
