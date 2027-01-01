import { LINES } from "./rule";

/** One question of a pattern: a cell so many above the move, and the answers that fit. 0 is that nobody would complete four there, 1 the side to move, 2 the other side, 3 both. */
export type Ask = { up: number; yes: number[] };
export const cellsOf = (text: string) => [...text].map(Number);
export const landing = (cells: number[], column: number) => [0, 1, 2, 3, 4, 5].map((y) => y * 7 + column).find((c) => !cells[c]) ?? -1;
/** The lines that a piece of this side would complete in this cell. */
export const completes = (cells: number[], cell: number, side: number) => cells[cell] ? [] : LINES.filter((l) => l.includes(cell) && l.every((c) => c === cell || cells[c] === side));
export const answer = (cells: number[], cell: number) => (completes(cells, cell, 1).length ? 1 : 0) + (completes(cells, cell, 2).length ? 2 : 0);
/** Whether every question of a pattern is answered yes for a move. */
export const fits = (cells: number[], column: number, asks: Ask[]) => {
	const at = landing(cells, column);
	return at >= 0 && asks.every((a) => at + 7 * a.up < 42 && a.yes.includes(answer(cells, at + 7 * a.up)));
};
