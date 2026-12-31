import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { VERSION } from "@/data/version";
import { CARDS, KNOWN, known, LESSONS, load, MOST, QUALITIES, has, right, words, type Topic } from "@/lib/lessons";

const run = load(readFileSync("public/lessons.wasm"));

test("the Learn page's story is what Knotrail Learn really finds", async () => {
	const manifest = readFileSync("playground/lessons/Cargo.toml", "utf8"), teach = await run;
	assert.ok(manifest.includes(`version = "=${VERSION}"`) && /^knotrail-learn = "=0\.1\.0"$/m.test(manifest));
	const tried = (topic: Topic, budget: number) => { const p = teach(topic, budget); return [p.control, p.withheld].map((t) => [t.steps[0].result.tried, Boolean(t.steps[0].result.rule)]); };
	assert.deepEqual(tried("related", LESSONS.related.budget), [[16, true], [40, false]]);
	assert.deepEqual(tried("unrelated", LESSONS.unrelated.budget), [[52, false], [49, true]]);
	assert.deepEqual(tried("related", MOST), [[16, true], [61, true]]);
	assert.deepEqual(tried("unrelated", MOST), [[57, true], [49, true]]);
	assert.equal(words(teach("related", 40).control.steps[0].result.rule!), "The old rule, or big");
});

test("at every limit both learners start equal, keep the old rule, and are run twice", async () => {
	const teach = await run;
	for (const topic of ["related", "unrelated"] as Topic[]) for (let budget = 5; budget <= MOST; budget++) {
		const p = teach(topic, budget);
		assert.ok(p.control_replay_exact && p.withheld_replay_exact);
		assert.deepEqual({ ...p.control.ready, eligible: false }, p.withheld.ready);
		for (const t of [p.control, p.withheld]) {
			assert.equal(right(t.end, "known"), CARDS);
			const { rule } = t.steps[0].result;
			assert.equal(right(t.end, "new"), rule ? CARDS : null);
			if (!rule) continue;
			// The rule in words has to take the cards that the page shows for the lesson.
			const takes = (id: number, card: number) => (id === KNOWN ? known(card) : has(card, id - 1));
			for (let c = 0; c < CARDS; c++) assert.equal(rule.steps.reduce((all, [join, id]) => (join === "Both" ? all && takes(id, c) : all || takes(id, c)), takes(rule.first, c)), LESSONS[topic].yes(c));
		}
	}
	assert.equal(QUALITIES.length, 8);
});

test("the first program on the page is the one that ran", () => {
	const { code } = JSON.parse(readFileSync("src/data/learn-program.json", "utf8"));
	assert.equal(code, readFileSync("playground/lessons/examples/first.rs", "utf8"));
});
