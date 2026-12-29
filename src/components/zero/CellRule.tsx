"use client";
import { useEffect, useMemo, useState } from "react";
import { choose } from "@/lib/zero/engine";
import { asked, opened } from "@/lib/zero/rule";
import { OPENED, WITNESS } from "@/data/zero/witness";
import { replay } from "@/lib/zero/replay";
import { Board } from "./Board";
import { Failed, Panel } from "./Parts";

const PLACES = [
	{ name: "A single answer", moves: OPENED, column: 2 },
	{ name: "Two answers", moves: WITNESS, column: 3 },
];
const some = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`;
/** Two ways of counting a threat, on positions of the experiment, or on any other. */
export function CellRule({ free = false }: { free?: boolean }) {
	const [moves, setMoves] = useState(free ? WITNESS : OPENED), [column, setColumn] = useState<number | null>(free ? 3 : 2), [byCell, setByCell] = useState(free), [block, setBlock] = useState<number | null>(null);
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
	return (
		<div className="z-play">
			<div className="z-stage">
				<div className="z-tabs" role="group" aria-label="Position">{PLACES.map((p) => <button key={p.moves} type="button" aria-pressed={p.moves === moves && (free || p.column === column)} onClick={() => open(p.moves, p.column)}>{p.name}</button>)}{free && <button type="button" onClick={() => open("", null)}>Empty board</button>}</div>
				<Board cells={cells} colours={tints} line={board.line} ring={now ? [now.cell] : []} links={now?.threats.map((t) => ({ cells: t.line, broken: t.finish === block }))} targets={ends} legal={all.map((o) => o.column)} onPlay={over ? undefined : (c) => look(c)} label={now ? `Zero plays column ${now.column + 1}. ${some(now.threats.length, "line")} would need one more stone, in ${some(now.cells.length, "cell")}.` : "A position. Choose a column to see what a stone there opens."} />
				<p className="z-status" aria-live="polite">{over ? "This game is over." : !now ? "Choose a column for Zero." : block !== null ? (left.length ? "One answer is not enough." : "One answer stopped everything.") : now.cells.length ? `Zero could finish in ${now.cells.map((c) => "column " + ((c % 7) + 1)).join(" or ")}.` : "This opens nothing yet."}</p>
				<div className="z-row">
					{now && block === null && now.cells.map((c) => <button key={c} type="button" className="z-button" onClick={() => setBlock(c)}>Block column {(c % 7) + 1}</button>)}
					{block !== null && <button type="button" className="z-button" onClick={() => setBlock(null)}>Take the block away</button>}
					{free && now && block === null && <button type="button" className="z-button" onClick={() => open(moves + now.column, null)}>Play this move for real</button>}
					{free && moves && <button type="button" className="z-button" onClick={() => open(moves.slice(0, -1), null)}>Take a move back</button>}
				</div>
				<Failed why={error} />
			</div>
			<div className="z-side">
				<Panel title="How should it count?">
					<div className="z-tabs" role="group" aria-label="Way of counting"><button type="button" aria-pressed={!byCell} onClick={() => setByCell(false)}>Lines with one stone missing</button><button type="button" aria-pressed={byCell} onClick={() => setByCell(true)}>Different cells that finish one</button></div>
					<p className="z-score">{now ? (byCell ? ends.length : left.length) : "–"}</p>
					<p>{!now ? "Choose a column first." : !byCell ? (now.threats.length > 1 && now.cells.length === 1 ? "It looks like a double threat. Block the column under the board and see." : "Every line counts, also when two of them need the same cell.") : now.cells.length >= 2 ? "The other side can fill one of them. The other stays open." : now.cells.length === 1 && now.threats.length > 1 ? "Two lines, one cell. A single stone there stops both." : "Fewer than two, so the rule has nothing to say about this move."}</p>
				</Panel>
				<Panel title="Every column, both ways" note="Worked out in this page from the three shapes that Zero found. A line counts here if two of its cells are Zero's and the other two can be played at once.">
					<div className="z-scroll"><table className="z-table z-tight"><thead><tr><th scope="col">Column</th><th scope="col">Lines</th><th scope="col">Cells</th><th scope="col">Rule</th></tr></thead><tbody>{all.map((o) => <tr key={o.column} data-on={o.column === column || undefined}><td><button type="button" onClick={() => look(o.column)}>{o.column + 1}</button></td><td>{o.threats.length}</td><td>{o.cells.length}</td><td>{o.cells.length >= 2 ? <b className="z-won">prefer</b> : "–"}</td></tr>)}</tbody></table></div>
				</Panel>
				<Panel title="What the real players choose" note="The compiled Zero III answers here, without search. The earlier player is the same program with this one computation left out.">
					<dl className="z-compare">
						<div><dt>Without the computation</dt><dd>{said ? `Column ${said.before + 1}` : "–"}</dd></div>
						<div><dt>With it</dt><dd>{said ? `Column ${said.after + 1}` : "–"}</dd></div>
					</dl>
					{said && <p>{said.before !== said.after ? `The computation changes the move. It asked for column ${wants.map((c) => c + 1).join(" or ")}.` : wants.length ? "The computation agrees with what the earlier player saw anyway." : "No column has two finishing cells, so the computation is silent here."}</p>}
				</Panel>
			</div>
		</div>
	);
}
