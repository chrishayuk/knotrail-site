"use client";
import { useState } from "react";
import records from "@/data/zero/discovery.json";
import { read } from "@/lib/zero/miner";
import { Board } from "./Board";
import { count, Failed } from "./Parts";
import { Shape } from "./Shape";
import { useMiner } from "./useMiner";

const SIZES = [32, 128, 512, 2048], TINTS: [string, string] = ["var(--z-amber)", "var(--z-rival)"];
/** The same learner on other games. The numbers are the recorded experiment's; the button plays new games. */
export function Worlds() {
	const [id, setId] = useState("5x5-k4-free"), [games, setGames] = useState(512), [pick, setPick] = useState(0), miner = useMiner();
	const world = records.find((r) => r.id === id) as (typeof records)[number], runs = world.runs.filter((r) => r.games === games), beyond = world.k > 6, exact = runs.filter((r) => r.exact).length;
	const shapes = runs[0].shapes, shape = shapes[Math.min(pick, shapes.length - 1)], cells: number[] = Array(world.w * world.h).fill(0);
	if (shape) for (const [x, y] of read(shape)) cells[y * world.w + x] = 1;
	const open = (next: string) => { setId(next); setPick(0); miner.clear(); };
	return (
		<div className="z-play">
			<div className="z-stage">
				<Board cells={cells} w={world.w} h={world.h} colours={TINTS} label={shape ? `A shape that was kept on ${world.name}` : `The empty board of ${world.name}. Nothing was kept.`} />
				<p className="z-status">{beyond ? "Nothing was kept." : shape ? "Found by the learner." : "Too few games. Nothing was kept."}</p>
				{shapes.length > 0 && <div className="z-tabs z-shapes" role="group" aria-label="Shapes that were kept in the first stream">{shapes.map((s, i) => <button key={s} type="button" aria-pressed={i === Math.min(pick, shapes.length - 1)} onClick={() => setPick(i)} aria-label={`Shape ${i + 1}`}><Shape cells={read(s)} size={44} /></button>)}</div>}
				<p className="z-note">A shape stands for all its places on the board and their mirror images. That sharing was supplied.</p>
			</div>
			<div className="z-side">
				<section className="z-panel">
					<h2>Choose a game</h2>
					<div className="z-worlds" role="radiogroup" aria-label="Game">{records.map((r) => <button key={r.id} type="button" role="radio" aria-checked={r.id === id} data-beyond={r.k > 6 || undefined} onClick={() => open(r.id)}>{r.name}{r.k > 6 && <small>Out of its reach</small>}</button>)}</div>
				</section>
				<section className="z-panel" aria-live="polite">
					<h2>{beyond ? "Why it cannot find this one" : "What the experiment recorded"}</h2>
					{beyond && <p>To win here takes seven in a row. The learner can only think of sets of two to six cells, so the answer is not among its {count(world.candidates)} candidates. More games do not help. It kept nothing, and it missed all {world.winning} winning moves among {count(world.examined)}. It cannot reach outside the vocabulary it was given.</p>}
					<div className="z-tabs" role="group" aria-label="Games in each stream">{SIZES.map((n) => <button key={n} type="button" aria-pressed={n === games} onClick={() => { setGames(n); setPick(0); miner.clear(); }}>{count(n)}<small>games</small></button>)}</div>
					<p className="z-large">{exact} of 3 streams{beyond ? "" : exact === 3 ? " recovered every winning line, with none extra" : " recovered every winning line"}.</p>
					{!beyond && <dl className="z-telemetry z-wide">
						<div><dt>Candidates</dt><dd>{count(world.candidates)}</dd></div>
						<div><dt>Winning lines on this board</dt><dd>{world.lines}</dd></div>
						<div><dt>Missed, by stream</dt><dd>{runs.map((r) => r.missing).join(", ")}</dd></div>
						<div><dt>Invented, by stream</dt><dd>{runs.map((r) => r.extra).join(", ")}</dd></div>
						<div><dt>Checked on 512 further games</dt><dd>{count(world.examined)} moves, {world.wrong} wrong</dd></div>
					</dl>}
				</section>
				<section className="z-panel">
					<h2>Run it here</h2>
					<div className="z-row"><button type="button" className="z-button z-primary" disabled={miner.busy} onClick={() => miner.run(world, games, 1 + Math.floor(Math.random() * 1e9))}>{miner.busy ? "Searching…" : `Play ${count(games)} new games and search`}</button></div>
					<progress className="z-progress" max={world.candidates} value={miner.found?.total ?? 0} aria-label="Candidates tried" />
					{miner.found?.last && <><p aria-live="polite">{count(miner.found.total)} candidates, {count(miner.found.absent)} never seen, {miner.found.kept.length} kept.</p><div className="z-row">{miner.found.kept.slice(0, 12).map((s) => <Shape key={JSON.stringify(s)} cells={s} size={44} />)}</div></>}
					<Failed why={miner.error} />
				</section>
			</div>
		</div>
	);
}
