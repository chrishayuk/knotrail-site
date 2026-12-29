"use client";
import { useMemo, useState } from "react";
import records from "@/data/zero/discovery.json";
import { enough, Observations, random, read, type Shape as Cells, unfinished } from "@/lib/zero/miner";
import { Board } from "./Board";
import { count, Failed } from "./Parts";
import { Shape } from "./Shape";
import { useMiner } from "./useMiner";

const GAME = { w: 7, h: 6, k: 4, gravity: true }, SIZES = [32, 128, 512, 2048], RECORD = records.find((r) => r.id === "7x6-k4-gravity") as (typeof records)[number];
/** Things worth trying. They are only names for people: the learner has no such list. */
const TRY: [string, string][] = [["Three across", "7"], ["Square", "303"], ["Four across", "f"], ["Four up", "1010101"], ["Four diagonal", "8040201"], ["Five across", "1f"], ["Corner", "10107"]];
const W = 6, H = 5, TINTS: [string, string] = ["var(--z-amber)", "var(--z-rival)"];

/** Look at unfinished games the way the learner did, and put a candidate to them. */
export function Finder({ small = false }: { small?: boolean }) {
	const [games, setGames] = useState(512), [seed, setSeed] = useState(1), [at, setAt] = useState(0), [shape, setShape] = useState<Cells>(read("7")), miner = useMiner();
	const seen = useMemo(() => { const next = random(seed); return new Observations(7, 6, Array.from({ length: games }, () => unfinished(GAME, next))); }, [games, seed]);
	const verdict = useMemo(() => (shape.length > 1 ? seen.test(shape) : null), [seen, shape]), need = enough(games);
	const low = shape.length ? [Math.min(...shape.map((p) => p[0])), Math.min(...shape.map((p) => p[1]))] : [0, 0], own = shape.map(([x, y]): [number, number] => [x - low[0], y - low[1]]);
	const here = own.length > 1 ? seen.places(own, at).flat() : [];
	const change = (next: Cells) => { setShape(next); const v = next.length > 1 ? seen.test(next) : null; if (v?.boards.length && !v.boards.includes(at)) setAt(v.boards[0]); };
	const toggle = (x: number, y: number) => { const has = shape.some((p) => p[0] === x && p[1] === y); if (has) change(shape.filter((p) => p[0] !== x || p[1] !== y)); else if (shape.length < 6) change([...shape, [x, y]]); };
	const again = (n: number, s: number) => { setGames(n); setSeed(s); setAt(0); miner.clear(); };
	const kept = verdict?.least != null && verdict.least >= need;
	return (
		<div className="z-play">
			<div className="z-stage">
				<Board cells={seen.boards[at]} colours={TINTS} ring={here} label={`Unfinished game ${at + 1}, one move before it ended`} />
				<p className="z-status">{here.length ? "Here it is, complete." : "One move before the end."}</p>
				<div className="z-row">
					<button type="button" className="z-button" disabled={at === 0} onClick={() => setAt(at - 1)}>Back</button>
					<input type="range" min={0} max={games - 1} value={at} onChange={(e) => setAt(Number(e.target.value))} aria-label="Unfinished game" />
					<button type="button" className="z-button" disabled={at === games - 1} onClick={() => setAt(at + 1)}>Next</button>
					<span className="z-dim">{at + 1} of {count(games)}</span>
				</div>
				<p className="z-note">These games were played just now in your browser, by random moves. The next move ended each one. The learner is shown the board and never that move.</p>
			</div>
			<div className="z-side">
				<section className="z-panel">
					<h2>Put a candidate to the games</h2>
					<div className="z-finder">
						<div className="z-cells" role="group" aria-label="Draw a set of two to six cells" style={{ gridTemplateColumns: `repeat(${W}, 1fr)` }}>
							{Array.from({ length: W * H }, (_, i) => { const x = i % W, y = H - 1 - Math.floor(i / W), on = shape.some((p) => p[0] === x && p[1] === y); return <button key={i} type="button" aria-pressed={on} disabled={!on && shape.length >= 6} onClick={() => toggle(x, y)} aria-label={`${x + 1} across, ${y + 1} up`} />; })}
						</div>
						<div className="z-tabs" role="group" aria-label="Examples">{TRY.slice(0, small ? 5 : 7).map(([name, mask]) => { const s = read(mask); return <button key={name} type="button" aria-pressed={JSON.stringify([...own].sort()) === JSON.stringify([...s].sort())} onClick={() => change(s)}>{name}</button>; })}</div>
					</div>
					<div aria-live="polite" className="z-verdict" data-kept={kept || undefined}>
						{!verdict ? <p>Choose two to six cells.</p> : verdict.least === null ? <><p className="z-large">Seen, so dropped.</p><p>One side filled all {shape.length} cells on {count(verdict.boards.length)} of {count(games)} boards, and the game went on.</p></>
							: kept ? <><p className="z-large z-won">Never seen, so kept.</p><p>No side ever filled it. Take any one cell away and the rest turned up at least {count(verdict.least)} times. {count(need)} is enough.</p></>
								: <><p className="z-large">Never seen, and that says little.</p><p>One of its parts {verdict.least ? `turned up only ${count(verdict.least)} time${verdict.least === 1 ? "" : "s"}` : "never turned up either"}. {count(need)} are needed, so it is dropped.</p></>}
					</div>
				</section>
				{!small && <section className="z-panel">
					<h2>Try every candidate</h2>
					<div className="z-tabs" role="group" aria-label="Games to learn from">{SIZES.map((n) => <button key={n} type="button" aria-pressed={n === games} onClick={() => again(n, seed)}>{count(n)}<small>games</small></button>)}</div>
					<div className="z-row"><button type="button" className="z-button z-primary" disabled={miner.busy} onClick={() => miner.run(GAME, games, seed)}>{miner.busy ? "Searching…" : `Search all ${count(RECORD.candidates)}`}</button><button type="button" className="z-button" disabled={miner.busy} onClick={() => again(games, seed + 1)}>Play new games</button></div>
					<progress className="z-progress" max={RECORD.candidates} value={miner.found?.total ?? 0} aria-label="Candidates tried" />
					<dl className="z-telemetry z-wide" aria-live={miner.busy ? "off" : "polite"}>
						<div><dt>Candidates tried</dt><dd>{miner.found ? count(miner.found.total) : "–"}</dd></div>
						<div><dt>Never seen complete</dt><dd>{miner.found ? count(miner.found.absent) : "–"}</dd></div>
						<div><dt>Kept, with parts seen often enough</dt><dd>{miner.found ? miner.found.kept.length : "–"}</dd></div>
					</dl>
					{miner.found && miner.found.kept.length > 0 && <div className="z-row">{miner.found.kept.map((s) => <Shape key={JSON.stringify(s)} cells={s} />)}</div>}
					<Failed why={miner.error} />
					<p className="z-note">This is the experiment&apos;s procedure on games of your own. On the recorded games, 512 from each of three streams, it kept the same three every time.</p>
				</section>}
			</div>
		</div>
	);
}
