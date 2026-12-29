import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { FOUND, TRAPS } from "../src/data/zero/tactic";
import { opened, LINES } from "../src/lib/zero/rule";
import { games, replay } from "../src/lib/zero/replay";
import { tactic } from "../src/lib/zero/tactic";
import { third } from "../src/lib/zero/third";

const program = () => tactic(readFileSync("public/zero/tactic/tactic.wasm"));

test("the graph chooses what the published Zero III chooses, with the tactic and without", async () => {
	const ask = await program(), choose = await third(readFileSync("public/zero/iii/zero-iii.wasm"));
	const roots = new Set<string>(TRAPS.map((t) => t.moves));
	for (const { moves } of games(readFileSync("public/zero/iii/games-direct.txt", "utf8"), true).slice(0, 40)) { for (let n = 0; n < moves.length; n++) roots.add(moves.slice(0, n)); }
	assert.ok(roots.size > 500);
	for (const moves of roots) {
		const now = ask("look " + (moves || "-"));
		assert.ok(now.same, moves);
		assert.deepEqual([now.before, now.after], [choose("filter", moves), choose("direct", moves)], moves);
		const drawn = opened(replay(moves).cells, (1 + (moves.length % 2)) as 1 | 2), key = (cells: number[]) => [...cells].sort((a, b) => a - b).join();
		for (const o of drawn) {
			assert.deepEqual(now.columns[o.column].cells, [...o.cells].sort((a, b) => a - b), moves);
			assert.deepEqual(now.columns[o.column].lines.map((l) => key(l.cells)).sort(), o.threats.map((t) => key(t.line)).sort(), moves);
		}
	}
});
test("each part that the tactic needs brings it down, and each part comes back", async () => {
	const ask = await program();
	for (const { moves, needs, name } of TRAPS) {
		const whole = ask("look " + moves);
		assert.notEqual(whole.before, whole.after, name);
		assert.equal(whole.ran, whole.operations);
		assert.deepEqual([...new Set(whole.columns[whole.after].lines.map((l) => l.pattern))].sort(), needs, name);
		for (const part of [0, 1, 2]) {
			const out = ask("switch " + part);
			assert.equal(out.after, needs.includes(part) ? whole.before : whole.after, name + part);
			assert.ok(out.ran > 0 && out.ran < whole.ran);
			assert.equal(ask("switch " + part).after, whole.after);
		}
		assert.deepEqual([ask("switch tactic").after, ask("switch tactic").after], [whole.before, whole.after]);
	}
});
test("the shapes on the page are the patterns of the graph", () => {
	assert.equal(LINES.length, 69);
	assert.deepEqual(FOUND.map((f) => f.cells.map(([x, y]) => 2n ** BigInt(8 * y + x)).reduce((a, b) => a + b).toString(16)), ["f", "1010101", "8040201"]);
});