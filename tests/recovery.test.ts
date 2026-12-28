import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { RECOVERY, WHAT_HAPPENS } from "../src/data/recovery";
import { SCENARIOS } from "../src/data/scenarios.mjs";
import { STABILITY, STATUS } from "../src/data/status";
import { doc } from "../src/data/docs";

test("every scenario on the recovery page was recorded, and ends with the right answer or a refusal", () => {
	assert.deepEqual(Object.keys(RECOVERY.scenarios).sort(), Object.keys(SCENARIOS).sort());
	assert.deepEqual(WHAT_HAPPENS.map((s) => s.id), Object.keys(SCENARIOS));
	const { killed, missing, inconsistent, evidence } = RECOVERY.scenarios;
	for (const { answer } of [killed, missing, inconsistent]) assert.equal(answer.provenance, RECOVERY.right.provenance);
	assert.ok(killed.found >= killed.reported, "nothing that was reported as saved is lost");
	assert.equal(missing.found.here, 0);
	assert.ok(missing.answer.ran > 0 && inconsistent.answer.ran > 0, "lost results run again");
	assert.match(evidence.log, /Damaged/);
	assert.match(evidence.branch, /is damaged/);
	const order = (RECOVERY.scenarios as Record<string, unknown>).order as { audit: string; answer: { provenance: string } } | undefined;
	if (order) { assert.match(order.audit, /out of order/); assert.equal(order.answer.provenance, RECOVERY.right.provenance); }
	for (const scene of WHAT_HAPPENS) for (const frame of scene.frames) if (frame.reply) assert.ok(frame.reply.length < 260, "a reply on the page is short: " + frame.reply);
});

test("the promises about storage are in the words that were agreed, and the limits are the guides' own", () => {
	assert.equal(STABILITY.title + ". " + STABILITY.text, "Storage format stability. Knotrail is pre-1.0. The on-disk format may change between releases. Keep backups of important work and consult the migration guide before upgrading.");
	assert.deepEqual(STATUS.map((s) => s.standing), ["Available", "Available", "Available", "Available", "Experimental", "Pre-1.0, subject to change"]);
	for (const page of ["file-format", "from-0-8", "new"]) assert.match(readFileSync(`src/app/${page}/page.tsx`, "utf8"), /<Stability/, page);
	const guide = doc("ordered2").markdown;
	for (const words of ["Durability::System", "Repository::recover", "simulated loss of power"]) assert.ok(guide.toLowerCase().includes(words.toLowerCase()), words);
	assert.ok(doc("cli").markdown.includes("Saved sessions are not converted."), "sessions of v0.8 are not converted");
});
