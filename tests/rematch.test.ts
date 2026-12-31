import test from "node:test";
import assert from "node:assert/strict";
import { checks, clocks } from "../src/data/zero/rematch.json";
import { match } from "../src/data/zero/editions";

test("the native ladder preserves both players, clocks and paired comparisons", () => {
	assert.deepEqual(
		clocks.map((c) => c.ms),
		[100, 250, 500, 1000],
	);
	assert.deepEqual(
		clocks.map((c) => [c.guided.score[0].toFixed(2), c.uct.score[0].toFixed(2)]),
		[
			["47.07", "41.41"],
			["50.00", "41.75"],
			["52.98", "44.04"],
			["53.91", "44.68"],
		],
	);
	for (const c of clocks) {
		for (const {
			wdl: [w, d, l],
			cpu,
			score: [p, low, high],
		} of [c.guided, c.uct]) {
			assert.equal(w + d + l, 1024);
			assert.equal(p, (100 * (w + d / 2)) / 1024);
			assert.ok(low < p && high > p && cpu.every((t) => Math.abs(t - c.ms) < 0.02));
		}
		assert.equal(c.difference[0], c.guided.score[0] - c.uct.score[0]);
		assert.ok(Math.abs(c.python.score[0] - match("ii", String(c.ms)).score) < 0.00001);
	}
	const endpoint = clocks[3];
	assert.deepEqual(endpoint.guided.wdl, [509, 86, 429]);
	assert.deepEqual(
		endpoint.guided.score.map((n) => n.toFixed(2)),
		["53.91", "51.93", "55.89"],
	);
	assert.deepEqual(
		endpoint.difference.map((n) => n.toFixed(2)),
		["9.23", "6.37", "12.09"],
	);
	assert.deepEqual(
		checks.map(([a, b]) => (a / b).toFixed(2)),
		["4.89", "5.86"],
	);
});
