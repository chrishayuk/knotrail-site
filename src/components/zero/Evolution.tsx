"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import history from "@/data/zero/history.json";
import { ask, at as spot, type Board as Position, board as look, type Explained, load, type Proof, prove, type Term } from "@/lib/zero/engine";
import { Board, landed } from "./Board";
import { More } from "./More";
import { count, Failed, Panel, signed } from "./Parts";
import { Pattern } from "./Pattern";

const LAST = history.generations.length - 1, W = 1000, H = 150;
const of = (g: number) => `/zero/generations/${g}.txt`;
/** The generations where a guarantee appeared or went. */
export function turns(row: string): { g: number; won: boolean }[] {
	return [...row].flatMap((r, g) => (g && r !== row[g - 1] ? [{ g, won: r === "W" }] : []));
}
const words = (row: string) => turns(row).map(({ g, won }, i) => `${won ? (i ? "recovered" : "learned") : "forgotten"} at ${g}`).join(", ");

/** One measurement over the whole history, on a scale of its own. */
function Line({ title, colour, top, ticks, unit = "", points, g, label }: { title: string; colour: string; top: number; ticks: number[]; unit?: string; points: number[][]; g: number; label: string }) {
	const px = (n: number) => (n / LAST) * W, py = (v: number) => H - (v / top) * H, [end, last] = points[points.length - 1];
	return (
		<figure>
			<figcaption>{title}</figcaption>
			<svg className="z-chart" viewBox={`-50 -12 ${W + 110} ${H + 40}`} role="img" aria-label={label}>
				{ticks.map((v) => <g key={v}><line x1="0" x2={W} y1={py(v)} y2={py(v)} stroke="var(--z-edge)" /><text x="-8" y={py(v) + 4} textAnchor="end">{v}{unit}</text></g>)}
				{[0, 25, 50, 75, 100].map((n) => <text key={n} x={px(n)} y={H + 22} textAnchor="middle">{n}</text>)}
				<polyline fill="none" stroke={colour} strokeWidth="2.5" points={points.map(([n, v]) => `${px(n)},${py(v)}`).join(" ")} />
				<text x={px(end) + 6} y={py(last) + 4}>{last}{unit}</text>
				<line x1={px(g)} x2={px(g)} y1="0" y2={H} stroke="var(--z-text)" strokeDasharray="4 4" />
			</svg>
		</figure>
	);
}

export function Evolution() {
	const [story, setStory] = useState(0), [g, setG] = useState(0), [moves, setMoves] = useState(""), [playing, setPlaying] = useState(false);
	const [position, setPosition] = useState<Position | null>(null), [mind, setMind] = useState<{ g: number; said: Explained | null; proof: Proof | null } | null>(null), [terms, setTerms] = useState<Term[]>([]), [error, setError] = useState("");
	const { line, row } = history.stories[story], full = line + moves, marks = useMemo(() => turns(row), [row]);
	useEffect(() => {
		let on = true;
		(async () => {
			const b = await look(full);
			if (!on) return;
			setPosition(b);
			await load("load", of(g));
			// The slider may have moved on while this was fetched.
			if (!on) return;
			const all = await ask<{ policy: Term[] }>("terms " + of(g));
			if (on) setTerms(all.policy);
			if (b.over) { if (on) setMind({ g, said: null, proof: null }); return; }
			const said = await ask<Explained>(`explain ${of(g)} - ${spot(full)}`);
			if (on) setMind({ g, said, proof: null });
			const proof = await prove(of(g), full);
			if (on) setMind({ g, said, proof });
		})().catch((e) => on && setError(e.message));
		return () => { on = false; };
	}, [full, g]);
	const settled = mind?.g === g, ready = useRef(false);
	ready.current = Boolean(settled && mind?.proof);
	useEffect(() => {
		if (!playing) return;
		// A generation is shown once it was computed, so nothing on the screen is ahead of the engine.
		const tick = setInterval(() => ready.current && setG((n) => { if (n >= LAST) { setPlaying(false); return n; } return n + 1; }), 160);
		return () => clearInterval(tick);
	}, [playing]);
	const proof = settled ? mind.proof : null, said = settled ? mind.said : null, zero = line.length % 2, tints: [string, string] = zero === 0 ? ["var(--z-amber)", "var(--z-rival)"] : ["var(--z-rival)", "var(--z-amber)"];
	const fresh = terms.filter((t) => t.born === g), [policy, value] = history.generations[g];
	const ours = (line.length + moves.length) % 2 === zero, most = Math.max(...history.guaranteed);
	return (
		<div>
			<div className="z-timeline">
				<div className="z-row">
					<button type="button" className="z-button z-primary" onClick={() => { if (!playing && g >= LAST) setG(0); setMoves(""); setPlaying(!playing); }}>{playing ? "Pause" : "Watch it learn"}</button>
					<p className="z-generation">Generation <b>{g}</b></p>
					<p className="z-dim">{count(policy)} patterns for moves, {count(value)} for positions</p>
				</div>
				<input type="range" min={0} max={LAST} value={g} onChange={(e) => { setPlaying(false); setG(Number(e.target.value)); }} aria-label="Generation" />
				<svg className="z-strip" viewBox={`0 0 ${LAST + 1} 1`} preserveAspectRatio="none" role="img" aria-label={"This win was " + words(row)}>{[...row].map((r, i) => <rect key={i} x={i} width="1.02" height="1" fill={r === "W" ? "var(--z-green)" : "var(--z-red)"} opacity={i === g ? 1 : 0.55} />)}</svg>
				<div className="z-row">{marks.map(({ g: at, won }, i) => <button key={at} type="button" className="z-mark" data-won={won || undefined} aria-pressed={g === at} onClick={() => { setPlaying(false); setMoves(""); setG(at); }}>{won ? (i ? "Recovered" : "Learned") : "Forgotten"} at {at}</button>)}</div>
			</div>
			<div className="z-play">
				<div className="z-stage">
					<Board cells={position?.cells ?? Array(42).fill(0)} colours={tints} line={position?.line} legal={position?.legal} last={position ? landed(position.cells, Number(full.at(-1))) : undefined} lean={said && ours ? new Map(said.moves.map((m) => [m.move, m.share])) : undefined} best={ours ? said?.best : undefined} onPlay={position && !position.over ? (c) => { setPlaying(false); setMoves(moves + c); } : undefined} />
					<div className="z-row">
						{proof?.status === "F" && ours && proof.line && <button type="button" className="z-button" onClick={() => setMoves(moves + proof.line[0])}>Follow how it goes wrong</button>}
						{!ours && position && !position.over && <p className="z-dim">Defend: pick a column for grey.</p>}
						{moves && <button type="button" className="z-button" onClick={() => setMoves("")}>Back to the position</button>}
					</div>
					<Failed why={error} />
				</div>
				<div className="z-side">
					<section className="z-panel" aria-live={playing ? "off" : "polite"}>
						<h2>Can it force the win?</h2>
						{!moves ? <p className={proof?.status === "W" ? "z-won z-large" : proof?.status === "F" ? "z-lost z-large" : "z-large"}>{!proof ? "Checking…" : proof.status === "W" ? "Yes. Against every legal defence." : proof.status === "F" ? "No. One defence is enough." : "Too large to check here."}</p> : <p className="z-large">{position?.over ? (position.winner === zero + 1 ? "Zero won." : position.winner ? "Zero lost." : "A draw.") : "Playing on from the position."}</p>}
						{proof && !moves && <p className="z-dim">Just checked in your browser, over {count(proof.calls)} {proof.calls === 1 ? "decision" : "decisions"}, with search switched off.</p>}
						<div className="z-choices" role="radiogroup" aria-label="Position">{history.stories.map((s, i) => <button key={s.line} type="button" role="radio" aria-checked={i === story} onClick={() => { setStory(i); setMoves(""); }}><b>Position {i + 1}</b><span>{words(s.row)}</span></button>)}</div>
						<p className="z-note">Four examples, picked because each win is learned, lost and found again.</p>
					</section>
					<Panel title={fresh.length ? `New in generation ${g}` : "Nothing new for moves in this generation"} note={fresh.length ? "Patterns it started using to choose moves. Amber is its own piece, grey the opponent's." : "The size of each vote can still change, and that is enough to win or lose a strategy."}>
						{fresh.length > 0 && <ul className="z-patterns">{fresh.slice(0, 12).map((t, i) => <li key={i}><Pattern term={t} /><small>{signed(t.weight, 2)}</small></li>)}</ul>}
					</Panel>
				</div>
			</div>
			<section className="z-panel">
				<h2>Stronger, and still forgetting</h2>
				<p>At one time or another, these players could guarantee {history.ever} different wins. The last one can guarantee {history.last} of them.</p>
				<Line title="Score against ordinary search with 100 simulations a move. Zero does not search" colour="var(--z-amber)" top={42} ticks={[0, 20, 40]} unit="%" points={history.scores as number[][]} g={g} label={`The score rises from ${history.scores[0][1]} to ${history.scores.at(-1)?.[1]} percent.`} />
				<Line title={`Wins it can guarantee, of ${history.positions} positions`} colour="var(--z-purple)" top={120} ticks={[0, 60, 120]} points={history.guaranteed.map((n, i) => [i, n])} g={g} label={`Guaranteed wins go from ${history.guaranteed[0]} to ${history.last}, with a peak of ${most}.`} />
				<More title="How was this measured?">
					<p>This is one training history, seed 101. It is not the history of the championship player, and other histories went differently. {history.recovered} wins were lost and then found again at least once.</p>
					<p>A guarantee means that the player, without search, wins against every legal defence.</p>
					<p>The scores were recorded in the study: 4,802 games at generations 5, 15, 25, 50, 75 and 100, and 600 games at the others. Small steps are noise.</p>
				</More>
			</section>
		</div>
	);
}
