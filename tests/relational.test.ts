import assert from "node:assert/strict";
import test from "node:test";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import recordings from "../src/lib/qlm/relational.json";

test("The nine readouts match the synthetic qlm-relational replay at 583f2d76", () => {
	const raw = readFileSync("src/lib/qlm/relational.json");
	assert.equal(Object.keys(recordings).length, 9);
	assert.equal(createHash("sha256").update(raw).digest("hex"), "d576db827bc61cadc83d3b3dc83540ce70260fe2490bbda6165378dadfded6a5");
});

test("Relational recordings cite active evidence and original sources within the same graph", () => {
	for (const run of Object.values(recordings)) {
		assert.match(run.pin, /^[0-9a-f]{64}$/);
		const active = run.facts.filter((f) => f.enabled);
		const relations = new Set(active.flatMap((f) => f.relations));
		const roots = new Set(active.map((f) => f.id));
		for (const candidate of run.candidates) {
			assert.ok(candidate.evidence.length > 0);
			assert.ok(candidate.evidence.every((id) => relations.has(id)));
			assert.ok(candidate.roots.every((id) => roots.has(id)));
		}
		if (run.candidates.length) assert.ok(Math.abs(run.candidates.reduce((n, c) => n + c.probability, 0) - 1) < 1e-10);
	}
});
test("Withdrawal, restoration and a second hop replay the native decisions", () => {
	const { dax, withdrawn, restored, short, transfer, similarity } = recordings;
	assert.equal(dax.selected, "mouse");
	assert.equal(withdrawn.reason, "unsupported");
	assert.deepEqual(restored.candidates, dax.candidates);
	assert.deepEqual(
		withdrawn.facts.filter((f) => !f.enabled).map((f) => f.text),
		["dax drinks milk"],
	);
	assert.equal(short.pin, transfer.pin);
	assert.equal(short.selected, null);
	assert.equal(transfer.selected, "mouse");
	assert.deepEqual(
		similarity.neighbours.map((n) => n.shared),
		[2, 2, 1],
	);
});
test("The same reports can yield a leader, a tie or an unknown source", () => {
	const { independent, witnesses, unknown } = recordings;
	for (const r of [witnesses, unknown])
		assert.deepEqual(
			r.facts.map((f) => f.text),
			independent.facts.map((f) => f.text),
		);
	assert.equal(independent.selected, "kite");
	assert.equal(independent.candidates[0].probability, 0.8);
	assert.equal(witnesses.reason, "tie");
	assert.equal(witnesses.candidates.find((c) => c.form === "kite")?.roots.length, 1);
	assert.equal(unknown.reason, "unknown");
	assert.equal(unknown.selected, null);
});
