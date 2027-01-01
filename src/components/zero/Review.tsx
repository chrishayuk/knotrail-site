"use client";
import { useEffect, useState } from "react";
import { type Advice, Advised } from "./Advice";
import { Attention, columns, count, nameOf, Panel, signed, time } from "./Parts";
import { judge, type Match, type Seat, type Verdict } from "./useMatch";

const RESULT = (v: number) => (v > 0 ? "a win" : v < 0 ? "a loss" : "a draw");
/** Step back through a finished game: what the player looked at, and what an exact solver says. */
export function Review({ match, seats, tints, should = false, setShould, advice = null }: { match: Match; seats: [Seat, Seat]; tints: [string, string]; /** Is Zero asked about each of your moves? */ should?: boolean; setShould?: (on: boolean) => void; advice?: Advice | null }) {
	const { line, at, setAt, thoughts } = match, [verdicts, setVerdicts] = useState<Verdict[]>([]), [solving, setSolving] = useState(true);
	useEffect(() => {
		let stop = false;
		setVerdicts([]); setSolving(true);
		judge(line, (v) => !stop && setVerdicts((all) => [...all, v]), () => stop).catch(() => {}).finally(() => !stop && setSolving(false));
		return () => { stop = true; };
	}, [line]);
	const ply = Math.max(0, at - 1), seat = seats[ply % 2], thought = thoughts[ply], verdict = verdicts.find((v) => v.ply === ply), slips = verdicts.filter((v) => v.after < v.before).sort((a, b) => a.ply - b.ply);
	const solvedFrom = verdicts.length ? Math.min(...verdicts.map((v) => v.ply)) + 1 : null;
	return (
		<Panel title="Explain this game" note="The solver is a referee. No player ever sees what it says. It works from the end of the game backwards, and stops where a position is too large to solve in a page.">
			<div className="z-row">
				<button type="button" className="z-button" disabled={at <= 1} onClick={() => setAt(at - 1)}>Back</button>
				<input type="range" min={1} max={line.length} value={Math.max(1, at)} onChange={(e) => setAt(Number(e.target.value))} aria-label="Move of the game" />
				<button type="button" className="z-button" disabled={at >= line.length} onClick={() => setAt(at + 1)}>Forward</button>
			</div>
			{setShould && <label className="z-check"><input type="checkbox" checked={should} onChange={(e) => setShould(e.target.checked)} /> Ask Zero what I should have played</label>}
			<h3>Move {ply + 1}. {nameOf(seat)} played column {Number(line[ply]) + 1}.</h3>
			{thought ? <>
				<p>{thought.simulations > 1 ? <>It ran {count(thought.simulations)} simulations{thought.positions > 0 && <> over {count(thought.positions)} positions</>} in {time(thought.microseconds)}. {thought.value !== null && <>It expected {signed(thought.value)}, where +1 is a win. </>}{thought.line.length > 1 && <>The line it expected was {columns(thought.line)}.</>}</> : <>It looked at this board only, and took the move that scored highest.</>}</p>
				<Attention thought={thought} tint={tints[ply % 2]} />
			</> : seat === "human" && should ? <Advised advice={advice} played={Number(line[ply])} /> : <p className="z-dim">{seat === "human" ? "Your move, so there is no computation to show." : "This move was part of the opening."}</p>}
			{seat === "human" && should && advice && verdict && !verdict.best.includes(advice.column) && <p className="z-lost">The solver disagrees with Zero here. Column {verdict.best.map((c) => c + 1).join(" or ")} was better.</p>}
			{verdict && <p className={verdict.after < verdict.before ? "z-lost" : ""}>{verdict.after < verdict.before ? `With perfect play this was ${RESULT(verdict.before)}. After the move it was ${RESULT(verdict.after)}. Column ${verdict.best.map((c) => c + 1).join(" or ")} kept it.` : `With perfect play this was ${RESULT(verdict.before)}, and the move kept it.`}</p>}
			<h3>Where the result changed</h3>
			{slips.length > 0 && <ul className="z-list">{slips.map((v) => <li key={v.ply}><button type="button" onClick={() => setAt(v.ply + 1)}>Move {v.ply + 1}, {nameOf(seats[v.ply % 2])}: from {RESULT(v.before)} to {RESULT(v.after)}</button></li>)}</ul>}
			<p className="z-dim" aria-live="polite">{solving ? "Solving the end of the game…" : solvedFrom ? `Solved exactly from move ${solvedFrom}.${slips.length ? "" : " Nobody gave anything away after that."}` : "No position of this game could be solved here."}</p>
		</Panel>
	);
}
