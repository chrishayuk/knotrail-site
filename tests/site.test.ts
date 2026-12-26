import assert from "node:assert/strict";
import test from "node:test";
import { target, toHtml } from "../src/components/Guide";
import { ANSWERS } from "../src/data/answers";
import { CHAPTERS } from "../src/data/chapters";
import { GROUPS, OPERATIONS } from "../src/data/operations";
import { refusal } from "../src/data/runs";
import { existsSync } from "node:fs";
import { affected, BLOCKS, GLIMMER, LAYERS, RUN, WIRES } from "../src/data/glimmer";
import { PLAIN } from "../src/data/plain";
import tutorials from "../src/data/tutorials.json";
import { COMMANDS } from "../src/data/walkthrough";
import { anchor, DOCS, section, SHELVES } from "../src/data/docs";

test("every guide is on a shelf, and every link between guides lands on a heading", () => {
	assert.deepEqual(SHELVES.flatMap((s) => s.docs.map(([d]) => d)).sort(), DOCS.map((d) => d.slug).sort());
	const ids = new Map(DOCS.map((d) => [d.slug, new Set([...toHtml(d, d.markdown).matchAll(/<h\d id="([^"]+)"/g)].map((m) => m[1]))]));
	for (const d of DOCS) for (const [, href] of d.markdown.replace(/```[\s\S]*?```/g, "").matchAll(/\]\(([^)]+)\)/g)) {
		const to = target(d, href);
		const [path, hash] = to.startsWith("#") ? ["/docs/" + d.slug, to.slice(1)] : to.split("#");
		if (path.startsWith("/docs/") && hash) assert.ok(ids.get(path.slice(6))?.has(hash), d.path + " → " + href);
	}
});

test("every quoted passage exists", () => {
	for (const a of ANSWERS) { const q = section(...a.clause); assert.ok(q.text, a.slug); assert.ok(q.href.endsWith(anchor(q.heading))); }
	assert.equal(new Set(ANSWERS.map((a) => a.slug)).size, ANSWERS.length);
	for (const c of CHAPTERS) assert.ok(c.answer.split(" ").length <= 100, c.slug + " answer is too long to lift");
});

test("a refusal shown on a page is a refusal, even when the command first succeeded", () => {
	assert.equal(refusal("publish", "grid.db", "grid.ktr", "genesis"), "knotrail: Graph(Stale)");
});

test("every operation has a group on the page, and every group has an operation", () => {
	assert.deepEqual([...new Set(OPERATIONS.map((o) => o.group))].sort(), GROUPS.map((g) => g.id).sort());
	assert.equal(new Set(OPERATIONS.map((o) => o.slug)).size, OPERATIONS.length);
});

test("every guide has a plain introduction, every command is explained, every tutorial has its files", () => {
	assert.deepEqual(Object.keys(PLAIN).sort(), DOCS.map((d) => d.slug).sort());
	const named = [...DOCS.find((d) => d.slug === "cli")!.markdown.matchAll(/^\| `(\w+) FILE|^\| `(\w+) DATABASE/gm)].map((m) => m[1] ?? m[2]);
	assert.deepEqual([...COMMANDS.map((c) => c.name)].sort(), named.sort());
	for (const t of tutorials) for (const ext of ["mp4", "webp"]) assert.ok(existsSync(`public/tutorials/${t.slug}.${ext}`), t.slug + "." + ext);
});

test("the map of Glimmer gives the counts that Knotrail gave for the same graph", () => {
	assert.deepEqual([GLIMMER.length, WIRES, BLOCKS, GLIMMER.filter((s) => s.simpler).length], [1334, 1645, 731, 104]);
	for (const [from, count] of [[1, 1334], [333, 1002], [667, 668], [1008, 325], [1330, 5], [1334, 1]]) assert.equal(affected(from).size, count, "from " + from);
	assert.deepEqual([RUN.ran, RUN.again, RUN.undo], [1334, affected(RUN.at).size, 0]);
	for (let l = 1; l <= LAYERS; l++) assert.equal(GLIMMER.filter((s) => s.layer === l && s.simpler).length, 2);
});
