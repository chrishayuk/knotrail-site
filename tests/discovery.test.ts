import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import first from "../src/data/zero/championship.json";
import records from "../src/data/zero/discovery.json";
import board from "../src/data/zero/board2.json";
import { EDITIONS } from "../src/data/zero/editions";
import { CONTENDERS } from "../src/data/zero/players";
import { ANSWERS, DEFEAT, OPENED, WITNESS } from "../src/data/zero/witness";
import { enough, Observations, random, read, unfinished, written } from "../src/lib/zero/miner";
import { games, replay } from "../src/lib/zero/replay";
import { asked, LINES, opened } from "../src/lib/zero/rule";
import { third } from "../src/lib/zero/third";

const player = third(readFileSync("public/zero/iii/zero-iii.wasm"));
const turn = (moves: string) => (1 + (moves.length % 2)) as 1 | 2;
const last = <T>(all: Generator<T>) => { let so!: T; for (so of all); return so; };

test("Zero III moves as the native program did, on the positions it was handed over with", async () => {
	const choose = await player, openings = readFileSync("public/zero/iii/openings.txt", "utf8").trim().split("\n");
	const native = JSON.parse(readFileSync("tests/fixtures/zero-iii.json", "utf8")) as Record<"direct" | "guided" | "champion" | "filter", string>;
	const positions = ["", WITNESS, OPENED, ...openings];
	for (const role of ["direct", "guided", "champion", "filter"] as const) assert.equal(positions.map((p) => choose(role, p)).join(""), native[role], role);
	assert.throws(() => choose("direct", "7")); assert.throws(() => choose("direct", "0000000")); assert.throws(() => choose("guided", "0101010")); assert.throws(() => choose("champion", "", 10001));
});
test("Zero III Direct plays its recorded championship games again, move for move", async () => {
	const choose = await player;
	for (const g of games(readFileSync("public/zero/iii/games-direct.txt", "utf8"), true)) for (let p = 6; p < g.moves.length; p++) if (p % 2 === g.zero) assert.equal(choose("direct", g.moves.slice(0, p)), Number(g.moves[p]), g.moves.slice(0, p));
});
test("the earlier player loses as recorded, and the later one beats all seven defences", async () => {
	const choose = await player;
	for (let i = 0; i < DEFEAT.length; i += 2) assert.equal(choose("filter", WITNESS + DEFEAT.slice(0, i)), Number(DEFEAT[i]));
	const lost = WITNESS + DEFEAT;
	assert.ok(replay(lost).line.length >= 4 && replay(lost.slice(0, -1)).line.length === 0 && turn(lost.slice(0, -1)) === 1, "the defender finishes it");
	assert.equal(choose("direct", WITNESS), 3);
	for (let c = 0; c < 7; c++) {
		const line = WITNESS + "3" + c;
		assert.equal(replay(line).line.length, 0);
		assert.equal(choose("direct", line), Number(ANSWERS[c]));
		const end = replay(line + ANSWERS[c]);
		assert.ok(end.line.length >= 4 && end.line.every((at) => end.cells[at] === 2), "defence " + c);
	}
});
test("the rule that the pages draw is the one that the player follows", async () => {
	const choose = await player;
	assert.equal(LINES.length, 69);
	let changed = 0;
	for (const g of games(readFileSync("public/zero/iii/games-1000.txt", "utf8"), false).slice(0, 300)) for (let p = 6; p < g.moves.length; p++) {
		const at = g.moves.slice(0, p), before = choose("filter", at), after = choose("direct", at), wants = asked(opened(replay(at).cells, turn(at)));
		if (before !== after) { changed++; assert.ok(wants.includes(after), at); }
		if (!wants.length) assert.equal(before, after, at);
	}
	assert.ok(changed > 0);
	const [shared, apart] = [2, 3].map((c) => opened(replay(OPENED).cells, 1).find((o) => o.column === c)!);
	assert.deepEqual([shared.threats.length, shared.cells.length], [2, 1]);
	assert.ok(apart.cells.length === 2);
	assert.deepEqual(opened(replay(WITNESS).cells, 2).find((o) => o.column === 3)!.cells.map((c) => c % 7).sort(), [2, 4]);
});
test("the search in the page has the recorded candidates, and finds what was found on seven games of eight", () => {
	const known: Record<string, string[]> = {};
	for (const r of records) known[r.id] = r.runs[r.runs.length - 1].shapes;
	for (const r of records) {
		const next = random(20), seen = new Observations(r.w, r.h, Array.from({ length: 512 }, () => unfinished(r, next))), so = last(seen.mine());
		assert.equal(so.total, r.candidates, r.id);
		assert.deepEqual(so.kept.map(written).sort(), r.k > 6 ? [] : [...known[r.id]].sort(), r.id);
	}
	assert.equal(enough(512), 52); assert.equal(enough(32), 32);
	assert.deepEqual(read("1020408"), [[3, 0], [2, 1], [1, 2], [0, 3]]);
});
test("Connect Seven stays out of reach in the record, and the others do not", () => {
	const [beyond, ...none] = records.filter((r) => r.k > 6), within = records.filter((r) => r.k <= 6);
	assert.equal(none.length, 0); assert.ok(beyond.runs.every((r) => !r.exact && !r.shapes.length)); assert.deepEqual([beyond.winning, beyond.wrong], [10, 10]);
	assert.equal(within.length, 7); assert.ok(within.every((r) => r.runs.filter((v) => v.games >= 512).every((v) => v.exact)));
	assert.deepEqual([within.reduce((n, r) => n + r.examined, 0), within.reduce((n, r) => n + r.wrong, 0)], [522351, 0]);
});
test("the first championship is as it was, and no teacher's player or training data is on the site", () => {
	assert.equal(EDITIONS.i.matches, first);
	assert.deepEqual([first[5].wins, first[5].draws, first[5].losses], [549, 88, 387]);
	assert.deepEqual(CONTENDERS.filter((c) => c.mind.role).map((c) => c.id), ["iii-direct", "iii-guided", "iii-champion"]);
	const names = (readdirSync("public/zero", { recursive: true }) as string[]).join("\n");
	assert.doesNotMatch(names, /privileged|teacher|\.train|\.games|\.visits|history/);
	assert.deepEqual(readdirSync("public/zero/generations").sort(), Array.from({ length: 101 }, (_, g) => `${g}.txt`).sort());
	assert.deepEqual(board.standings.slice(0, 3).map((s) => [s.id, s.pct.toFixed(2)]), [["iii-guided", "63.12"], ["iii-champion", "62.94"], ["mirror-ema", "62.75"]]);
});

test("moving a drawing around the grid leaves the evidence on the opening 512 boards unchanged", () => {
	const next = random(1), game = { w: 7, h: 6, k: 4, gravity: true };
	const seen = new Observations(7, 6, Array.from({ length: 512 }, () => unfinished(game, next)));
	for (const [cells, count] of [[[0, 1], 508], [[0, 1, 2], 350], [[0, 1, 3], 425], [[0, 1, 2, 3], 0]] as const) {
		const bottom = seen.test(cells.map((x) => [x, 0]));
		assert.equal(bottom.boards.length, count);
		assert.deepEqual(seen.test(cells.map((x) => [x + 2, 4])), bottom);
	}
});
