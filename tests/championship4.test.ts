import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import data from "../src/data/zero/championship4.json";
import { replay } from "../src/lib/zero/replay";

const DIR = "public/zero/championship-iv/";
const lines = (file: string) => readFileSync(DIR + file, "utf8").trim().split("\n");

for (const [name, main] of [["official", data.official[0]], ["repeat", data.repeat[0]]] as const) test(`the ${name} match without search adds up from its games`, () => {
	const openings = lines(`openings-${name}.txt`), games = lines(`games-${name}.txt`), points: number[] = [], wdl = [0, 0, 0];
	assert.equal(games.length, 4096);
	games.forEach((row, i) => {
		const [seat, result, moves] = row.split(" "), { line, cells } = replay(moves);
		assert.equal(Number(seat), i % 2);
		assert.ok(moves.startsWith(openings[i >> 1]));
		const winner = line.length ? (moves.length - 1) % 2 : -1;
		if (winner < 0) assert.ok(cells.every(Boolean));
		assert.equal(replay(moves.slice(0, -1)).line.length, 0);
		assert.equal(Number(result), winner < 0 ? 0 : winner === Number(seat) ? 1 : -1);
		wdl[1 - Number(result)]++;
		points[i >> 1] = (points[i >> 1] ?? 0) + 25 * (Number(result) + 1);
	});
	const mean = points.reduce((a, b) => a + b) / points.length, half = 1.96 * Math.sqrt(points.reduce((s, p) => s + (p - mean) ** 2, 0) / (points.length - 1) / points.length);
	assert.deepEqual(main.wdl, wdl);
	assert.deepEqual(main.score.map((v) => v.toFixed(2)), [mean, mean - half, mean + half].map((v) => v.toFixed(2)));
	if (name === "repeat") return;
	const [seat, result, moves] = games[data.start].split(" ");
	assert.deepEqual([seat, result], ["1", "1"]);
	assert.ok(moves.length > 20);
});
test("the standings follow from the pairings", () => {
	assert.equal(data.field.length, 6);
	for (const [who, mean] of data.standings) {
		const all = data.field.flatMap((r) => (r.a === who ? [r.score[0]] : r.b === who ? [100 - r.score[0]] : []));
		assert.equal(all.length, 3);
		assert.ok(Math.abs(all.reduce((a, b) => a + b) / 3 - Number(mean)) < 0.011);
	}
});
