import assert from "node:assert/strict";
import test from "node:test";
import { target, toHtml } from "../src/lib/guide";
import { ANSWERS } from "../src/data/answers";
import { CHAPTERS } from "../src/data/chapters";
import { GROUPS, OPERATIONS } from "../src/data/operations";
import { refusal } from "../src/data/runs";
import { existsSync, readFileSync } from "node:fs";
import { load } from "../src/lib/sudoku";
import { load as loadGames } from "../src/lib/games";
import { load as loadStories } from "../src/lib/stories";
import { BLOCK, CLOSE, DRAWN, MAZE, wall, wayOut } from "../src/data/games";
import { put, PUZZLE, RIGHT, SPOT, WRONG } from "../src/data/sudoku";
import { VERSION } from "../src/data/version";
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

test("the Sudoku page's story is what the engine really does", async () => {
	assert.match(readFileSync("playground/sudoku/Cargo.toml", "utf8"), new RegExp(`version = "=${VERSION}"`));
	const play = await load(readFileSync("public/sudoku.wasm"));
	const filled = (board: string) => {
		const reply = play(board);
		assert("cells" in reply);
		return { ran: reply.ran, digits: reply.cells.filter((c) => c.digit).length };
	};
	assert.equal([...PUZZLE].filter((d) => d !== "0").length + 2, filled(PUZZLE).digits);
	assert.equal(filled(put(PUZZLE, SPOT, RIGHT)).digits, 81);
	assert.deepEqual(filled(PUZZLE), { ran: 0, digits: 26 });
	assert.deepEqual(play(put(PUZZLE, SPOT, WRONG)), { clash: "nowhere", digit: 7, node: 117 });
	assert.deepEqual(filled(PUZZLE), { ran: 0, digits: 26 });
});

test("every picture in a guide follows a heading that is there", () => {
	const figures = readFileSync("src/components/GuideFigures.tsx", "utf8").split("export const FIGURES")[1];
	let slug = "", seen = 0;
	for (const line of figures.split("\n")) {
		const guide = line.match(/^\t"?([a-z0-9-]+)"?: \{$/), heading = line.match(/^\t\t"?([a-z0-9-]+)"?: </);
		if (guide) slug = guide[1];
		if (!heading) continue;
		const d = DOCS.find((x) => x.slug === slug)!;
		const headings = [...d.markdown.matchAll(/^#+ (.+)$/gm)].map((m) => anchor(m[1].replaceAll("`", "")));
		assert(headings.includes(heading[1]), slug + ": " + heading[1]);
		seen++;
	}
	assert(seen >= 35, String(seen));
});

test("the playground's stories are what the engine really does", async () => {
	assert.match(readFileSync("playground/games/Cargo.toml", "utf8"), new RegExp(`version = "=${VERSION}"`));
	const { add, maze } = await loadGames(readFileSync("public/games.wasm"));
	add(7, 0);
	assert.equal(add(7, 1).ran.length, 10);
	assert.deepEqual(add(7, 0).ran, []);
	const out = (walls: string) => wayOut(maze(walls).steps).length - 1;
	const once = wall(MAZE, BLOCK, true);
	assert.deepEqual([out(MAZE), out(once), out(wall(once, CLOSE, true))], [16, 26, -1]);
	assert.equal(maze(MAZE).ran, 0);
});

test("switching off a part of the small model runs only what follows", async () => {
	assert.match(readFileSync("playground/stories/Cargo.toml", "utf8"), new RegExp(`version = "=${VERSION}"`));
	const { starts } = JSON.parse(readFileSync("src/data/tinystories.json", "utf8"));
	const read = await loadStories(readFileSync("public/stories.wasm"), readFileSync("public/tinystories.bin"));
	const before = read(starts[0].tokens, []);
	const off = read(starts[0].tokens, [9]);
	assert.deepEqual(off.ran, [9, 10, 11, 12, 13, 14, 15, 16, 17]);
	const back = read(starts[0].tokens, []);
	assert.deepEqual([back.ran, back.guesses], [[], before.guesses]);
});

test("the gates that are drawn are the gates that run", async () => {
	const { add } = await loadGames(readFileSync("public/games.wasm"));
	assert.equal(DRAWN.length, 17);
	for (let n = 0; n < 256; n++) {
		const a = n & 15, b = n >> 4, on = new Map<number, boolean>();
		for (let i = 0; i < 4; i++) on.set(i + 1, Boolean((a >> i) & 1)).set(i + 5, Boolean((b >> i) & 1));
		for (const [id, kind, [x, y]] of DRAWN) {
			const p = on.get(x), q = on.get(y);
			assert.ok(p !== undefined && q !== undefined);
			on.set(id, kind === "XOR" ? p !== q : kind === "AND" ? p && q : p || q);
		}
		assert.deepEqual(add(a, b).on.sort(), DRAWN.map((g) => g[0]).filter((id) => on.get(id)).sort());
	}
});

test("the Rust page shows the program that ran, on this version", () => {
	const { code } = JSON.parse(readFileSync("src/data/program.json", "utf8"));
	assert.equal(code, readFileSync("playground/start/src/main.rs", "utf8"));
	assert.match(readFileSync("playground/start/Cargo.toml", "utf8"), new RegExp(`version = "=${VERSION}"`));
});
