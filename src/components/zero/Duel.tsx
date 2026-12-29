"use client";
import { opened } from "@/lib/zero/rule";
import { replay } from "@/lib/zero/replay";
import { WITNESS } from "@/data/zero/witness";
import { Board } from "./Board";
import { columns, Failed, Panel } from "./Parts";
import { useDuel } from "./useDuel";

const TINTS: [string, string] = ["var(--z-human)", "var(--z-amber)"], COLUMNS = [0, 1, 2, 3, 4, 5, 6];
const START = opened(replay(WITNESS).cells, 2);
/** What the first move opened, while it can still be seen on the board. */
export const first = (done: string) => (done ? START.find((o) => o.column === Number(done[0])) ?? null : null);
/** Which of the seven defences have been met, and by what. */
export function Defences({ tried, onPick }: { tried: Record<number, number>; onPick?: (c: number) => void }) {
	return <ol className="z-defences" aria-label="Defences tried">{COLUMNS.map((c) => { const met = tried[c] !== undefined, text = <><b>{c + 1}</b><small>{met ? `lost to ${tried[c] + 1}` : "not tried"}</small></>; return <li key={c} data-met={met || undefined}>{onPick ? <button type="button" onClick={() => onPick(c)} aria-label={`Defend in column ${c + 1}. ${met ? `Tried: Zero won in column ${tried[c] + 1}.` : "Not tried."}`}>{text}</button> : <span>{text}</span>}</li>; })}</ol>;
}
export function Duel() {
	const duel = useDuel(), { after, done, board, won, over, yours, tried, recorded } = duel, start = first(done), met = Object.keys(tried).length;
	const fresh = done.length === 1 && start, status = won === "you" ? (recorded || done === "433022" ? "The defender wins. The earlier player let it happen." : "You beat it.") : won === "zero" ? "Zero wins." : over ? "A draw." : yours ? (after ? "Your move. Any column." : recorded ? "The recorded defence is playing." : "Your move. This one can be beaten.") : "Zero is choosing.";
	return (
		<div className="z-play">
			<div className="z-stage">
				<Board cells={board.cells} colours={TINTS} line={board.line} last={board.last} legal={duel.legal} links={after && fresh ? fresh.threats.map((t) => ({ cells: t.line })) : []} targets={after && fresh ? fresh.cells : []} onPlay={yours && !recorded ? duel.play : undefined} label="Zero, in amber, against you" />
				<p className="z-status" aria-live="polite">{status}</p>
				<div className="z-row">
					<button type="button" className="z-button" onClick={duel.reset}>Back to the same position</button>
					{!after && <button type="button" className="z-button" disabled={recorded} onClick={duel.replayDefeat}>Replay its recorded defeat</button>}
					{won && !after && <button type="button" className="z-button z-primary" onClick={() => duel.seat(true)}>Give the computation back</button>}
				</div>
				<Failed why={duel.error} />
			</div>
			<div className="z-side">
				<Panel title="Which Zero sits here?">
					<div className="z-choices" role="radiogroup" aria-label="Player">
						<button type="button" role="radio" aria-checked={!after} onClick={() => duel.seat(false)}><b>The earlier player</b><span>It knows the winning shapes and has three learned rules for using them. It does not count finishing cells.</span></button>
						<button type="button" role="radio" aria-checked={after} onClick={() => duel.seat(true)}><b>With the new computation</b><span>The same player. It also prefers a move that leaves two different cells to finish in.</span></button>
					</div>
					{done && <p className="z-dim">Since the position: {columns(done)}. Zero moved first.</p>}
				</Panel>
				<Panel title={met === 7 ? "All seven defences fail" : "Every defence there is"} note="Seven columns are open, so there are seven defences. A win against all of them is a guarantee, and not only a good result.">
					<Defences tried={tried} onPick={after ? (c) => { if (done.length === 1 && yours) duel.play(c); } : undefined} />
					<p aria-live="polite">{!after ? "Sit the new player down to try them." : met === 7 ? "Whatever you do, it finishes in the cell you left open." : over ? "Go back to the same position and try another." : `${met} of 7 tried.`}</p>
				</Panel>
				<Panel title="What is live here">
					<p>Zero&apos;s moves are computed in your browser as you play, by the players that were measured, and neither searches. Only the defender&apos;s moves in the replay come from the record.</p>
				</Panel>
			</div>
		</div>
	);
}
