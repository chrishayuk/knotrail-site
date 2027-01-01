import assert from "node:assert/strict";
import { test } from "node:test";
import four from "../src/data/zero/championship4.json";
import data from "../src/data/zero/training.json";
import { type Ask, answer, cellsOf, fits, landing } from "../src/lib/zero/asks";

const turn = (cells: number[]) => cells.filter((c) => c === 1).length - cells.filter((c) => c === 2).length;
test("each pattern fits the move that the page shows it on, and no other", () => {
	for (const p of data.patterns) assert.deepEqual([0, 1, 2, 3, 4, 5, 6].filter((c) => fits(cellsOf(p.cells), c, p.asks as Ask[])), [p.column], p.id);
	const of = (id: string) => { const p = data.patterns.find((q) => q.id === id)!, cells = cellsOf(p.cells), at = landing(cells, p.column); return [0, 7, 14].map((up) => (at + up < 42 ? answer(cells, at + up) : 0)); };
	assert.ok(of("win")[0] & 1); assert.equal(of("block")[0], 2);
	assert.ok(of("careless")[1] & 2); assert.equal(of("careless")[0], 0);
	assert.equal(of("stacked")[1], 1); assert.ok(of("stacked")[2] & 1);
});
test("lessons are boards that can happen, and say what the page says of them", () => {
	assert.equal(data.lessons.length, 10);
	for (const l of data.lessons) {
		const cells = cellsOf(l.cells), best = l.share.indexOf(Math.max(...l.share));
		assert.ok([0, -1].includes(turn(cells)));
		cells.forEach((c, i) => assert.ok(!c || i < 7 || cells[i - 7], "a piece that floats"));
		assert.ok(Math.abs(l.share.reduce((a, b) => a + b) - 1) < 0.005);
		assert.ok(l.says[0] !== best && l.says[3] === best);
	}
});
test("the curve ends at the registered match, and every version was kept", () => {
	const last = data.steps[data.steps.length - 1];
	assert.deepEqual(last.score.slice(1), four.repeat[0].score.map((v) => Number(v.toFixed(2))));
	assert.equal(data.steps.filter((s) => s.beat).length, 16);
	assert.ok(data.steps.every((s) => s.beat === null || s.beat > 50));
	assert.equal(data.depth.reduce((a, b) => a + b), last.patterns);
	assert.ok(data.depth[2] + data.depth[3] > last.patterns / 2);
});
