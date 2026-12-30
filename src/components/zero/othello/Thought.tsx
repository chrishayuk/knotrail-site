"use client";
import { useEffect, useRef, useState } from "react";
import { square, type Snapshot } from "@/lib/zero/othello/channel";
import { COUNTS, TERM, THOUGHTS } from "@/lib/zero/othello/thought";
import { More } from "../More";
import { DiscBoard } from "./Board";
import { Tabs } from "./Studies";

/** Live: the page asks the real player for its move, with the computation and without it. */
export function Thought() {
	const [which, pick] = useState(0), [out, take] = useState(false), [data, set] = useState<Snapshot>(), [error, fail] = useState("");
	const worker = useRef<Worker | null>(null), latest = useRef(0), b = THOUGHTS[which];
	useEffect(() => {
		const w = new Worker("/othello/match.js", { type: "module" });
		worker.current = w;
		w.onerror = () => fail("The player could not load. Reload this page to try again.");
		return () => { worker.current = null; w.terminate(); };
	}, []);
	useEffect(() => {
		const w = worker.current!, id = ++latest.current;
		set(undefined);
		w.onmessage = ({ data }) => { if (data.id === id) { if (data.error) fail(data.error); else set(data); } };
		w.postMessage({ id, path: THOUGHTS[which].path, options: { player: "graph" }, term: TERM });
	}, [which]);
	const full = data?.answer, now = out ? data?.changed : full, move = now?.move, wins = move != null && b.wins.includes(move);
	const top = Math.max(...(full?.candidates ?? []).map((c) => Math.abs(c.score ?? 0)), .01);
	return <div className="z-play">
		<div className="ot-table"><DiscBoard board={b.board} best={move ?? undefined} />
			<p className="z-note">Black to move. The gold dot is the move Zero V chooses.</p>
		</div>
		<div className="z-panel">
			<h2>Take a thought out</h2>
			<p>This is one computation that Zero V learned. It adds points to some squares. Take it out and see where Zero plays.</p>
			<Tabs items={THOUGHTS.map((t) => t.name)} at={which} go={(i) => { pick(i); take(false); }} />
			{error ? <p className="z-alert" role="alert">{error}</p> : <>
				<div aria-live="polite">
					<p className="z-record">{move == null ? "Thinking…" : square(move) + (wins ? " wins" : " loses")}</p>
					<p className="z-note">With perfect play by both sides from there.</p>
				</div>
				<button className="z-button z-primary" disabled={!data} onClick={() => take(!out)}>{out ? "Put it back" : "Take it out"}</button>
				<div className="ot-votes">{full?.candidates.map((c) => {
					const part = c.contributions?.find((t) => t.term === TERM)?.value ?? 0, score = (c.score ?? 0) - (out ? part : 0);
					return <div key={c.move} data-picked={c.move === move || undefined}>
						<b>{square(c.move)}</b>
						<span>{score > 0 && <i style={{ width: 100 * (score - (out ? 0 : Math.min(part, score))) / top + "%" }} />}{!out && part > 0 && score > 0 && <i data-thought style={{ width: 100 * Math.min(part, score) / top + "%" }} />}</span>
						<em>{score.toFixed(2)}</em>
					</div>;
				})}</div>
				<p className="z-note">Zero V plays the highest score. Gold is what this computation adds.</p>
			</>}
			<More title="So is it a good thought or a bad one?">
				<p>Both. We took it out on {COUNTS.boards.toLocaleString("en-GB")} solved endgames, and {COUNTS.changed} moves changed. {COUNTS.worse} got worse, {COUNTS.better} got better, and {COUNTS.same} led to the same result. These two boards were chosen to show one of each.</p>
				<p>This runs live: your browser asks the real player twice. In the research it is computation {TERM} of one saved version. Whether a move wins was worked out separately, by playing every ending through.</p>
			</More>
		</div>
	</div>;
}
