"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { type Edition, EDITIONS, match as entry } from "@/data/zero/editions";
import { budget, type Game, games, OPENING, replay } from "@/lib/zero/replay";
import { Board } from "./Board";
import { count, Failed } from "./Parts";
import { judge, type Verdict } from "./useMatch";

const RESULTS = [["won", "Zero won", "wins"], ["drew", "Draws", "draws"], ["lost", "ARENA won", "losses"]] as const;
const took = (us: number) => count(Math.round(us / 1000)) + " ms";
const SAYS = (v: number) => (v > 0 ? "a win" : v < 0 ? "a loss" : "a draw");

/** Where the presentation begins: opening 4, which Zero won from both sides. ARENA moves first. */
const FIRST = 6;

/** The recorded games, one move at a time. Nothing here is computed again except the solver's opinion.
 * A presentation keeps every total to itself until it is asked, one clock at a time. */
export function Championship({ edition, present = false }: { edition: Edition; present?: boolean }) {
	const { matches, files: folder, player } = EDITIONS[edition];
	const [shown, setShown] = useState<string[]>([]), stage = useRef<HTMLDivElement>(null);
	const [id, setId] = useState("1000"), [result, setResult] = useState<Game["result"]>("won"), [pick, setPick] = useState(present ? FIRST : 0), [at, setAt] = useState(OPENING), [playing, setPlaying] = useState(false);
	const [files, setFiles] = useState<Record<string, Game[]>>({}), [error, setError] = useState(""), [verdicts, setVerdicts] = useState<Verdict[] | null>(null), [solving, setSolving] = useState(false);
	const all = files[id], some = useMemo(() => (all ?? []).filter((g) => present || g.result === result), [all, result, present]), game = some[pick] as Game | undefined;
	useEffect(() => {
		if (files[id]) return;
		let on = true;
		fetch(`${folder}games-${id}.txt`).then((r) => { if (!r.ok) throw new Error("The games could not be fetched."); return r.text(); }).then((t) => {
			if (!on) return;
			const read = games(t, id === "direct");
			// Some openings hand the game to whoever moves first, so begin with one that Zero won from the other side.
			if (!present && !Object.keys(files).length) setPick(Math.max(0, read.filter((g) => g.result === "won").findIndex((g) => g.zero === 1)));
			setFiles((f) => ({ ...f, [id]: read }));
		}, (e) => on && setError(e.message));
		return () => { on = false; };
	}, [id, files, present, folder]);
	const show = (n: number) => { setPick(n); setAt(OPENING); setPlaying(false); setVerdicts(null); };
	const end = game?.moves.length ?? OPENING, over = Boolean(game) && at >= end, spent = game?.spent[at - OPENING], wait = spent ? Math.max(350, spent[1] / 1000) : 700;
	useEffect(() => {
		if (!playing) return;
		if (over) { setPlaying(false); return; }
		const next = setTimeout(() => setAt(at + 1), wait);
		return () => clearTimeout(next);
	}, [playing, over, at, wait]);
	useEffect(() => {
		if (!solving || !game) return;
		let stop = false;
		judge(game.moves, (v) => !stop && setVerdicts((l) => [...(l ?? []), v]), () => stop).catch((e) => !stop && setError(e.message)).finally(() => !stop && setSolving(false));
		return () => { stop = true; };
	}, [solving, game]);
	useEffect(() => setSolving(false), [game]);
	// Full screen is one picture at every size: text and board grow with the screen.
	useEffect(() => {
		const fit = () => stage.current?.style.setProperty("--k", document.fullscreenElement ? Math.min(innerHeight / 980, innerWidth / 1540).toFixed(3) : "1");
		document.addEventListener("fullscreenchange", fit); addEventListener("resize", fit);
		return () => { document.removeEventListener("fullscreenchange", fit); removeEventListener("resize", fit); };
	}, []);
	const board = useMemo(() => replay(game?.moves.slice(0, at) ?? ""), [game, at]);
	const zero = game?.zero ?? 0, tints: [string, string] = zero ? ["var(--z-blue)", "var(--z-amber)"] : ["var(--z-amber)", "var(--z-blue)"], turn = over ? -1 : at % 2;
	const direct = id === "direct", match = entry(edition, id);
	const last = (seat: number) => { for (let p = at - 1; p >= OPENING; p--) if (p % 2 === seat) return game?.spent[p - OPENING]; };
	const total = (seat: number) => (game?.spent ?? []).reduce((n, [, us], i) => n + (i + OPENING < at && (i + OPENING) % 2 === seat ? us : 0), 0);
	const slips = (verdicts ?? []).filter((v) => v.after < v.before && v.ply >= OPENING).sort((a, b) => a.ply - b.ply), who = (ply: number) => (ply % 2 === zero ? "Zero" : "ARENA");
	return (
		<div className={present ? "z-play z-present" : "z-play"} ref={stage}>
			<div className="z-stage">
				<Board cells={board.cells} colours={tints} line={board.line} last={board.last} label={`A recorded championship game between Knotrail Zero and ARENA, after ${at} moves`} />
				<p className="z-status" aria-live="polite">{!game ? "Fetching the games…" : over ? (game.result === "won" ? "Zero wins." : game.result === "lost" ? "ARENA wins." : "A draw.") : at === OPENING ? "The opening. Neither player chose it." : `${who(at)} to move.`}</p>
				<div className="z-row">
					<button type="button" className="z-button z-primary" disabled={!game} onClick={() => { if (over) setAt(OPENING); setPlaying(!playing); }}>{playing ? "Pause" : over ? "Play again" : "Play"}</button>
					<button type="button" className="z-button" disabled={at <= OPENING} onClick={() => { setPlaying(false); setAt(at - 1); }}>Back</button>
					<input type="range" min={OPENING} max={end} value={at} disabled={!game} onChange={(e) => { setPlaying(false); setAt(Number(e.target.value)); }} aria-label="Move of the game" />
					<button type="button" className="z-button" disabled={!game || over} onClick={() => { setPlaying(false); setAt(at + 1); }}>Forward</button>
				</div>
				<Failed why={error} />
			</div>
			<div className="z-side">
				<section className="z-panel">
					<h2>{present ? "Time for each move" : "Recorded games"}</h2>
					<div className="z-tabs" role="group" aria-label="Time for each move">{matches.map((m) => <button key={m.id} type="button" aria-pressed={m.id === id} onClick={() => { setId(m.id); show(present ? Math.min(pick, m.games - 1) : 0); }}>{budget(m.id)}</button>)}</div>
					{!present && <div className="z-tabs" role="group" aria-label="Result">{RESULTS.map(([r, text, key]) => <button key={r} type="button" aria-pressed={r === result} onClick={() => { setResult(r); show(0); }}>{text}<small>{match[key]} of {count(match.games)}</small></button>)}</div>}
					<div className="z-row">
						<button type="button" className="z-button" disabled={pick === 0} onClick={() => show(pick - 1)}>Previous game</button>
						<button type="button" className="z-button" disabled={pick >= some.length - 1} onClick={() => show(pick + 1)}>Next game</button>
						<button type="button" className="z-button" disabled={some.length < 2} onClick={() => show((pick + 1 + Math.floor(Math.random() * (some.length - 1))) % some.length)}>Any game</button>
					</div>
					{game && <p className="z-dim">Opening {Math.floor(game.index / 2) + 1}. {zero ? "ARENA" : "Zero"} moved first. {end} moves in all.</p>}
				</section>
				<div className="z-seats">{[0, 1].map((seat) => {
					const mine = last(seat);
					return (
						<div key={seat} className="z-seat" data-turn={turn === seat || undefined} style={{ ["--seat" as string]: tints[seat] }}>
							<p className="z-seat-name"><i aria-hidden="true" />{seat === zero ? player + (direct ? " Direct" : " Guided") : "ARENA"}</p>
							{direct || !mine ? <p className="z-dim">{direct ? "No search. One look, one move." : "Has not moved yet."}</p> : <dl className="z-telemetry">
								<div><dt>Simulations</dt><dd>{count(mine[0])}</dd></div>
								<div><dt>Last move</dt><dd>{took(mine[1])}</dd></div>
								<div><dt>This game</dt><dd>{took(total(seat))}</dd></div>
							</dl>}
							<span className="z-clock" aria-hidden="true">{playing && turn === seat && <i key={at} style={{ animationDuration: wait + "ms" }} />}</span>
						</div>
					);
				})}</div>
				{present && <section className="z-panel" aria-live="polite">
					{shown.includes(id) ? <>
						<h2>Zero&apos;s score, {id === "direct" ? "without search" : budget(id) + " a move"}</h2>
						<p className="z-score">{match.score.toFixed(2)}%</p>
						<div className="z-balance" role="img" aria-label={`Zero ${match.score.toFixed(2)} percent, ARENA ${(100 - match.score).toFixed(2)} percent`}><i style={{ width: match.score + "%", background: "var(--z-amber)" }} /><i style={{ flex: 1, background: "var(--z-blue)" }} /></div>
						<p>{match.wins} wins, {match.draws} draws, {match.losses} losses.</p>
						<p className="z-dim">95% range: {match.low.toFixed(2)} to {match.high.toFixed(2)}. {count(match.games)} games.</p>
						<div className="z-row"><button type="button" className="z-button" onClick={() => setShown([])}>Hide every score</button></div>
					</> : <button type="button" className="z-button" onClick={() => setShown([...shown, id])}>Reveal the score</button>}
				</section>}
				{present && <div className="z-row"><button type="button" className="z-button" onClick={() => { if (document.fullscreenElement) document.exitFullscreen(); else stage.current?.requestFullscreen?.().catch(() => {}); }}>Full screen</button></div>}
				{!present && <section className="z-panel">
					<h2>Where was it decided?</h2>
					{!verdicts && !solving && <button type="button" className="z-button" disabled={!game} onClick={() => { setVerdicts([]); setSolving(true); }}>Ask the solver</button>}
					{slips.length > 0 && <ul className="z-list">{slips.map((v) => <li key={v.ply}><button type="button" onClick={() => { setPlaying(false); setAt(v.ply + 1); }}>Move {v.ply + 1}, {who(v.ply)}: from {SAYS(v.before)} to {SAYS(v.after)}</button></li>)}</ul>}
					{(solving || verdicts) && <p className="z-dim" aria-live="polite">{solving ? "Solving from the end backwards…" : verdicts?.length ? `Solved exactly from move ${Math.min(...verdicts.map((v) => v.ply)) + 1}.${slips.length ? "" : " Nobody gave anything away after that."}` : "This game could not be solved here."}</p>}
					<p className="z-note">The solver runs in your browser. Neither player had it.</p>
				</section>}
			</div>
		</div>
	);
}