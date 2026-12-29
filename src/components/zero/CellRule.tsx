"use client";
import { useEffect, useMemo, useState } from "react";
import { choose } from "@/lib/zero/engine";
import { asked, opened } from "@/lib/zero/rule";
import { OPENED, WITNESS } from "@/data/zero/witness";
import { replay } from "@/lib/zero/replay";
import { Board } from "./Board";
import { More } from "./More";
import { Failed } from "./Parts";

const PLACES = [
	{ name: "The trap it learned", moves: WITNESS, column: 3 },
	{ name: "Why not count lines?", moves: OPENED, column: 2 },
];
const some = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`;
/** Two ways of counting a threat, on positions of the experiment, or on any other. */
export function CellRule({ free = false }: { free?: boolean }) {
	const [moves, setMoves] = useState(WITNESS), [column, setColumn] = useState<number | null>(3), [block, setBlock] = useState<number | null>(null);
	const [picks, setPicks] = useState<{ moves: string; before: number; after: number } | null>(null), [error, setError] = useState("");
	const board = useMemo(() => replay(moves), [moves]), over = board.line.length > 0 || moves.length === 42, turn = (1 + (moves.length % 2)) as 1 | 2, all = useMemo(() => (over ? [] : opened(board.cells, turn)), [board, turn, over]);
	const now = all.find((o) => o.column === column) ?? null, tints: [string, string] = turn === 1 ? ["var(--z-amber)", "var(--z-rival)"] : ["var(--z-rival)", "var(--z-amber)"];
	useEffect(() => {
		let on = true;
		if (over) return;
		Promise.all([choose("filter", moves), choose("direct", moves)]).then(([a, b]) => { if (!on) return; setPicks({ moves, before: a.column, after: b.column }); }, (e) => on && setError(e.message));
		return () => { on = false; };
	}, [moves, over]);
	const cells = [...board.cells];
	if (now) cells[now.cell] = turn;
	if (block !== null) cells[block] = 3 - turn;
	const left = now?.threats.filter((t) => t.finish !== block) ?? [], ends = now?.cells.filter((c) => c !== block) ?? [], wants = asked(all), said = picks?.moves === moves ? picks : null;
	const look = (c: number | null) => { setColumn(c); setBlock(null); }, open = (m: string, c: number | null) => { setMoves(m); look(c); };
	const choices: [who: string, column: number][] = !said ? [] : [...(moves === OPENED ? [["Two lines, one cell", 2] as [string, number]] : []), ...(said.before === said.after ? [["Both players choose", said.after] as [string, number]] : [["The earlier player", said.before], ["With the new computation", said.after]] as [string, number][])];
	// One sentence for the state of the board, so that nothing beside it can disagree.
	const says = over ? "This game is over." : !now ? "Choose a column for Zero." : block !== null
		? (ends.length ? `Blocked. Zero still finishes in column ${(ends[0] % 7) + 1}.` : now.threats.length > 1 ? "One stone stopped both lines." : "Blocked. One stone was enough.")
		: now.cells.length > 1 ? "Two ways to win. You can block one." : now.threats.length > 1 ? "Two lines, but both need the same cell." : now.cells.length ? "One way to win. Block it." : "This opens nothing yet.";
	return (
		<div className="z-play">
			<div className="z-stage">
				<Board cells={cells} colours={tints} line={board.line} ring={now ? [now.cell] : []} links={now?.threats.map((t) => ({ cells: t.line, broken: t.finish === block }))} targets={ends} legal={all.map((o) => o.column)} onPlay={over ? undefined : (c) => look(c)} label={now ? `Zero plays column ${now.column + 1}. ${some(now.threats.length, "line")} would need one more stone, in ${some(now.cells.length, "cell")}.` : "A position. Choose a column to see what a stone there opens."} />
				<p className="z-status" aria-live="polite">{says}</p>
				<div className="z-row">
					{now && block === null && now.cells.map((c) => <button key={c} type="button" className="z-button z-primary" onClick={() => setBlock(c)}>Block column {(c % 7) + 1}</button>)}
					{block !== null && <button type="button" className="z-button" onClick={() => setBlock(null)}>Take the block away</button>}
					{free && now && block === null && <button type="button" className="z-button" onClick={() => open(moves + now.column, null)}>Play this move for real</button>}
					{free && moves && <button type="button" className="z-button" onClick={() => open(moves.slice(0, -1), null)}>Take a move back</button>}
				</div>
				<Failed why={error} />
			</div>
			<div className="z-side">
				<div className="z-tabs" role="group" aria-label="Position">{PLACES.map((p) => <button key={p.moves} type="button" aria-pressed={p.moves === moves} onClick={() => open(p.moves, p.column)}>{p.name}</button>)}{free && <button type="button" onClick={() => open("", null)}>Empty board</button>}</div>
				<section className="z-panel">
					<h2>{moves === OPENED ? "Two lines are not two chances" : "Where should Zero play?"}</h2>
					<div className="z-choices" role="group" aria-label="Moves to compare">{choices.map(([who, c]) => <button key={who} type="button" aria-pressed={c === column} onClick={() => look(c)}><b>{who}: column {c + 1}</b><span>{some(all.find((o) => o.column === c)?.cells.length ?? 0, "cell")} to finish in</span></button>)}</div>
					<p className="z-note">{moves === OPENED ? "Counting lines says that column 3 makes two threats. Block them and see. Zero learned to count the cells." : wants.length ? "Zero prefers a move that leaves two different cells to finish in. It built that from the winning patterns it had found." : "No column leaves two cells to finish in, so the computation is silent here."}</p>
				</section>
				<More title="Inspect the computation">
					<div className="z-scroll"><table className="z-table z-tight"><thead><tr><th scope="col">Column</th><th scope="col">Lines</th><th scope="col">Cells</th><th scope="col">Rule</th></tr></thead><tbody>{all.map((o) => <tr key={o.column} data-on={o.column === column || undefined}><td><button type="button" onClick={() => look(o.column)}>{o.column + 1}</button></td><td>{o.threats.length}</td><td>{o.cells.length}</td><td>{o.cells.length >= 2 ? <b className="z-won">prefer</b> : "–"}</td></tr>)}</tbody></table></div>
					<p className="z-note">Worked out in this page from the three patterns. A line counts here if two of its cells are Zero&apos;s and the other two can be played at once. The two players are the compiled Zero III, without search. The earlier one is the same program with this computation left out.</p>
				</More>
			</div>
		</div>
	);
}
