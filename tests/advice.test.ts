import assert from "node:assert/strict";
import test from "node:test";
import { explain, finishes, lands, type Side } from "../src/lib/zero/advice";
import { ended, replay } from "../src/lib/zero/replay";

const after = (cells: number[], column: number, who: Side) => cells.map((v, i) => (i === lands(cells, column) ? who : v));
const legal = (cells: number[]) => [0, 1, 2, 3, 4, 5, 6].filter((c) => lands(cells, c) >= 0);
/** Four in a row, without the table of lines. */
const four = (cells: number[], who: Side) => cells.some((_, i) => [[1, 0], [0, 1], [1, 1], [-1, 1]].some(([dx, dy]) => [0, 1, 2, 3].every((k) => { const x = (i % 7) + k * dx, y = Math.floor(i / 7) + k * dy; return x >= 0 && x < 7 && y < 6 && cells[7 * y + x] === who; })));
const wins = (cells: number[], who: Side) => legal(cells).filter((c) => four(after(cells, c, who), who));

test("every reason that Zero gives is true on the board", () => {
	let state = 7;
	const random = (n: number) => { state = (state * 48271) % 2147483647; return state % n; }, seen = new Map<string, number>();
	for (let game = 0; game < 1500; game++) {
		let cells: number[] = Array(42).fill(0);
		for (let ply = 0; ply < 42; ply++) {
			const me = ((ply % 2) + 1) as Side, you = (3 - me) as Side, columns = legal(cells);
			for (const c of columns) {
				const { kind, targets } = explain(cells, me, c), then = after(cells, c, me), theirs = wins(then, you), mine = wins(then, me);
				seen.set(kind, (seen.get(kind) ?? 0) + 1);
				assert.ok(targets.every((t) => !cells[t]));
				if (kind === "win") { assert.ok(four(then, me)); continue; }
				assert.ok(!four(then, me));
				assert.equal(kind === "missed", wins(cells, me).length > 0);
				if (kind === "missed") continue;
				assert.equal(kind === "lost" || kind === "careless", theirs.length > 0);
				if (kind === "lost") assert.ok(columns.every((d) => wins(after(cells, d, me), you).length));
				if (kind === "careless") assert.ok(columns.some((d) => !wins(after(cells, d, me), you).length));
				if (kind === "block") assert.ok(wins(cells, you).includes(c));
				if (kind === "double") assert.ok(mine.length > 1);
				if (kind === "forced") { assert.equal(mine.length, 1); const held = after(then, mine[0], you); assert.ok(!four(held, you) && wins(held, me).length); }
				if (kind === "threat") assert.equal(mine.length, 1);
				if (kind === "quiet") assert.ok(!wins(cells, you).length && !mine.length);
			}
			const move = columns[random(columns.length)];
			cells = after(cells, move, me);
			if (four(cells, me) || !legal(cells).length) break;
		}
	}
	for (const kind of ["win", "block", "double", "forced", "threat", "safe", "quiet", "lost", "missed", "careless"]) assert.ok((seen.get(kind) ?? 0) > 20, kind + " was not met often enough");
});
test("the reasons use the words of the page", () => {
	assert.match(explain(replay("010101").cells, 1, 0).text, /^It wins/);
	assert.match(explain(replay("0616").cells, 1, 2).text, /./);
	assert.deepEqual(finishes(replay("2536").cells, 1), []);
	const double = explain(replay("2636").cells, 1, 4);
	assert.equal(double.kind, "double");
	assert.equal(double.text, "It leaves two ways to win, in columns 2 and 6. They can block only one.");
});
test("a game stays over when an earlier moment of it is shown", () => {
	assert.equal(ended(""), false);
	assert.equal(ended("303132"), false);
	assert.equal(ended("3041526"), true);
	assert.equal(ended("3041526".slice(0, 6)), false);
});
