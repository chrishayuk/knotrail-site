import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { bytes, reach, weigh, type Unit } from "../src/lib/qlm";
import examples from "../src/lib/qlm/pieces.json";
import history from "../src/lib/qlm/snapshots.json";
import graph from "../src/lib/qlm/measured.json";

test("The recorded encoders reconstruct their examples and agree on the byte offsets", () => {
	assert.deepEqual(
		examples.map((s) => s.piece_count),
		[18, 1, 14, 3, 14, 3, 2],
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
	assert.ok(history.snapshots.at(-1)?.pin.startsWith("9d55aafb"));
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

import variants from "../src/lib/qlm/variants.json";
import recorded from "../src/lib/qlm/sources.json";
import vocabulary from "../src/lib/qlm/vocabulary.json";
import { learn, split } from "../src/lib/qlm/bpe";
test("Every control word gets the same continuation, and only happy is written first", () => {
	for (const word of ["happy", "girl", "bird", "zog"] as const) {
		const y = variants[word];
		assert.deepEqual([y.word, y.generation.text, y.proposed, y.generated], [word, "happy bird.", false, word === "happy"]);
	}
});
test("Each of the five word sources changes the recorded prediction when withdrawn", () => {
	assert.deepEqual(
		recorded.sources.map((s) => s.name),
		["history-0", "history-1", "history-2", "history-3", "prompt"],
	);
	assert.deepEqual(recorded.original.proposals, guide.next.proposals.map(({ form, probability, sources }) => ({ form, probability, sources })));
	const girl = (rows: { form: string; probability: number }[]) => rows.find((p) => p.form === "girl")!.probability;
	assert.equal(girl(recorded.original.proposals).toFixed(4), "0.7636");
	for (const s of recorded.sources) assert.notEqual(s.withdrawn.bits, recorded.original.bits);
	assert.equal(girl(recorded.sources[3].withdrawn.proposals).toFixed(4), "0.6382");
	assert.equal(girl(recorded.sources[4].withdrawn.proposals).toFixed(4), "0.9186");
	assert.ok(recorded.sources[4].gain < 0 && recorded.sources[0].gain > recorded.sources[1].gain);
});
test("GPT-4o’s recorded pieces change when a space comes first", () => {
	const pieces = (text: string) => examples.find((s) => s.arm === "o200k" && s.text === text)!.pieces.map((p) => p.token);
	assert.deepEqual(pieces("unhappiness"), ["un", "h", "appiness"]);
	assert.deepEqual(pieces(" unhappiness"), ["▁unh", "appiness"]);
});
test("The small tokenizer finds un in unhappy and in found after twenty merges", () => {
	const text = vocabulary.lesson.join("\n");
	assert.deepEqual(learn(text, 1), [["h", "e", 18]]);
	const rules = learn(text, 20);
	assert.equal(rules.slice(0, 8).map(([a, b]) => a + b).join(" "), "he the le it lit litt little ir");
	const cut = (word: string) => split(word, rules).join(" ");
	assert.deepEqual(["happy", "unhappy", "unhappiness", "found", "flibberwock"].map(cut), ["happy", "un happy", "un happ in e s s", "f o un d", "f l i b b e r w o c k"]);
	assert.equal(learn(text, 400).length, 126);
});
test("Every merge glues a pair that no other pair outnumbers, and most are ties", () => {
	const text = vocabulary.lesson.join("\n");
	const words = text.toLowerCase().match(/[a-z]+/g)!;
	const rules = learn(text, 400);
	let ties = 0;
	rules.forEach(([left, right, seen], i) => {
		const counts = new Map<string, number>();
		for (const word of words) {
			const pieces = split(word, rules.slice(0, i));
			for (let j = 0; j + 1 < pieces.length; j++) counts.set(pieces[j] + " " + pieces[j + 1], (counts.get(pieces[j] + " " + pieces[j + 1]) ?? 0) + 1);
		}
		const top = Math.max(...counts.values());
		assert.equal(counts.get(left + " " + right), seen);
		assert.equal(seen, top);
		if ([...counts.values()].filter((n) => n === top).length > 1) ties++;
	});
	assert.equal(ties, 115);
});

