"use client";
import Link from "next/link";
import { useState } from "react";
import { contender, type Era, ERAS } from "@/data/zero/players";
import { Board, landed } from "./Board";
import { Attention, colours, Failed, lean, nameOf, Panel, SeatCard } from "./Parts";
import { Review } from "./Review";
import { type Seat, useMatch } from "./useMatch";

const OPPONENTS: [Era, string[]][] = [["third", ["iii-direct", "iii-guided", "iii-champion"]], ["first", ["direct", "guided", "champion"]], ["history", ["gen-0", "gen-5", "gen-100"]]];
export function Play() {
	const [rival, setRival] = useState("iii-direct"), [first, setFirst] = useState(true), [thoughtsOn, setThoughtsOn] = useState(false), [explain, setExplain] = useState(false);
	const seats: [Seat, Seat] = first ? ["human", rival] : [rival, "human"], match = useMatch({ seats, running: true });
	const { board, line, at, thoughts, live, ready, latest, restart, play } = match, tints = colours(seats), zero = first ? 1 : 0, over = Boolean(ready?.over);
	const begin = (who: string, start: boolean) => { setRival(who); setFirst(start); setExplain(false); restart(); };
	const mine = Boolean(ready && !ready.over && match.mover === "human");
	let shown = live ?? undefined;
	for (let p = at - 1; !shown && p >= 0; p--) if (p % 2 === zero) shown = thoughts[p];
	return (
		<div className="z-play">
			<div className="z-stage">
				<Board cells={board?.cells ?? Array(42).fill(0)} colours={tints} line={board?.line} last={board && at ? landed(board.cells, Number(line[at - 1])) : undefined} legal={board?.legal} lean={thoughtsOn && live ? lean(live) : undefined} best={thoughtsOn ? live?.best : undefined} tint={tints[zero]} onPlay={mine ? play : undefined} />
				<p className="z-status" aria-live="polite">{over && board ? (board.winner ? (seats[board.winner - 1] === "human" ? `You beat ${nameOf(rival)}.` : `${nameOf(rival)} wins.`) : ready ? "A draw." : "") : mine ? "Your move." : `${nameOf(rival)} is thinking.`}</p>
				<div className="z-row">
					<button type="button" className="z-button" onClick={() => begin(rival, first)}>New game</button>
					<button type="button" className="z-button" onClick={() => begin(rival, !first)}>{first ? "Let Zero start" : "Start yourself"}</button>
					{over && <button type="button" className="z-button z-primary" onClick={() => { setExplain(true); match.setAt(line.length); }}>Explain this game</button>}
					{!latest && !explain && <button type="button" className="z-button" onClick={() => match.setAt(line.length)}>Back to the end</button>}
				</div>
				<Failed why={match.error} />
			</div>
			<div className="z-side">
				{over && explain && line ? <Review match={match} seats={seats} tints={tints} /> : <>
					<Panel title="Choose your opponent">
						<div className="z-choices" role="radiogroup" aria-label="Opponent">{OPPONENTS.map(([era, ids]) => <div key={era} role="group" aria-label={ERAS[era]}><h3>{ERAS[era]}</h3>{ids.map((id) => <button key={id} type="button" role="radio" aria-checked={id === rival} onClick={() => begin(id, first)}><b>{contender(id).name}</b><span>{contender(id).about}</span></button>)}</div>)}</div>
					</Panel>
					<SeatCard seat={rival} colour={tints[zero]} turn={!mine && !over} thinking={Boolean(live)} thought={shown} />
					<label className="z-check"><input type="checkbox" checked={thoughtsOn} onChange={(e) => setThoughtsOn(e.target.checked)} /> Show what it is considering</label>
					{thoughtsOn && shown && <Attention thought={shown} tint={tints[zero]} />}
					<p className="z-note">Everything runs in this browser. Your moves are not sent anywhere. <Link href="/zero/inside">Look inside a decision</Link></p>
				</>}
			</div>
		</div>
	);
}
