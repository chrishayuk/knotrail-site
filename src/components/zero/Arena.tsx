"use client";
import { useEffect, useRef, useState } from "react";
import { CONTENDERS, contender, type Era, ERAS } from "@/data/zero/players";
import { ended } from "@/lib/zero/replay";
import { Board, landed } from "./Board";
import { Attention, colours, count, Failed, lean, nameOf, SeatCard } from "./Parts";
import { Review } from "./Review";
import { opening, type Seat, useMatch } from "./useMatch";

const CLOCKS = [1, 5, 25, 100, 250, 1000], SIMS = [30, 100, 300, 1000, 3000, 10000];
/** Two players of one experiment, for whoever does not want to choose. */
const PAIRS: [string, string, string][] = [["Direct, then and now", "iii-direct", "direct"], ["Guided, then and now", "iii-guided", "guided"], ["Champion, then and now", "iii-champion", "champion"], ["Against a network", "iii-guided", "neural-s"], ["Against search alone", "iii-direct", "playouts"]];
/** Zero III searches by the number and has no clock in a browser. */
const clockless = (id: string) => { const { mind } = contender(id); return Boolean(mind.role && !mind.direct); };
type Tally = { games: number; points: number; wins: number; draws: number; losses: number };
const NONE: Tally = { games: 0, points: 0, wins: 0, draws: 0, losses: 0 };
const Pick = ({ label, value, onChange }: { label: string; value: string; onChange: (id: string) => void }) => (
	<label className="z-field"><span>{label}</span><select value={value} onChange={(e) => onChange(e.target.value)}>{(Object.keys(ERAS) as Era[]).map((era) => <optgroup key={era} label={ERAS[era]}>{CONTENDERS.filter((c) => c.era === era).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</optgroup>)}</select><small>{contender(value).about}</small></label>
);
/** Two players, one budget. Games come in pairs: the same opening, once with each of them first. */
export function Arena() {
	const [a, setA] = useState("iii-direct"), [b, setB] = useState("direct"), [clock, setClock] = useState(2), [work, setWork] = useState(1), [wanted, setTimed] = useState(true), [swapped, setSwapped] = useState(false), [tally, setTally] = useState(NONE), [explain, setExplain] = useState(false), [fast, setFast] = useState(false);
	const untimed = clockless(a) || clockless(b), timed = wanted && !untimed, idle = [a, b].every((id) => contender(id).mind.direct);
	const seats: [Seat, Seat] = swapped ? [b, a] : [a, b], match = useMatch({ seats, ms: timed ? CLOCKS[clock] : undefined, sims: timed ? undefined : SIMS[work], pace: fast ? 0 : 500 }), { board, line, at, thoughts, live, ready, running, restart } = match;
	const from = useRef(""), counted = useRef(""), over = Boolean(ready?.over), turn = ready && !ready.over ? ready.turn - 1 : -1;
	const plain = colours([a, b]), tints: [string, string] = swapped ? [plain[1], plain[0]] : plain;
	// Another player or budget is another experiment, so its score starts again.
	const reset = () => { setTally(NONE); setSwapped(false); setExplain(false); from.current = ""; restart("", false); };
	const next = async () => {
		const again = tally.games % 2 === 1;
		if (!again || !from.current) from.current = await opening(4);
		setSwapped(again); setExplain(false); restart(from.current);
	};
	const latest = useRef(next);
	latest.current = next;
	useEffect(() => {
		if (!over || !ready || counted.current === line + swapped + tally.games) return;
		const points = ready.winner === 0 ? 0.5 : (ready.winner === 1) !== swapped ? 1 : 0;
		counted.current = line + swapped + (tally.games + 1);
		setTally((t) => ({ games: t.games + 1, points: t.points + points, wins: t.wins + Number(points === 1), draws: t.draws + Number(points === 0.5), losses: t.losses + Number(points === 0) }));
	}, [over, ready, line, swapped, tally.games]);
	useEffect(() => {
		if (!over || !running || explain) return;
		const wait = setTimeout(() => void latest.current(), fast ? 300 : 2500);
		return () => clearTimeout(wait);
	}, [over, running, explain, fast]);
	const last = (seat: number) => { for (let p = Math.min(at, line.length) - 1; p >= 0; p--) if (p % 2 === seat && thoughts[p]) return thoughts[p]; };
	const share = tally.games ? (100 * tally.points) / tally.games : 50;
	return (
		<div className="z-play">
			<div className="z-stage">
				<Board cells={board?.cells ?? Array(42).fill(0)} colours={tints} line={board?.line} legal={board?.legal} last={board && at ? landed(board.cells, Number(line[at - 1])) : undefined} lean={turn >= 0 ? lean(live) : undefined} best={turn >= 0 ? live?.best : undefined} tint={tints[Math.max(0, turn)]} />
				<div className="z-seats">{seats.map((s, i) => <SeatCard key={i} seat={s} colour={tints[i]} turn={turn === i && running} thinking={turn === i && Boolean(live)} thought={(turn === i && live) || last(i)} />)}</div>
				<div className="z-row">
					<button type="button" className="z-button z-primary" onClick={() => (running ? match.setRunning(false) : line && !over ? match.setRunning(true) : void next())}>{running ? "Pause" : line && !over ? "Go on" : "Play"}</button>
					<button type="button" className="z-button" onClick={() => void next()}>Next game</button>
					{over && line && <button type="button" className="z-button" onClick={() => { match.setRunning(false); setExplain(true); }}>Explain this game</button>}
					<label className="z-check"><input type="checkbox" checked={fast} onChange={(e) => setFast(e.target.checked)} /> No pauses</label>
				</div>
				<Failed why={match.error} />
			</div>
			<div className="z-side">
				{explain && (over || ended(line)) ? <Review match={match} seats={seats} tints={tints} /> : <section className="z-panel">
					<h2>Set up a match</h2>
					<div className="z-tabs" role="group" aria-label="Ready-made matches">{PAIRS.map(([name, x, y]) => <button key={name} type="button" aria-pressed={a === x && b === y} onClick={() => { setA(x); setB(y); reset(); }}>{name}</button>)}</div>
					<Pick label="One player" value={a} onChange={(id) => { setA(id); reset(); }} />
					<Pick label="The other" value={b} onChange={(id) => { setB(id); reset(); }} />
					{timed ? <label className="z-field"><span>Thinking time a move: <b>{count(CLOCKS[clock])} ms</b></span><input type="range" min={0} max={CLOCKS.length - 1} value={clock} disabled={idle} onChange={(e) => { setClock(Number(e.target.value)); reset(); }} aria-valuetext={`${CLOCKS[clock]} milliseconds`} /></label>
						: <label className="z-field"><span>Simulations a move: <b>{count(SIMS[work])}</b></span><input type="range" min={0} max={SIMS.length - 1} value={work} disabled={idle} onChange={(e) => { setWork(Number(e.target.value)); reset(); }} aria-valuetext={`${SIMS[work]} simulations`} /></label>}
					{idle && <p className="z-note">Neither of these looks ahead, so a budget changes nothing.</p>}
					<label className="z-check"><input type="checkbox" checked={!timed} disabled={untimed} onChange={(e) => { setTimed(!e.target.checked); reset(); }} /> Count simulations, not time</label>
					{untimed && <p className="z-note">Zero III&apos;s search cannot keep to a clock in a browser, so both players get the same number of simulations. That is not equal time: compare how long each one thought.</p>}
					<h3>Score in this browser</h3>
					<div className="z-balance" role="img" aria-label={`${nameOf(a)} has ${tally.points} of ${tally.games} points`}><i style={{ width: `${share}%`, background: plain[0] }} /><i style={{ width: `${100 - share}%`, background: plain[1] }} /></div>
					<p>{tally.games ? <>{nameOf(a)}: {tally.wins} won, {tally.draws} drawn, {tally.losses} lost.</> : "No games yet."}</p>
					<p className="z-note">Each opening of four random moves is played twice, once with each player first. A few games on one computer say little. The clock is this browser&apos;s, and a search always finishes at least one simulation, so 1 ms can be too short for a network.</p>
				</section>}
				{!explain && live && turn >= 0 && <Attention thought={live} tint={tints[turn]} />}
			</div>
		</div>
	);
}
