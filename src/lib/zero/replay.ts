/** One finished game of the championship, as its record has it. */
export type Game = { index: number; moves: string; /** From Zero's side. */ result: "won" | "drew" | "lost"; /** 0 if Zero moved first. */ zero: 0 | 1; /** For each move after the opening: simulations and microseconds of processor time. */ spent: [number, number][] };
export const OPENING = 6;
const NAME: Record<string, string> = { direct: "No search", "1000": "1 second" };
export const budget = (id: string) => NAME[id] ?? id + " ms";

/** The board after some moves. Cell 0 is bottom left. `line` is the four or more that won. */
export function replay(moves: string): { cells: number[]; last: number; line: number[] } {
	const cells: number[] = Array(42).fill(0);
	let last = -1;
	[...moves].forEach((c, i) => {
		last = Number(c);
		while (cells[last]) last += 7;
		if (!(last < 42)) throw new Error("column " + c + " is full");
		cells[last] = 1 + (i % 2);
	});
	const line = new Set<number>();
	if (last >= 0) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
		const run = [last];
		for (const s of [1, -1]) for (let x = (last % 7) + s * dx, y = Math.floor(last / 7) + s * dy; x >= 0 && x < 7 && y >= 0 && y < 6 && cells[y * 7 + x] === cells[last]; x += s * dx, y += s * dy) run.push(y * 7 + x);
		if (run.length >= 4) run.forEach((c) => line.add(c));
	}
	return { cells, last, line: [...line] };
}
/** A game can be over while an earlier moment of it is on the board. */
export const ended = (moves: string) => moves.length === 42 || replay(moves).line.length > 0;
const game = (index: number, moves: string, points: number, spent: [number, number][]): Game => ({ index, moves, spent, result: points === 0 ? "won" : points === 1 ? "drew" : "lost", zero: index % 2 ? 0 : 1 });
/** The record of one match. ARENA moves first in the even games, and its points are counted in halves. */
export function games(text: string, direct: boolean): Game[] {
	if (!direct) return text.trim().split("\n").map((row) => {
		const [, index, moves, points, ...spent] = row.split(" ");
		return game(Number(index), moves, Number(points), spent.map((s) => s.split("/").map(Number) as [number, number]));
	}).sort((a, b) => a.index - b.index);
	const [, , , , , , , points, ...lines] = text.trim().split(/\s+/);
	return lines.map((moves, i) => game(i, moves, Number(points[i]), []));
}
