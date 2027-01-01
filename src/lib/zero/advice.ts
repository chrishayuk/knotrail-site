/** Why a move is a good idea, as far as the board can show it. Zero picks the column. These reasons are checked on the board and never come from the player. */
import { LINES } from "./rule";

export type Side = 1 | 2;
export type Kind = "win" | "block" | "double" | "forced" | "threat" | "safe" | "quiet" | "lost" | "missed" | "careless";
/** links are the lines to draw, targets the empty cells where they would be finished. */
export type Reason = { kind: Kind; text: string; links: number[][]; targets: number[] };
type Finish = { column: number; cell: number; lines: number[][] };

const ALL = [0, 1, 2, 3, 4, 5, 6], other = (who: Side): Side => (who === 1 ? 2 : 1);
export const lands = (cells: number[], column: number) => { let c = column; while (c < 42 && cells[c]) c += 7; return c < 42 ? c : -1; };
const put = (cells: number[], cell: number, who: Side) => cells.map((v, i) => (i === cell ? who : v));
/** The columns where this side would complete four with one stone. */
export const finishes = (cells: number[], who: Side): Finish[] => ALL.flatMap((column) => {
	const cell = lands(cells, column), lines = cell < 0 ? [] : LINES.filter((l) => l.includes(cell) && l.every((c) => c === cell || cells[c] === who));
	return lines.length ? [{ column, cell, lines }] : [];
});
const list = (columns: number[], word = "and") => { const n = columns.map((c) => c + 1); return n.length < 2 ? String(n[0]) : `${n.slice(0, -1).join(", ")} ${word} ${n[n.length - 1]}`; };
const named = (columns: number[], word?: string) => `column${columns.length > 1 ? "s" : ""} ${list(columns, word)}`;
const drawn = (all: Finish[]) => ({ links: all.flatMap((f) => f.lines), targets: all.map((f) => f.cell) });

export function explain(cells: number[], turn: Side, column: number): Reason {
	const rival = other(turn), cell = lands(cells, column), after = put(cells, cell, turn);
	const mine = finishes(cells, turn), theirs = finishes(cells, rival), won = mine.find((f) => f.column === column);
	if (won) return { kind: "win", text: "It wins.", links: won.lines, targets: [] };
	if (mine.length) return { kind: "missed", text: `But look at ${named(mine.map((f) => f.column), "or")}: that wins at once. I missed it.`, ...drawn(mine) };
	const open = finishes(after, rival), blocked = theirs.find((f) => f.column === column);
	if (open.length) {
		const safe = ALL.filter((c) => { const at = lands(cells, c); return at >= 0 && !finishes(put(cells, at, turn), rival).length; });
		if (!safe.length) return { kind: "lost", text: blocked ? "They have more than one way to win. This stops only one." : "They can win next, whatever is played here.", ...drawn(open) };
		return { kind: "careless", text: `But check ${named(open.map((f) => f.column), "and")} first: they could win there next. I missed that.`, ...drawn(open) };
	}
	const next = finishes(after, turn), also = next.length > 1 ? ` It also leaves two ways to win.` : "";
	if (blocked) return { kind: "block", text: `They win there next if you don't.${also}`, links: blocked.lines, targets: [] };
	if (next.length > 1) return { kind: "double", text: `It leaves ${next.length === 2 ? "two" : next.length} ways to win, in ${named(next.map((f) => f.column))}. They can block only one.`, ...drawn(next) };
	if (next.length === 1) {
		const then = finishes(put(after, next[0].cell, rival), turn);
		if (then.length) return { kind: "forced", text: `They have to block in column ${next[0].column + 1}. Then you win ${then.length === 1 && then[0].column === next[0].column ? "right above it" : `in ${named(then.map((f) => f.column), "or")}`}.`, ...drawn([...next, ...then]) };
		return { kind: "threat", text: `It threatens to win in column ${next[0].column + 1}, so they have to answer.`, ...drawn(next) };
	}
	const gifts = ALL.filter((c) => { const at = lands(cells, c); return c !== column && at >= 0 && finishes(put(cells, at, turn), rival).length; });
	if (gifts.length) return { kind: "safe", text: `Stay out of ${named(gifts)}: that would let them win next.`, links: [], targets: [] };
	return { kind: "quiet", text: "There is no quick win or threat here.", links: [], targets: [] };
}
