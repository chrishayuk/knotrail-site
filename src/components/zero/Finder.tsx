"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import records from "@/data/zero/discovery.json";
import { enough, Observations, random, read, type Shape as Cells, unfinished, written } from "@/lib/zero/miner";
import { Board } from "./Board";
import { More } from "./More";
import { count, Failed } from "./Parts";
import { Shape } from "./Shape";
import { useMiner } from "./useMiner";

const GAME = { w: 7, h: 6, k: 4, gravity: true }, SIZES = [32, 128, 512, 2048], RECORD = records.find((r) => r.id === "7x6-k4-gravity") as (typeof records)[number];
/** Things worth trying. They are only names for people: the learner has no such list. */
const TRY: [string, string][] = [["Three across", "7"], ["Square", "303"], ["Four across", "f"], ["Four up", "1010101"], ["Four diagonal", "8040201"], ["Five across", "1f"], ["Corner", "10107"]];
const KEPT = RECORD.runs[RECORD.runs.length - 1].shapes;
const W = 6, H = 5, TINTS: [string, string] = ["var(--z-amber)", "var(--z-rival)"];

const direction = (s: Cells) => (s.every((p) => p[1] === s[0][1]) ? "Horizontal" : s.every((p) => p[0] === s[0][0]) ? "Vertical" : s.every((p) => Math.abs(p[0] - s[0][0]) === Math.abs(p[1] - s[0][1])) ? "Diagonal" : "Not a line");
/** The learner counts a pattern and its mirror image as one. */
const mirror = (s: Cells): Cells => { const far = Math.max(...s.map((p) => p[0])); return s.map(([x, y]) => [far - x, y]); };

/** Look at unfinished games the way the learner did, and run its search over all of its candidates. */
export function Finder({ small = false }: { small?: boolean }) {
	const [games, setGames] = useState(512), [seed, setSeed] = useState(1), [at, setAt] = useState(0), [shape, setShape] = useState<Cells>([]), miner = useMiner(), room = useRef<HTMLDivElement>(null);
	const seen = useMemo(() => { const next = random(seed); return new Observations(7, 6, Array.from({ length: games }, () => unfinished(GAME, next))); }, [games, seed]);
	const verdict = useMemo(() => (shape.length > 1 ? seen.test(shape) : null), [seen, shape]), need = enough(games);
	const low = shape.length ? [Math.min(...shape.map((p) => p[0])), Math.min(...shape.map((p) => p[1]))] : [0, 0], own = shape.map(([x, y]): [number, number] => [x - low[0], y - low[1]]);
	const here = own.length > 1 ? seen.places(own, at).flat() : [];
	const change = (next: Cells) => { setShape(next); const v = next.length > 1 ? seen.test(next) : null; if (v?.boards.length && !v.boards.includes(at)) setAt(v.boards[0]); };
	const toggle = (x: number, y: number) => { const has = shape.some((p) => p[0] === x && p[1] === y); if (has) change(shape.filter((p) => p[0] !== x || p[1] !== y)); else if (shape.length < 6) change([...shape, [x, y]]); };
	const again = (n: number, s: number) => { setGames(n); setSeed(s); setAt(0); miner.clear(); };
	const kept = verdict?.least != null && verdict.least >= need, found = miner.found, done = Boolean(found?.last);
	const right = done && JSON.stringify(found!.kept.map(written).sort()) === JSON.stringify([...KEPT].sort());
	// While it searches, leaf through the boards that it learns from.
	useEffect(() => {
		if (!miner.busy || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		const next = setInterval(() => setAt((v) => (v + 1) % games), 220);
		return () => clearInterval(next);
	}, [miner.busy, games]);
	return (
		<div className="z-play" ref={room}>
			<div className="z-stage">
				<Board cells={seen.boards[at]} colours={TINTS} ring={here} label={`Unfinished game ${at + 1}, one move before it ended`} />
				<p className="z-status">{here.length ? "Your pattern, complete on this board." : "An unfinished game. The next move ends it."}</p>
				<div className="z-row">
					<button type="button" className="z-button" disabled={at === 0} onClick={() => setAt(at - 1)}>Back</button>
					<input type="range" min={0} max={games - 1} value={at} onChange={(e) => setAt(Number(e.target.value))} aria-label="Unfinished game" />
					<button type="button" className="z-button" disabled={at === games - 1} onClick={() => setAt(at + 1)}>Next</button>
					<span className="z-dim">{at + 1} of {count(games)}</span>
				</div>
			</div>
			<div className="z-side">
				<section className="z-panel z-reveal" aria-live={miner.busy ? "off" : "polite"}>
					{!done ? <>
						<p className="z-score">{count(found?.total ?? RECORD.candidates)}</p>
						<p>{found ? "patterns tried" : `possible patterns. Which of them does no unfinished game contain? Look through ${count(games)} games at once.`}</p>
						<progress className="z-progress" max={RECORD.candidates} value={found?.total ?? 0} aria-label="Patterns tried" />
						<div className="z-row"><button type="button" className="z-button z-primary" disabled={miner.busy} onClick={() => { setShape([]); room.current?.scrollIntoView({ block: "nearest" }); miner.run(GAME, games, seed); }}>{miner.busy ? "Searching…" : "Find the patterns"}</button></div>
					</> : <>
						<p className="z-score">{found!.kept.length}<small> of {count(found!.total)} survived</small></p>
						{found!.kept.length > 0 && <ul className="z-survivors">{found!.kept.slice(0, 6).map((s) => <li key={JSON.stringify(s)}><span><Shape cells={s} size={small ? 76 : 84} />{direction(s) === "Diagonal" && <Shape cells={mirror(s)} size={small ? 76 : 84} />}</span>{direction(s)}{direction(s) === "Diagonal" && ", and its mirror image"}</li>)}</ul>}
						<p className="z-large">{right ? "Every way to win at Connect Four." : "Not the right answer yet."}</p>
						<p>{right ? `${count(found!.absent)} patterns never turned up. Most were missing because they are rare: even their parts hardly appear. The parts of these three are common. They should have turned up, and never did.` : "With this few games, chance hides patterns or invents them. Give it more."}</p>
						<div className="z-row"><button type="button" className="z-button" onClick={() => again(right ? games : 512, seed + 1)}>{right ? "Again, on new games" : "Try 512 new games"}</button></div>
					</>}
					<Failed why={miner.error} />
				</section>
				{!small && <More title="Test a pattern of your own">
					<div className="z-finder">
						<div className="z-cells" role="group" aria-label="Draw a set of two to six cells" style={{ gridTemplateColumns: `repeat(${W}, 1fr)` }}>
							{Array.from({ length: W * H }, (_, i) => { const x = i % W, y = H - 1 - Math.floor(i / W), on = shape.some((p) => p[0] === x && p[1] === y); return <button key={i} type="button" aria-pressed={on} disabled={!on && shape.length >= 6} onClick={() => toggle(x, y)} aria-label={`${x + 1} across, ${y + 1} up`} />; })}
						</div>
						<div className="z-tabs" role="group" aria-label="Examples">{TRY.map(([name, mask]) => { const s = read(mask); return <button key={name} type="button" aria-pressed={JSON.stringify([...own].sort()) === JSON.stringify([...s].sort())} onClick={() => change(s)}>{name}</button>; })}</div>
					</div>
					<div aria-live="polite" className="z-verdict" data-kept={kept || undefined}>
						{!verdict ? <p>Draw two to six cells, or choose an example.</p> : verdict.least === null ? <><p className="z-large">Seen, so dropped.</p><p>One side filled all {shape.length} cells on {count(verdict.boards.length)} of {count(games)} boards, and the game went on.</p></>
							: kept ? <><p className="z-large z-won">Never seen, so kept.</p><p>No side ever filled it. Take any one cell away and the rest turned up at least {count(verdict.least)} times. {count(need)} is enough.</p></>
								: <><p className="z-large">Never seen, and that says little.</p><p>One of its parts {verdict.least ? `turned up only ${count(verdict.least)} time${verdict.least === 1 ? "" : "s"}` : "never turned up either"}. {count(need)} are needed, so it is dropped.</p></>}
					</div>
				</More>}
				{!small && <More title="Give it fewer games, or more">
					<div className="z-tabs" role="group" aria-label="Games to learn from">{SIZES.map((n) => <button key={n} type="button" aria-pressed={n === games} onClick={() => again(n, seed)}>{count(n)}<small>games</small></button>)}</div>
					<p className="z-note">The games are played in your browser by random moves. The learner sees the board and never the move that ended it.</p>
				</More>}
			</div>
		</div>
	);
}