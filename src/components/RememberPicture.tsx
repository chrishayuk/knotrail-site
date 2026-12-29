"use client";

import { useEffect, useRef, useState } from "react";
import { swap as sound } from "@chrishayuk/hause/sound";
import { timed } from "@/components/Behind";
import { Stage } from "@/components/Stage";
import { meters, type Meters, type Run } from "@/lib/held";

const A = "var(--color-accent)", QUIET = "var(--color-mist)", FG = "var(--fg)";
const SYSTEM = { fontFamily: "var(--font-system)" };
const ALL = 10_000, PART = 500, MORE = 5;
/** How many readings hold their results, and how far back the mistake was. */
const HOLD = [ALL, 1000, 100, 10] as const, BACK = [1, 50, 500, 5000] as const;
const count = (n: number) => n.toLocaleString("en-GB");
const mb = (bytes: number) => (bytes / 1e6).toFixed(1) + " MB";
const time = (ms: number) => (ms < 1 ? "under 1 ms" : ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} s`);
const held = (n: number) => (n === ALL ? "All" : count(n));
type Try = { did: Meters; ms: number };
const key = (hold: number, back: number) => hold + "/" + back;

/** One mistake in the past, corrected with more or fewer results in memory. */
export function RememberPicture() {
	const [play, setPlay] = useState<Run | null>(null);
	const [failed, setFailed] = useState(false);
	const [hold, setHold] = useState<number>(HOLD[2]);
	const [back, setBack] = useState<number>(BACK[1]);
	/** The run as it stands, for the choice that was made last. */
	const [now, setNow] = useState<Meters | null>(null);
	const [tries, setTries] = useState<Record<string, Try>>({});
	const [shown, setShown] = useState<string | null>(null);
	const [busy, setBusy] = useState(true);
	const gone = useRef(false);
	const fill = async (run: Run, n: number) => {
		setBusy(true); setNow(null); setShown(null);
		try {
			let state = run.start(n === ALL ? undefined : n);
			while (state.ticks < ALL && !gone.current) {
				state = run.read(PART);
				await new Promise((next) => setTimeout(next, 0));
			}
			if (!gone.current) setNow(state);
		} catch { setFailed(true); }
		setBusy(false);
	};
	useEffect(() => {
		gone.current = false;
		meters().then((run) => { if (gone.current) return; setPlay(run); return fill(run, HOLD[2]); }).catch(() => !gone.current && setFailed(true));
		return () => { gone.current = true; };
	}, []);
	if (failed) return <p className="voice-system text-lg">This browser couldn&apos;t load the demo. Reload the page, or try another browser.</p>;
	const choose = (n: number) => { if (!play || busy || n === hold) return; setHold(n); sound(); void fill(play, n); };
	const far = (n: number) => { if (busy) return; setBack(n); setShown(null); sound(); };
	const correct = async () => {
		if (!play || busy || !now) return;
		setBusy(true);
		// The button says that it works before the engine keeps the page waiting.
		await new Promise((next) => setTimeout(next, 30));
		try {
			const [did, ms] = timed(() => play.correct(back, MORE));
			// Take it back, so that the next try begins at the same place.
			setNow(play.back());
			setTries((all) => ({ ...all, [key(hold, back)]: { did, ms } })); setShown(key(hold, back)); sound();
		} catch { setFailed(true); }
		setBusy(false);
	};
	const last = shown ? tries[shown] : undefined, ran = last ? last.did.asked + last.did.restored : 0;
	const others = HOLD.map((n) => tries[key(n, back)]).filter((t): t is Try => Boolean(t)), same = others.every((t) => t.did.answer?.provenance === others[0].did.answer?.provenance && t.did.answer?.total === others[0].did.answer?.total);
	const reaches = last ? last.did.restored > 0 : false;
	const title = busy && !now ? "Reading the meters." : busy ? "Correcting." : !last ? "Correct a mistake." : !same ? "They differ." : reaches ? "It had to start from the beginning." : "Everything it needed was there.";
	const says = busy && !now ? `${count(ALL)} readings, with the results of ${hold === ALL ? "all of them" : "the latest " + count(hold)} held in memory.`
		: busy ? "One moment."
		: !last ? `${count(back)} ${back === 1 ? "reading" : "readings"} back, the first meter was read wrongly. It had used ${MORE} litres more. What does it take to put that right?`
		: !same ? "That should never happen. Please report it."
		: reaches ? `The correction itself is ${count(last.did.asked)} operations. But the running total before it was let go, and it goes on from the total before that, all the way back. So ${count(last.did.restored)} more operations only brought back what was gone.`
		: `Only what follows the mistake ran again: ${count(last.did.asked)} operations.`;
	const W = 600, from = W * (1 - Math.min(ALL, hold) / ALL), at = W * (1 - back / ALL);
	const choice = (label: string, values: readonly number[], is: number, pick: (n: number) => void, name: (n: number) => string) => (
		<fieldset className="min-w-0">
			<legend className="voice-system text-lg font-medium">{label}</legend>
			<div className="grid grid-cols-4 gap-2 mt-3">{values.map((n) => <button key={n} onClick={() => pick(n)} disabled={busy} aria-pressed={is === n} className="voice-system text-base min-h-12 px-1 border-2" style={{ borderColor: is === n ? A : QUIET, background: is === n ? A : "transparent", color: is === n ? "var(--color-ink)" : undefined }}>{name(n)}</button>)}</div>
		</fieldset>
	);
	return (
		<Stage keys={[{ key: " ", label: "correct it", run: () => void correct() }, { key: "h", label: "hold fewer", run: () => choose(HOLD[(HOLD.indexOf(hold as never) + 1) % HOLD.length]) }, { key: "b", label: "further back", run: () => far(BACK[(BACK.indexOf(back as never) + 1) % BACK.length]) }]}>
			<div className="grid gap-6 md:grid-cols-2">
				{choice("Readings with results in memory", HOLD, hold, choose, held)}
				{choice("How many readings back the mistake was", BACK, back, far, count)}
			</div>
			<svg viewBox={`-4 0 ${W + 8} 118`} className="w-full h-auto mt-8" role="img" fill="none" aria-label={`${count(ALL)} readings. Results are in memory for ${hold === ALL ? "all of them" : "the latest " + count(hold)}. The mistake is ${count(back)} back.`}>
				<rect x={0} y={34} width={W} height={46} stroke={QUIET} strokeWidth={1.5} />
				<rect x={Math.min(from, W - 3)} y={34} width={Math.max(3, W - from)} height={46} fill={FG} opacity={0.35} />
				{last && <rect x={reaches ? 0 : Math.min(at, W - 3)} y={48} width={reaches ? W : Math.max(3, W - at)} height={18} fill={A} />}
				<path d={`M${at} 26V88`} stroke={A} strokeWidth={4} />
				<text x={at > W - 60 ? W : at} y={18} textAnchor={at > W - 60 ? "end" : "middle"} fill={FG} fontSize={20} style={SYSTEM}>the mistake</text>
				<text x={0} y={110} fill={FG} opacity={0.75} fontSize={20} style={SYSTEM}>first reading</text>
				<text x={W} y={110} textAnchor="end" fill={FG} opacity={0.75} fontSize={20} style={SYSTEM}>latest</text>
			</svg>
			<p className="voice-system text-base opacity-75 mt-3">Grey: results are in memory. Orange: worked out for the correction.</p>
			<dl className="grid grid-cols-2 sm:grid-cols-4 gap-px mt-6 border" style={{ borderColor: QUIET, background: QUIET }}>
				{[["In memory", now ? mb(now.bytes) : "–"], ["Operations", last ? count(ran) : "–"], ["Time here", last ? time(last.ms) : "–"], ["Fingerprint", last?.did.answer?.provenance.slice(0, 8) ?? "–"]].map(([name, value]) => <div key={name} className="p-4" style={{ background: "var(--bg)" }}><dt className="voice-system text-base opacity-75">{name}</dt><dd className="voice-editorial text-2xl mt-1">{value}</dd></div>)}
			</dl>
			<div aria-live="polite" className="sm:min-h-44 mt-8">
				<p className="voice-editorial text-4xl leading-none">{title}</p>
				<p className="voice-system text-lg leading-relaxed opacity-85 mt-4">{says}{!busy && last && same && others.length > 1 ? " The new total and its fingerprint are the same as with the other limits." : ""}</p>
			</div>
			<button onClick={() => void correct()} disabled={!now || busy} className="voice-system text-lg font-medium min-h-14 px-6 mt-6" style={{ background: A, color: "var(--color-ink)" }}>{!play ? "Loading" : busy ? "Working" : "Correct it"}</button>
			<table className="w-full voice-system text-base mt-10">
				<caption className="text-left text-lg font-medium pb-3">Operations for the correction, as you try them</caption>
				<thead><tr className="opacity-75"><th scope="col" className="font-normal text-left py-2">Held</th>{BACK.map((b) => <th key={b} scope="col" className="font-normal text-right py-2 pl-2">{count(b)} back</th>)}</tr></thead>
				<tbody>{HOLD.map((h) => <tr key={h} className="border-t" style={{ borderColor: QUIET }}><th scope="row" className="font-normal text-left py-2">{held(h)}</th>{BACK.map((b) => { const t = tries[key(h, b)]; return <td key={b} className="text-right py-2 pl-2" style={t && t.did.restored ? { color: A } : undefined}>{t ? count(t.did.asked + t.did.restored) : "–"}</td>; })}</tr>)}</tbody>
			</table>
		</Stage>
	);
}
