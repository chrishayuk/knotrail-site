"use client";
import Link from "next/link";
import { useState } from "react";
import { contender, type Era, ERAS } from "@/data/zero/players";
import { ended, replay } from "@/lib/zero/replay";
import { Advised, marks, useAdvice } from "./Advice";
import { Board, landed } from "./Board";
import { Attention, colours, Failed, lean, nameOf, Panel, SeatCard } from "./Parts";
import { Review } from "./Review";
import { type Seat, useMatch } from "./useMatch";

const OPPONENTS: [Era, string[]][] = [["third", ["iii-direct", "iii-guided", "iii-champion"]], ["first", ["direct", "guided", "champion"]], ["history", ["gen-0", "gen-5", "gen-100"]]];
export function Play() {
	const [rival, setRival] = useState("iii-direct"), [first, setFirst] = useState(true), [thoughtsOn, setThoughtsOn] = useState(false), [explain, setExplain] = useState(false);
	const [asked, setAsked] = useState<string[]>([]), [open, setOpen] = useState<string | null>(null), [should, setShould] = useState(false);
	const seats: [Seat, Seat] = first ? ["human", rival] : [rival, "human"], match = useMatch({ seats, running: true });
	const { board, line, at, thoughts, live, ready, latest, restart, play } = match, tints = colours(seats), zero = first ? 1 : 0, over = ended(line), winner = replay(line).line.length ? seats[(line.length - 1) % 2] : null;
	const begin = (who: string, start: boolean) => { setRival(who); setFirst(start); setExplain(false); setAsked([]); setOpen(null); setShould(false); restart(); };
	const mine = Boolean(ready && !ready.over && match.mover === "human");
	// In a replay the question is about the board before your move, so that is the board to show.
	const past = over && explain && should && at > 0 && seats[(at - 1) % 2] === "human", before = line.slice(0, Math.max(0, at - 1));
	const { advice, error: unadvised } = useAdvice(past ? before : mine && open === line ? line : null);
	const askZero = () => { setOpen(line); setAsked((all) => (all.includes(line) ? all : [...all, line])); };
	const helped = asked.length && winner === "human" ? ` You asked Zero ${asked.length === 1 ? "once" : asked.length === 2 ? "twice" : `${asked.length} times`}.` : "";
	let shown = live ?? undefined;
	for (let p = at - 1; !shown && p >= 0; p--) if (p % 2 === zero) shown = thoughts[p];
	return (
		<div className="z-play">
			<div className="z-stage">
				{past ? <Board cells={replay(before).cells} colours={tints} last={before ? landed(replay(before).cells, Number(before[before.length - 1])) : undefined} {...marks(advice)} label={`The board before move ${at}`} /> : <Board cells={board?.cells ?? Array(42).fill(0)} colours={tints} line={board?.line} last={board && at ? landed(board.cells, Number(line[at - 1])) : undefined} legal={board?.legal} lean={thoughtsOn && live ? lean(live) : undefined} best={thoughtsOn ? live?.best : undefined} tint={tints[zero]} onPlay={mine ? play : undefined} {...marks(advice)} />}
				<p className="z-status" aria-live="polite">{past ? `Before your move ${Math.ceil(at / 2)}.` : over && !latest ? `After move ${at} of ${line.length}.` : over ? (winner === "human" ? `You beat ${nameOf(rival)}.${helped}` : winner ? `${nameOf(rival)} wins.` : "A draw.") : mine ? "Your move." : `${nameOf(rival)} is thinking.`}</p>
				{mine && open === line && <Advised advice={advice} />}
				<div className="z-row">
					{!over && <button type="button" className="z-button z-primary" disabled={!mine || open === line} onClick={askZero}>Ask Zero</button>}
					<button type="button" className="z-button" onClick={() => begin(rival, first)}>New game</button>
					<button type="button" className="z-button" onClick={() => begin(rival, !first)}>{first ? "Let Zero start" : "Start yourself"}</button>
					{over && <button type="button" className="z-button z-primary" onClick={() => { setExplain(true); match.setAt(line.length); }}>Explain this game</button>}
					{!latest && !explain && <button type="button" className="z-button" onClick={() => match.setAt(line.length)}>Back to the end</button>}
				</div>
				<Failed why={match.error || unadvised} />
			</div>
			<div className="z-side">
				{over && explain && line ? <Review match={match} seats={seats} tints={tints} should={should} setShould={setShould} advice={advice} /> : <>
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
