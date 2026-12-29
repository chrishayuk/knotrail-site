"use client";

import { useEffect, useRef, useState } from "react";
import { swap as sound } from "@chrishayuk/hause/sound";
import { Stage } from "@/components/Stage";
import { FRUIT, row, scales, WRONG, type Learned, type Recalled, type Scales, type State, type Work } from "@/lib/remains";

const A = "var(--color-accent)", QUIET = "var(--color-mist)", FG = "var(--fg)";
const SYSTEM = { fontFamily: "var(--font-system)" };
const ALL = 12, PEAR = WRONG.fruit, NUMBER = WRONG.delivery + 1;
// Every kind has a band of its own, BAND high, that goes REACH grams up and down.
const W = 600, BAND = 78, REACH = 11, H = 3 * BAND, LEFT = 84, CELL = (W - LEFT) / ALL;
const grams = (n: number) => n.toFixed(1) + " g";
const PHASES = ["start", "learned", "forgotten", "asked", "recalled", "corrected", "compared"] as const;
type Phase = (typeof PHASES)[number];
/** least is the same correction in scales that had let nothing go. */
type Shown = { state: State; work?: Work; recalled?: Recalled; least?: Work; differ?: number[] };

/** Scales that learn, let their results go, look back, are corrected, and keep both histories. */
export function RemainsPicture() {
	const [phase, setPhase] = useState<Phase>("start");
	const [now, setNow] = useState<Shown | null>(null);
	const [ready, setReady] = useState(false);
	const [busy, setBusy] = useState(false);
	const [failed, setFailed] = useState(false);
	/** The scales on the page, and others that are told the same and let nothing go. */
	const both = useRef<[Scales, Scales] | null>(null), gone = useRef(false);
	const fresh = async () => { both.current = await Promise.all([scales(), scales()]); };
	useEffect(() => {
		gone.current = false;
		fresh().then(() => !gone.current && setReady(true)).catch(() => !gone.current && setFailed(true));
		return () => { gone.current = true; };
	}, []);
	if (failed) return <p className="voice-system text-lg">This browser couldn&apos;t load the demo. Reload the page, or try another browser.</p>;
	const does: Record<Phase, { label: string; run: (mine: Scales, other: Scales) => Shown | null }> = {
		start: { label: `Learn from ${ALL} deliveries`, run: (mine, other) => { other.learn(ALL); const did = mine.learn(ALL); return { state: did, work: did.work }; } },
		learned: { label: "Let the old results go", run: (mine) => ({ state: mine.forget() }) },
		forgotten: { label: "What does a pear weigh?", run: (mine) => ({ state: mine.look() }) },
		asked: { label: `Show me delivery ${NUMBER}`, run: (mine) => { const did = mine.recall(WRONG.delivery); return { state: did, work: did.work, recalled: did.recalled }; } },
		recalled: { label: `It was ${WRONG.count} pears, not ${WRONG.count + 1}`, run: (mine, other) => { const did = mine.correct(WRONG.delivery, PEAR, WRONG.count); return { state: did, work: did.work, least: other.correct(WRONG.delivery, PEAR, WRONG.count).work }; } },
		corrected: { label: "Compare the two", run: (mine) => { const did = mine.compare(); return { state: did, differ: did.differ }; } },
		compared: { label: "Start again", run: () => null },
	};
	const go = async () => {
		if (!both.current || busy) return;
		setBusy(true);
		try {
			const next = does[phase].run(...both.current);
			if (!next) await fresh();
			if (gone.current) return;
			setNow(next); setPhase(PHASES[(PHASES.indexOf(phase) + 1) % PHASES.length]); sound();
		} catch { if (!gone.current) setFailed(true); }
		if (!gone.current) setBusy(false);
	};
	const state = now?.state, here = state?.here.reduce((sum, n) => sum + n, 0) ?? 0, ran = now?.work?.ran.length ?? 0, least = now?.least?.ran.length ?? 0;
	const old = state?.told ?? [], redone = state?.corrected ?? [], same = redone.filter((one, i) => one.graph === old[i]?.graph).length;
	const pear = now?.recalled?.told[PEAR], differ = now?.differ ?? [];
	const words = (): [title: string, says: string] => {
		if (!state) return ["Some scales in a shop.", "Every delivery has a crate of apples, one of pears and one of plums. The scales are told how many there are, and what each crate weighs. From that they learn what one of each weighs."];
		if (phase === "learned") return ["It has learned.", `${ran} steps ran, and every delivery made a new version of the graph. What an apple, a pear and a plum weigh is in the graph, each on a connection of its own. So far all results are in memory too.`];
		if (phase === "forgotten") return ["The results are gone.", `Only the ${here} of the last delivery are left. What the scales were told is still there, and so is every version of the graph.`];
		if (phase === "asked") return [`A pear weighs ${grams(state.knows[PEAR])}.`, "No step ran for that. It is no magic: the graph was kept, and the weight is in the graph. The results that went were not needed for it."];
		if (phase === "recalled") return [`Delivery ${NUMBER}: ${pear?.[0]} pears, ${pear?.[1]} g.`, `That was kept as it was told. What the scales made of it was gone, so ${ran} steps ran again. By what they knew then, ${pear?.[0]} pears should have weighed ${Math.round(now?.recalled?.guessed[PEAR] ?? 0)} g. Somebody seems to have counted one too many.`];
		if (phase === "corrected") return ["Learned again, from there.", `${now?.work?.graphs} versions of the graph were learned again, and ${ran} steps ran. Only ${least} of them had to because of the pears. The other ${ran - least} ran because their results had been let go, and came to the same as before. Second scales, which had let nothing go, ran only the ${least}.`];
		const list = differ.map((k) => `a ${FRUIT[k].one} weighs ${grams(old.at(-1)!.grams[k])} in the first and ${grams(redone.at(-1)!.grams[k])} in the second`).join(", ");
		return ["Both histories are there.", `They share their first ${same} graphs, and the ${redone.length - same} after them are new. Between the last two Knotrail finds ${differ.length === 1 ? "one connection that differs" : differ.length + " connections that differ"}: ${list}.${differ.every((k) => k === PEAR) ? " Apples and plums weigh the same in both, to the last digit." : ""}`];
	};
	const [title, says] = words();
	const facts: [string, string][] = [["One pear", state ? grams(state.knows[PEAR]) : "–"], ["Results in memory", state ? String(here) : "–"], ["Steps that just ran", state ? String(ran) : "–"], ["Graphs kept", state ? String(old.length + redone.length - same) : "–"]];
	const x = (i: number) => LEFT + i * CELL, y = (g: number, kind: number) => (kind + 0.5) * BAND - ((g - FRUIT[kind].about) / REACH) * (BAND / 2);
	// The first graph knows nothing yet, so the lines begin with the one after the first delivery.
	const line = (all: Learned[], kind: number) => all.slice(1).map((one, i) => `${i ? "L" : "M"}${x(i) + CELL / 2} ${y(one.grams[kind], kind)}`).join("");
	const marks = new Map<string, "changed" | "again">();
	for (const [d, step] of now?.work?.ran ?? []) marks.set(`${d} ${row(step)}`, "again");
	for (const [d, step] of now?.least?.ran ?? []) marks.set(`${d} ${row(step)}`, "changed");
	const label = state ? `One apple, pear and plum weigh ${state.knows.map(grams).join(", ")}. ${here} results are in memory, and ${ran} steps ran.` : "Nothing was learned yet.";
	return (
		<Stage keys={[{ key: " ", label: "next", run: () => void go() }]}>
			<svg viewBox={`-2 -4 ${W + 4} ${H + 172}`} className="w-full h-auto" role="img" aria-label={label} fill="none">
				{FRUIT.map(({ many, about }, kind) => (
					<g key={many}>
						<path d={`M${LEFT} ${y(about, kind)}H${W}`} stroke={QUIET} strokeWidth={1.5} strokeDasharray="3 7" />
						<text x={0} y={y(about, kind) - 3} fill={FG} opacity={0.8} fontSize={22} style={SYSTEM}>{many}</text>
						<text x={0} y={y(about, kind) + 20} fill={FG} opacity={0.8} fontSize={20} style={SYSTEM}>{about} g</text>
						{redone.length > 0 && kind === PEAR && <path d={line(old, kind)} stroke={A} strokeWidth={3} strokeDasharray="7 6" />}
						<path d={line(redone.length ? redone : old, kind)} stroke={FG} strokeWidth={3} />
					</g>
				))}
				{[...FRUIT.map((f) => f.many), "total"].map((name, r) => (
					<g key={name}>
						<text x={0} y={H + 38 + r * 30} fill={FG} opacity={0.8} fontSize={22} style={SYSTEM}>{name}</text>
						{Array.from({ length: ALL }, (_, d) => {
							const mark = marks.get(`${d} ${r}`), full = (state?.here[d] ?? 0) > 0;
							return (
								<g key={d}>
									<rect x={x(d) + 3} y={H + 20 + r * 30} width={CELL - 6} height={24} fill={A} fillOpacity={mark === "changed" ? 1 : full ? 0.3 : 0} stroke={full ? A : QUIET} strokeWidth={1.5} strokeDasharray={full ? undefined : "3 3"} />
									{mark && phase !== "learned" && <path d={`M${x(d) + CELL / 2 - 7} ${H + 32 + r * 30}h14`} stroke={mark === "changed" ? "var(--color-ink)" : FG} strokeWidth={3} />}
								</g>
							);
						})}
					</g>
				))}
				{Array.from({ length: ALL }, (_, d) => <text key={d} x={x(d) + CELL / 2} y={H + 160} textAnchor="middle" fill={d === WRONG.delivery && now?.recalled ? A : FG} opacity={0.8} fontSize={20} style={SYSTEM}>{d + 1}</text>)}
			</svg>
			<p className="voice-system text-base opacity-75 mt-3">Above: what one weighs, by the graph after each of the {ALL} deliveries, up to {REACH} g more or less than the dotted line.{redone.length ? " The broken line is the pears before the correction." : ""} Below: a filled square has results in memory.{ran && phase !== "learned" ? " A bar means that steps ran there just now." : ""}{least ? " Full orange: because of the pears." : ""}</p>
			<dl className="grid grid-cols-2 sm:grid-cols-4 gap-px mt-6 border" style={{ borderColor: QUIET, background: QUIET }}>
				{facts.map(([name, value]) => <div key={name} className="p-4" style={{ background: "var(--bg)" }}><dt className="voice-system text-base opacity-75">{name}</dt><dd className="voice-editorial text-2xl mt-1">{value}</dd></div>)}
			</dl>
			<div aria-live="polite" className="sm:min-h-52 mt-8">
				<p className="voice-editorial text-4xl leading-none">{title}</p>
				<p className="voice-system text-lg leading-relaxed opacity-85 mt-4">{says}</p>
			</div>
			<button onClick={() => void go()} disabled={!ready || busy} className="voice-system text-lg font-medium min-h-14 px-6 mt-6" style={{ background: A, color: "var(--color-ink)" }}>{ready ? does[phase].label : "Loading"}</button>
		</Stage>
	);
}
