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

test("the figures under what got worse are the guide's", () => {
	const guide = doc("compute").markdown, small = doc("performance").markdown;
	const pages = ["new", "file-format"].map((p) => readFileSync(`src/app/${p}/page.tsx`, "utf8")).join("");
	for (const [said, there] of [["7 to 14 seconds and 446 MB", "| 7 to 14 s |"], ["446 MB", "| 446 |"], ["2.8 MB", "| 2.8 |"], ["184 seconds", "| 184 s (43 to 341) | 0.37 s |"], ["0.11", "| 0.11 s |"], ["828 MB", "828 MB against 150"], ["8.4", "took 8.4 MB after 2,000 ticks"], ["318 MB", "read 47 MB after 200 ticks and 318 MB after 2,000"], ["4.23 GB", "wrote 4.23 GB without a limit, where v0.8.0 wrote 87.9 MB. With a limit of 3 MB it wrote 23 MB"]]) {
		assert.ok(pages.includes(said), said);
		assert.ok(guide.includes(there), there);
	}
	assert.match(pages, /After 20,000 small commits, one more cost 4\.6 million instructions, against 1\.3/);
	assert.match(small, /\| 20,000 \|[^|]+\| 1\.3 \| 4\.6 \|/);
});
