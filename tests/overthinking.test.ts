import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createPlayer } from "../public/zero/iii/zero-iii.mjs";
import { changes, limit, opening, snapshot } from "../src/lib/zero/overthinking";

test("one root visit per simulation after initial expansion", () => {
	assert.equal(opening, "103");
	assert.equal(limit, 10000);
	let previous = Array(7).fill(0);
	for (let n = 1; n <= limit; n++) {
		const { move, visits } = snapshot(n);
		assert.equal(visits[move - 1], Math.max(...visits));
		assert.equal(visits.reduce((a,b) => a+b), n-1);
		assert.ok(visits.every((v,i) => v >= previous[i]));
		previous = visits;
	}
	assert.deepEqual(snapshot(282).visits.slice(2,4), [106,106]);
	assert.deepEqual(snapshot(8338).visits.slice(2,4), [3334,3335]);
	assert.throws(() => snapshot(0));
	assert.throws(() => snapshot(limit + 1));
});

test("Championship II WebAssembly reproduces the two switches", async () => {
	assert.deepEqual(changes, [[1,4],[282,3],[8338,4]]);
	const play = await createPlayer(readFileSync("public/zero/iii/zero-iii.wasm"));
	for (const n of [1,2,100,281,282,283,1000,8337,8338,8339,10000]) {
		assert.equal(snapshot(n).move, play("guided",opening,n)+1, String(n));
	}
});
