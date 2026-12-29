/** The alignments that Zero found to be missing from every unfinished game, on the ordinary board. Cell 0 is bottom left, seven to a row. */
export const LINES: number[][] = [];
for (let cell = 0; cell < 42; cell++) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) {
	const x = (cell % 7) + 3 * dx, y = Math.floor(cell / 7) + 3 * dy;
	if (x >= 0 && x < 7 && y < 6) LINES.push([0, 1, 2, 3].map((j) => cell + j * (7 * dy + dx)));
}
export type Threat = { line: number[]; finish: number };
/** What a move into one column would open: alignments that lack one stone, and the cells where they would be finished. */
export type Opened = { column: number; cell: number; threats: Threat[]; cells: number[] };
/**
 * The computation that Zero III acquired, worked out for display. An alignment counts if two of its cells are the mover's and the other two can
 * both be played now. Playing one leaves the other as a finish. The rule prefers a move that leaves two different finishing cells.
 */
export function opened(cells: number[], turn: 1 | 2): Opened[] {
	const land = [0, 1, 2, 3, 4, 5, 6].map((c) => { while (c < 42 && cells[c]) c += 7; return c; });
	return land.flatMap((cell, column) => {
		if (cell >= 42) return [];
		const threats = LINES.flatMap((line) => {
			const empty = line.filter((c) => land.includes(c));
			return line.includes(cell) && empty.length === 2 && line.every((c) => empty.includes(c) || cells[c] === turn) ? [{ line, finish: empty[0] === cell ? empty[1] : empty[0] }] : [];
		});
		return [{ column, cell, threats, cells: [...new Set(threats.map((t) => t.finish))] }];
	});
}
/** The columns the rule asks for. If there are none, the earlier player decides alone. */
export const asked = (all: Opened[]) => all.filter((o) => o.cells.length >= 2).map((o) => o.column);
