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
