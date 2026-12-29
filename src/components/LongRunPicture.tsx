"use client";

import { useEffect, useRef, useState } from "react";
import { swap as sound } from "@chrishayuk/hause/sound";
import { timed } from "@/components/Behind";
import { Stage } from "@/components/Stage";
import { meters, type Meters, type Run } from "@/lib/held";

const A = "var(--color-accent)", QUIET = "var(--color-mist)", FG = "var(--fg)";
const SYSTEM = { fontFamily: "var(--font-system)" };
/** As many readings as a phone does in a few seconds, and how many of them one frame does. */
const ALL = 20_000, PART = 500, HELD = 50;
const W = 600, H = 250;
const count = (n: number) => n.toLocaleString("en-GB");
const mb = (bytes: number) => (bytes / 1e6).toFixed(1) + " MB";
const time = (ms: number) => (ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} s`);
type Side = { now: Meters; bytes: number[]; ms: number };

/** The same readings twice: once with every result held in memory, once with those of 50 readings. */
export function LongRunPicture() {
	const [play, setPlay] = useState<[Run, Run] | null>(null);
	const [failed, setFailed] = useState(false);
	const [sides, setSides] = useState<[Side, Side] | null>(null);
	const [busy, setBusy] = useState(false);
	const gone = useRef(false);
	useEffect(() => {
		gone.current = false;
		Promise.all([meters(), meters()]).then((both) => !gone.current && setPlay(both)).catch(() => !gone.current && setFailed(true));
		return () => { gone.current = true; };
	}, []);
	if (failed) return <p className="voice-system text-lg">This browser couldn&apos;t load the demo. Reload the page, or try another browser.</p>;
	const run = async () => {
		if (!play || busy) return;
		setBusy(true); sound();
		try {
			const start = (r: Run, held?: number): Side => { const now = r.start(held); return { now, bytes: [now.bytes], ms: 0 }; };
			const more = (r: Run, side: Side): Side => { const [now, ms] = timed(() => r.read(PART)); return { now, bytes: [...side.bytes, now.bytes], ms: side.ms + ms }; };
			let both: [Side, Side] = [start(play[0]), start(play[1], HELD)];
			for (let n = 0; n < ALL && !gone.current; n += PART) {
				both = [more(play[0], both[0]), more(play[1], both[1])];
				setSides(both);
				// Let the page draw before the next part.
				await new Promise((next) => setTimeout(next, 16));
			}
		} catch { setFailed(true); }
		setBusy(false);
	};
	const [all, few] = sides ?? [], done = all?.now.ticks === ALL && few?.now.ticks === ALL && !busy;
	const same = done && all.now.answer?.total === few.now.answer?.total && all.now.answer?.provenance === few.now.answer?.provenance;
	const most = 35e6, line = (side: Side) => side.bytes.map((b, i) => `${i ? "L" : "M"}${((i * PART) / ALL) * W} ${H - (b / most) * H}`).join("");
	const title = !sides ? "Read the meters 20,000 times." : !done ? `${count(all!.now.ticks)} readings.` : same ? "The same answer, in less memory." : "They differ.";
	const says = !sides ? `Eight water meters, and a running total. One run holds every result in memory. The other one holds those of the latest ${HELD} readings.`
		: !done ? "Both are told the same, and work out the same."
		: same ? `Both say ${count(all.now.answer!.total)} litres, with the same fingerprint. The one with the limit holds ${mb(few.now.bytes)} in place of ${mb(all.now.bytes)}. ${few.ms > all.ms ? "It took longer here: letting go is work too." : "Here it was not slower either."}` : "That should never happen. Please report it.";
	const column = (name: string, side: Side | undefined, hot: boolean) => (
		<section className="border-t-4 pt-4 min-w-0" style={{ borderColor: hot ? A : FG }}>
			<h3 className="voice-system text-lg font-medium">{name}</h3>
			<dl className="mt-3 space-y-2 voice-system text-base">
				{[["In memory", side ? mb(side.now.bytes) : "–"], ["Time here", side ? time(side.ms) : "–"], ["Fingerprint", side?.now.answer?.provenance.slice(0, 8) ?? "–"]].map(([what, value]) => <div key={what} className="flex flex-wrap justify-between gap-x-3"><dt className="opacity-75">{what}</dt><dd>{value}</dd></div>)}
			</dl>
		</section>
	);
	return (
		<Stage keys={[{ key: " ", label: "run both", run: () => void run() }]}>
			<svg viewBox={`-4 -4 ${W + 8} ${H + 40}`} className="w-full h-auto" role="img" fill="none" aria-label={all && few ? `Memory after ${count(all.now.ticks)} readings: ${mb(all.now.bytes)} with every result held, ${mb(few.now.bytes)} with those of ${HELD} readings.` : "Memory of both runs. Nothing has run yet."}>
				{[10e6, 20e6, 30e6].map((b) => <g key={b}><path d={`M0 ${H - (b / most) * H}H${W}`} stroke={QUIET} strokeWidth={1} /><text x={0} y={H - (b / most) * H - 7} fill={FG} opacity={0.75} fontSize={20} style={SYSTEM}>{b / 1e6} MB</text></g>)}
				<path d={`M0 ${H}H${W}`} stroke={FG} strokeWidth={1.5} />
				<text x={0} y={H + 28} fill={FG} opacity={0.75} fontSize={20} style={SYSTEM}>0</text>
				<text x={W} y={H + 28} textAnchor="end" fill={FG} opacity={0.75} fontSize={20} style={SYSTEM}>{count(ALL)} readings</text>
				{all && <path d={line(all)} stroke={FG} strokeWidth={3} />}
				{few && <path d={line(few)} stroke={A} strokeWidth={5} />}
			</svg>
			<div className="grid grid-cols-2 gap-6 mt-6">{column("Every result held", all, false)}{column(`${HELD} readings held`, few, true)}</div>
			<div aria-live="polite" className="sm:min-h-40 mt-8">
				<p className="voice-editorial text-4xl leading-none">{title}</p>
				<p className="voice-system text-lg leading-relaxed opacity-85 mt-4">{says}</p>
			</div>
			<button onClick={() => void run()} disabled={!play || busy} className="voice-system text-lg font-medium min-h-14 px-6 mt-6" style={{ background: A, color: "var(--color-ink)" }}>{!play ? "Loading" : busy ? "Running" : done ? "Run both again" : "Run both"}</button>
		</Stage>
	);
}
