"use client";
import { useEffect, useState } from "react";
import data from "@/data/zero/championship4.json";
import { replay } from "@/lib/zero/replay";
import { Board } from "./Board";

const OPENING = 8;
const ZERO = "var(--z-amber)", NETWORK = "var(--z-blue)";
/** Every game of the match without search, as it was recorded. Nothing is computed here but the board. */
export function Instinct() {
	const [games, setGames] = useState<string[]>([]), [failed, setFailed] = useState(false);
	const [at, setAt] = useState(data.start), [shown, setShown] = useState(OPENING), [playing, setPlaying] = useState(false);
	useEffect(() => {
		fetch("/zero/championship-iv/games-official.txt").then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.text(); }).then((t) => setGames(t.trim().split("\n")), () => setFailed(true));
	}, []);
	const [seat, result, moves] = (games[at] ?? "1 0 ").split(" "), over = games.length > 0 && shown >= moves.length;
	useEffect(() => {
		if (!playing || over) return;
		const t = setTimeout(() => setShown(shown + 1), 650);
		return () => clearTimeout(t);
	}, [playing, shown, over]);
	const go = (i: number) => { setAt((i + games.length) % games.length); setShown(OPENING); setPlaying(false); };
	if (failed) return <p role="alert">The games could not be loaded. Reload the page to try again.</p>;
	const { cells, last, line } = replay(moves.slice(0, shown)), first = seat === "0";
	return (
		<section className="z-panel z-instinct" aria-label="Replay of the match">
			<Board cells={cells} last={last} line={over ? line : []} colours={first ? [ZERO, NETWORK] : [NETWORK, ZERO]} label={`Game ${at + 1}, after ${shown} moves`} />
			<div>
				<h2>Game {(at + 1).toLocaleString("en-GB")} of 4,096</h2>
				<p><span className="z-dot" style={{ background: ZERO }} />Zero <span className="z-dot" style={{ background: NETWORK, marginLeft: "1.2rem" }} />ARENA</p>
				<p className="z-dim">The first eight stones are drawn at random. {first ? "Zero" : "ARENA"} moves next. Each player looks at the board once.</p>
				<p role="status"><b>{!over ? "" : result === "1" ? "Zero wins." : result === "0" ? "A draw." : "ARENA wins."}</b>&nbsp;</p>
				<div className="z-row">
					<button type="button" className="z-button z-primary" disabled={!games.length} onClick={() => { if (over) setShown(OPENING); setPlaying(over || !playing); }}>{over ? "Play again" : playing ? "Pause" : "Play"}</button>
					<button type="button" className="z-button" disabled={!games.length || over} onClick={() => { setPlaying(false); setShown(shown + 1); }}>One move</button>
				</div>
				<div className="z-row">
					<button type="button" className="z-button" disabled={!games.length} onClick={() => go(at - 1)}>Previous game</button>
					<button type="button" className="z-button" disabled={!games.length} onClick={() => go(at + 1)}>Next game</button>
				</div>
				<p className="z-note">This opens with a game that Zero won from the second move. Step through the others to see it lose.</p>
			</div>
		</section>
	);
}
