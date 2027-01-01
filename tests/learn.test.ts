import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { LEARN_ENGINE, LEARN_VERSION } from "@/data/version";
import { CARDS, KNOWN, known, LESSONS, load, MOST, QUALITIES, has, right, words, type Topic } from "@/lib/lessons";

const run = load(readFileSync("public/lessons.wasm"));

test("the Learn page's story is what Knotrail Learn really finds", async () => {
	const manifest = readFileSync("playground/lessons/Cargo.toml", "utf8"), teach = await run;
	assert.ok(manifest.includes(`version = "=${LEARN_ENGINE}"`) && manifest.includes(`\nknotrail-learn = "=${LEARN_VERSION}"\n`));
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

test("the kinds of learning quote the engine's own benchmark", async () => {
	const { KINDS, WORLDS, REPORT } = await import("../src/data/learn-kinds.ts");
	const r = Object.fromEntries(REPORT.worlds.map(world => [world.name, world.result])) as Record<string, any>;
	assert.deepEqual(WORLDS.map(([name]: string[]) => name.toUpperCase()), REPORT.worlds.map(world => world.name));
	const said = (name: string) => { const kind = KINDS.find(k => k.name === name)!; return `${kind.number} ${kind.saw}`; };
	const row = (name: string) => WORLDS.find(world => world[0] === name)![2];
	assert.match(said("Finding a rule"), new RegExp(`^${r.ACQUIRE.identified} of 4`));
	assert.equal(r.ACQUIRE.observations_per_rule, 2);
	assert.match(said("Building on it"), new RegExp(`^${r.REUSE.with_prior} try .* ${r.REUSE.without} without`));
	assert.match(said("Learning without forgetting"), new RegExp(`^${r.INTERFERE.degraded} lost .* ${r.INTERFERE.improved} were gained.*lost none`));
	assert.equal(r.RETAIN.degraded, 0);
	assert.equal(r.RECONSIDER.recovered, 1); assert.equal(r.RECONSIDER.retry.length, 2);
	assert.match(said("Remembering the right things"), new RegExp(`^${r.PRESERVE.by_source_errors} wrong of ${r.PRESERVE.futures} .* got ${r.PRESERVE.total_only_errors} wrong`));
	assert.match(said("Using it somewhere new"), new RegExp(`^${r.TRANSFER.unseen_nodes.toLocaleString("en-GB")}`));
	assert.match(row("Transfer"), new RegExp(`${r.TRANSFER.max_path} steps`));
	assert.match(row("Identity"), new RegExp(r.IDENTITY.change_one.join(" and ")));
	assert.equal(r.REPLAY.repeat_exact, true);
});
