"use client";

import { useEffect, useState } from "react";
import { changes, curve, limit, opening, snapshot } from "@/lib/zero/overthinking";
import { replay } from "@/lib/zero/replay";
import { Board } from "./Board";
import styles from "./Overthinking.module.css";

const { cells } = replay(opening);
const number = (n: number) => n.toLocaleString("en-GB");
const lines = [3, 4].map((column) => ({ column, points: curve(column) }));
const stages = [1, 100, 282, 1000, 8338, limit];
const colours = ["var(--z-purple)", "var(--z-amber)"];
const all = [0, 1, 2, 3, 4, 5, 6];

function explain(n: number, a: number, b: number) {
	if (n === 1) return "The first simulation sets up the board. No move has a visit yet, so Zero follows its Direct policy.";
	if (a === b) return "The visit counts are tied. Zero breaks the tie with its estimate of the reward, which favours column 3.";
	if (n < 282) return "The centre leads. Only this move keeps a forced win against perfect defence.";
	if (n < 8338) return "Column 3 leads. An opponent who plays perfectly can now force a win.";
	return "The centre has taken back the lead. Zero can force a win again if it follows through correctly.";
}

export function Overthinking() {
	const [n, setN] = useState(100);
	const [playing, setPlaying] = useState(false);
	const { move, visits } = snapshot(n);
	const won = move === 4;
	const [third, fourth] = visits.slice(2, 4);
	const choose = (v: number) => { setPlaying(false); setN(v); };
	const lead = Math.abs(third - fourth);
	const jump = (direction: number) => choose(Math.max(1, Math.min(limit, n + direction)));

	// Slow down at the two ties and their neighbours. Playback speed is illustrative.
	useEffect(() => {
		if (!playing) return;
		const stops = [100, 281, 282, 1000, 8337, 8338, limit];
		const next = stops.find((x) => x > n);
		if (!next) return;
		const timer = window.setTimeout(() => {
			const to = Math.min(next, n + (n < 282 ? 6 : n < 1000 ? 22 : 65));
			setN(to);
			if (to === limit) setPlaying(false);
		}, stops.includes(n) ? 1550 : 38);
		return () => window.clearTimeout(timer);
	}, [n, playing]);

	return (
		<section className={styles.lab} aria-label="Replay the search">
			<div className={styles.board}>
				<div className={styles.key}><span>Opening · 2 → 1 → 4</span><span>Zero plays gold</span></div>
				<Board cells={cells} colours={["var(--z-blue)", "var(--z-amber)"]} best={move - 1}
					legal={all.filter((i) => visits[i] > 0)} lean={new Map(visits.map((v, i) => [i, v / Math.max(1, n - 1)]))}
					label={`Blue played columns 2 and 4. Gold played 1. Zero now prefers column ${move}.`} />
				<div className={styles.counts} aria-label="Visits by column">{visits.map((v, i) =>
					<span key={i} data-active={move === i + 1} aria-label={`Column ${i + 1}, ${v} visits`}>{number(v)}</span>)}</div>
				<p className={styles.caption}>Visits per column. The ring marks Zero’s next move.</p>
			</div>
			<div className={styles.console}>
				<div className={styles.key}><label htmlFor="iterations">Simulations</label><span>Recorded search</span></div>
				<div className={styles.readout}>
					<output htmlFor="iterations" aria-live="off">{number(n)}</output>
					<button className="z-button" type="button" onClick={() => {
						if (n === limit) setN(1);
						setPlaying(!playing);
					}}>{playing ? "Pause" : n === limit ? "Replay" : "Play trace"}</button>
				</div>
				<div className={styles.control}>
					<button type="button" aria-label="One fewer simulation" onClick={() => jump(-1)} disabled={n === 1}>−</button>
					<input type="range" id="iterations" min={1} max={limit} step={1} value={n} onChange={(e) => choose(Number(e.target.value))}
						aria-valuetext={`${number(n)} simulations, column ${move}, ${won ? "winning" : "losing"} with perfect play`} />
					<button type="button" aria-label="One more simulation" onClick={() => jump(1)} disabled={n === limit}>+</button>
				</div>
				<div className={styles.stops} role="group" aria-label="Jump to a simulation">
					{stages.map((stage) => <button type="button" key={stage} aria-pressed={stage === n} onClick={() => choose(stage)}>{number(stage)}</button>)}
				</div>
				<div className={styles.result}>
					<div className={styles.choice} aria-live="polite">Column {move} <span className={won ? "z-won" : "z-lost"}>{won ? "Winning" : "Losing"}</span></div>
					<p>{explain(n, third, fourth)}</p>
				</div>
				<div className={styles.legend}>
					{lines.map(({ column }, i) => <span key={column} style={{color: colours[i]}}>Column {column} <b>{number(visits[column - 1])}</b></span>)}
				</div>
				<svg className={styles.chart} viewBox="0 0 10000 5000" preserveAspectRatio="none" role="img" aria-label={`Cumulative visits. Column 3 has ${third} visits, column 4 has ${fourth}.`}>
					<g transform="translate(0 5000) scale(1 -1)">
						{changes.slice(1).map(([x]) => <line key={x} x1={x} x2={x} y2={5000} stroke="var(--z-grey)" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" />)}
						{lines.map(({column, points},i) => <polyline key={column} points={points} fill="none" stroke={colours[i]} strokeWidth="2.5" vectorEffect="non-scaling-stroke" />)}
						<rect x={n} width={limit - n} height="5000" fill="var(--z-panel)" opacity=".73" />
						<line x1={n} x2={n} y2={5000} stroke="white" vectorEffect="non-scaling-stroke" />
					</g>
				</svg>
				<div className={styles.axis}><span>1</span><span>{lead === 0 ? "Level on visits" : `Lead of ${number(lead)} ${lead === 1 ? "visit" : "visits"}`}</span><span>10,000</span></div>
			</div>
		</section>
	);
}
