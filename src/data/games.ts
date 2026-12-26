/** Our own maze, nine squares a side, with 1 for a wall. The start is the first square and the way out the last. */
export const MAZE = "001110000001000000000110100110000100110010110000000000000110011001000100111000000";
/** Blocking this square makes the way out longer. Blocking the second as well closes it. */
export const BLOCK = 50, CLOSE = 20, SIDE = 9;
export const wall = (walls: string, at: number, up: boolean) => walls.slice(0, at) + (up ? 1 : 0) + walls.slice(at + 1);

/** The way out: from the start, always to a square that is one step nearer. */
export function wayOut(steps: number[]): number[] {
	const path: number[] = [];
	if (steps[0] < 0) return path;
	for (let at = 0; ; ) {
		path.push(at);
		if (steps[at] === 0) return path;
		const x = at % SIDE;
		const next = [at - SIDE, x > 0 ? at - 1 : -1, x < SIDE - 1 ? at + 1 : -1, at + SIDE].find((n) => n >= 0 && n < steps.length && steps[n] === steps[at] - 1);
		if (next === undefined) throw new Error("The steps do not lead out.");
		at = next;
	}
}

/** The same gates as playground/games/src/adder.rs: ID, kind, the two it reads, and where it is drawn. */
export const DRAWN = [0, 1, 2, 3].flatMap((b): [number, string, number[], number, number][] => {
	const at = 10 * b + 10, x = (3 - b) * 100, carry = b === 1 ? 11 : 10 * b + 4;
	const first: [number, string, number[], number, number][] = [[at, "XOR", [b + 1, b + 5], x + 74, 100], [at + 1, "AND", [b + 1, b + 5], x + 28, 100]];
	return b === 0 ? first : [...first, [at + 2, "XOR", [at, carry], x + 74, 190], [at + 3, "AND", [at, carry], x + 34, 190], [at + 4, "OR", [at + 1, at + 3], x + 18, 260]];
});
