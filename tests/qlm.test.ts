import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { bytes, reach, weigh, type Unit } from "../src/lib/qlm";
import examples from "../src/lib/qlm/pieces.json";
import history from "../src/lib/qlm/snapshots.json";
import graph from "../src/lib/qlm/measured.json";

test("The two pinned encoders reconstruct both examples and agree on the byte offsets", () => {
	assert.deepEqual(
		examples.map((s) => s.piece_count),
		[18, 1, 14, 3],
	);
	for (const sample of examples) {
		assert.equal(sample.decoded, sample.text);
		assert.equal(sample.pieces.length, sample.piece_count);
		assert.equal(sample.pieces.at(-1)?.end, bytes(sample.text).length);
	}
	assert.equal(bytes("café").length, 5);
	const words: Unit[] = [
		["a", 0, 1, 0, true],
		["b", 2, 3, 1, true],
		["cat", 4, 7, 2, true],
	];
	assert.equal(reach(words, 2), 3);
	assert.equal(
		reach(
			[
				["c", 4, 5, 2, true],
				["a", 5, 6, 2, true],
				["t", 6, 7, 2, true],
			],
			2,
		),
		1,
	);
});

test("Every decision at the six stops agrees with the qualification rule", () => {
	assert.deepEqual(
		history.snapshots.map((r) => r.stories),
		[1, 10, 100, 1000, 10000, 100000],
	);
	for (const r of history.snapshots) {
		assert.deepEqual(
			r.candidates.map((c) => c.span),
			history.keys,
		);
		for (const c of r.candidates) {
			const keep = (c.train ?? 0) >= 4 && (c.checks ?? 0) >= 2 && (c.gain ?? 0) > 1;
			assert.equal(c.contributes, keep);
			assert.equal(c.decision, keep ? "contributing" : c.train === null ? "absent" : "recorded");
		}
	}
	assert.equal(history.snapshots.find((r) => r.candidates.find((c) => c.span === "ly")?.contributes)?.stories, 10000);
});
test("The recorded synthetic withdrawal restores the entire distribution", () => {
	const { intervention: i, invention, audit, spans } = graph.result;
	assert.equal(i.before.length, 257);
	assert.notDeepEqual(i.before, i.withdrawn);
	assert.deepEqual(i.before, i.restored);
	assert.notEqual(i.withdrawn_pin, i.restored_pin);
	assert.equal(audit.matched.improved, 8);
	assert.equal(audit.matched.degraded, 2);
	assert.equal(invention.generated, false);
	assert.equal(invention.generation.text, "happy bird.");
	for (const span of spans) assert.equal(graph.result.text.slice(span.start, span.end), span.form);
});
test("Dax matches recorded interventions, abstains with no support and permits ties", () => {
	const facts = ["animal", "milk", "basket", "whiskers"];
	assert.equal(weigh(facts).mouse, 0.7);
	assert.equal(weigh(["animal", "water", "kennel", "fur"]).mouse, 2 / 9);
	assert.equal(weigh(["", "", "", ""]).mouse, null);
	assert.equal(weigh(["animal", "", "", ""]).mouse, 0.5);
	[5 / 6, 0.625, 0.75, 0.625].forEach((p, i) => assert.equal(weigh(facts.map((x, j) => (i === j ? "" : x))).mouse, p));
});

import guide from "../src/lib/qlm/guide.json";

test("Workbench recordings keep spelling identity separate from occurrence, ranking and generation", () => {
	const [first, second] = guide.words.words;
	assert.equal(first.identity, second.identity);
	assert.deepEqual([first.start, first.end, second.start, second.end], [0, 5, 6, 11]);
	assert.deepEqual(guide.words.bytes, Array.from(new TextEncoder().encode(guide.words.text)));
	const spans = guide.spans.spans.filter((s) => s.evidence.contributes);
	assert.ok(["un", "nh"].every((f) => spans.some((s) => s.form === f)));
	const x = guide.spans.intervention;
	assert.equal(x.before.length, 257);
	assert.notDeepEqual(x.before, x.withdrawn);
	assert.deepEqual(x.before, x.restored);
	const best = guide.next.proposals.toSorted((a, b) => b.probability - a.probability)[0];
	assert.equal(best.form, "girl");
	assert.equal((best.probability * 100).toFixed(3), "76.363");
	const y = guide.invent.invention;
	assert.deepEqual([y.proposed, y.generated, y.generation.text], [false, false, "happy bird."]);
	assert.ok(history.snapshots.at(-1)?.pin.startsWith("96b71136"));
});

import changes from "../src/lib/qlm/interventions.json";
import records from "../src/lib/qlm/lesson.json";
import { download, workbench, installCommand } from "../src/lib/qlm";

test("All contributing pieces have a full recorded restoration", () => {
	const forms = new Set(guide.spans.spans.filter((s) => s.evidence.contributes).map((s) => s.form));
	assert.deepEqual(new Set(Object.keys(changes)), forms);
	for (const change of Object.values(changes)) {
		assert.equal(change.before.length, 257);
		assert.equal(change.withdrawn.length, 257);
		assert.deepEqual(change.before, change.restored);
	}
});
test("Foundation lesson generations can be followed for all ten steps", () => {
	for (const prompt of ["Jo has a", "Ada has a", "Ben has a", "Eve has a", "Dax has a", "a"]) {
		let s = prompt;
		for (let i = 0; i < 10; i++) {
			const step = records[s as keyof typeof records];
			assert.ok(step);
			assert.equal(step.continuation.split(" ")[0], step.top[0][0]);
			s += " " + step.continuation.split(" ")[0];
			assert.ok(Object.hasOwn(records, s));
		}
	}
});
test("The Mac link names the released QLM Workbench and its matching asset", () => {
	assert.equal(workbench, "https://github.com/chrishayuk/qlm/releases/tag/workbench-v0.2.0");
	assert.equal(installCommand, "curl -fsSL https://github.com/chrishayuk/qlm/releases/download/workbench-v0.2.0/install.sh | bash");
	assert.equal(download, workbench.replace("/tag/", "/download/") + "/QLM-Workbench-0.2.0-macos-arm64.zip");
});

test("The shuffle control counts each recorded candidate once per fit and excludes the intact lesson", () => {
	const rows = readFileSync("public/qlm/shuffled-lesson.csv", "utf8").trim().split("\n").slice(1)
		.map(line => line.split(",").map(Number));
	assert.deepEqual(rows.shift(), [0, 4470, 4069, 361, 4037, 329]);
	assert.equal(rows.length, 64);
	let recorded = 0, passed = 0;
	rows.forEach(([seed, size, n, k, longer, longerPassed], i) => {
		assert.equal(seed, i + 1);
		assert.equal(size, 4470);
		assert.ok(k > 0 && k <= n && longer <= n && longerPassed <= Math.min(k, longer));
		recorded += n;
		passed += k;
	});
	assert.deepEqual([passed, recorded, (100 * passed / recorded).toFixed(2)], [1290, 25312, "5.10"]);
});
