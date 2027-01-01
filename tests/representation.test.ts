import assert from "node:assert/strict";
import test from "node:test";
import evidence from "@/app/learn/representation/evidence.json";

test("Each intervention has a legal history and an independent geometric witness", () => {
	const win = (a: Set<string>) =>
		[...a].some((p) => {
			const [x, y] = p.split(",").map(Number);
			return [
				[1, 0],
				[0, 1],
				[1, 1],
				[1, -1],
			].some(([dx, dy]) => [1, 2, 3].every((k) => a.has([x + k * dx, y + k * dy].join(","))));
		});
	assert.equal(evidence.rules.length, 13);
	assert.equal(new Set(evidence.rules.map((r) => [r.axis, r.slot].join())).size, 13);
	for (const rule of evidence.rules) {
		assert.equal(rule.tests.length, 3);
		assert.equal(rule.cases.length, 3);
		assert.equal(rule.larger.length, 2);
		for (const [i, c] of [...rule.cases, rule.witness, ...rule.larger].entries()) {
			const [w, h] = i === 4 ? [8, 7] : i === 5 ? [9, 6] : [7, 6];
			const heights = Array(w).fill(0),
				sides = [new Set<string>(), new Set<string>()];
			assert.equal(c.path.length % 2, 0);
			Array.from(c.path, Number).forEach((k, j) => {
				assert.ok(k >= 0 && k < w && heights[k] < h);
				sides[j % 2].add([k, heights[k]++].join(","));
				assert.equal(win(sides[j % 2]), false);
			});
			assert.ok(heights[c.x] === c.y && c.y < h);
			rule.tests.forEach(([dx, dy, side], j) => {
				assert.equal(side, 1);
				assert.equal(sides[0].has([c.x + dx, c.y + dy].join(",")), i !== j);
			});
			if (i === 3)
				assert.equal(
					evidence.rules.some(
						(r) =>
							r.placements.some(([a, b]) => a === c.x && b === c.y) &&
							r.tests.every(([u, v]) => sides[0].has([c.x + u, c.y + v].join(","))),
					),
					rule.witness.absolute,
				);
			assert.equal(win(sides[0].add([c.x, c.y].join(","))), i >= 3);
		}
	}
});
