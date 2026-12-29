import championship2 from "../src/data/zero/championship2.json";
import { createPlayer } from "../public/zero/iii/zero-iii.mjs";
import assert from "node:assert/strict";
import test from "node:test";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import build from "../src/data/zero/build.json";
import cases from "../src/data/zero/cases.json";
import championship from "../src/data/zero/championship.json";
import { CONTENDERS } from "../src/data/zero/players";
import { games, OPENING, replay } from "../src/lib/zero/replay";
import { MemoryFiles, wasi } from "../src/lib/files";

const ROOT = "public/zero";
async function start() {
	let zero: any;
	const imports = { wasi_snapshot_preview1: wasi(new MemoryFiles(), { memory: () => zero.memory } as object) } as any;
	zero = (await WebAssembly.instantiate(readFileSync(ROOT + "/zero.wasm"), imports)).instance.exports;
	zero._initialize?.();
	return (head: string, body: Uint8Array = new Uint8Array()) => {
		const text = Buffer.concat([Buffer.from(head + "\n"), body]), at = zero.input(text.length);
		new Uint8Array(zero.memory.buffer, at, text.length).set(text);
		const length = zero.play(), said = JSON.parse(Buffer.from(new Uint8Array(zero.memory.buffer, zero.output(), length)).toString());
		assert.equal(said.error, undefined, head + ": " + said.error);
		return said;
	};
}
const files = (dir: string): string[] => readdirSync(dir).flatMap((n) => { const at = join(dir, n); return statSync(at).isDirectory() ? files(at) : [at]; });

test("Zero's files are the ones that were built and noted", () => {
	const made = Object.fromEntries(files(ROOT).map((f) => [f.slice(ROOT.length + 1), createHash("sha256").update(readFileSync(f)).digest("hex")]));
	assert.deepEqual(made, build.files);
});
test("removing computation 176 loses 18 wins and restores 3, in the program the page runs", async () => {
	const ask = await start();
	ask("load s", readFileSync(ROOT + "/players/studied.txt"));
	const changed = cases.removals.filter((c) => c.on !== c.off);
	for (const c of cases.removals) assert.deepEqual([ask(`prove s - ${c.at} 400000`).status, ask(`prove s p176 ${c.at} 400000`).status], [c.on, c.off]);
	assert.deepEqual([changed.filter((c) => c.on === "W").length, changed.filter((c) => c.on === "F").length], [18, 3]);
});
test("Knotrail computes the same bits in the page, for a player with and without a move policy", async () => {
	const ask = await start();
	for (const [name, off] of [["direct", "p12"], ["guided", "v3"], ["studied", "p176"]]) {
		ask("load " + name, readFileSync(`${ROOT}/players/${name}.txt`));
		for (const gone of ["-", off]) {
			const said = ask(`knot ${name} ${gone} 3324`);
			assert.ok(said.same && said.ran > 0 && /^[0-9a-f]{64}$/.test(said.provenance), name);
		}
	}
});
for (const [dir, scores] of [["championship", championship], ["iii", championship2]] as const) test(dir + " games agree with the record and the table", () => {
	const openings = readFileSync(ROOT + "/" + dir + "/openings.txt", "utf8").trim().split("\n");
	for (const m of scores) {
		const all = games(readFileSync(`${ROOT}/${dir}/games-${m.id}.txt`, "utf8"), m.id === "direct"), pairs: number[] = Array(m.games / 2).fill(0), first = [0, 0];
		assert.deepEqual(all.map((g) => g.index), Array.from({ length: m.games }, (_, i) => i));
		for (const g of all) {
			const { line } = replay(g.moves), winner = line.length ? (g.moves.length - 1) % 2 : -1;
			assert.equal(g.result, winner < 0 ? "drew" : winner === g.zero ? "won" : "lost");
			assert.ok(line.length || g.moves.length === 42);
			assert.equal(replay(g.moves.slice(0, -1)).line.length, 0);
			assert.equal(g.moves.slice(0, OPENING), openings[g.index >> 1]);
			assert.equal(g.spent.length, m.id === "direct" ? 0 : g.moves.length - OPENING);
			const points = winner < 0 ? 0.5 : Number(winner === g.zero);
			pairs[g.index >> 1] += points / 2; first[g.zero] += (200 * points) / m.games;
		}
		const tally = (r: string) => all.filter((g) => g.result === r).length, mean = pairs.reduce((a, b) => a + b) / pairs.length;
		const half = 1.96 * Math.sqrt(pairs.reduce((s, p) => s + (p - mean) ** 2, 0) / (pairs.length - 1) / pairs.length);
		assert.deepEqual([tally("won"), tally("drew"), tally("lost")], [m.wins, m.draws, m.losses]);
		assert.deepEqual(m.pairs, [pairs.filter((p) => p > 0.5).length, pairs.filter((p) => p === 0.5).length, pairs.filter((p) => p < 0.5).length]);
		for (const [now, then] of [[mean * 100, m.score], [(mean - half) * 100, m.low], [(mean + half) * 100, m.high], [first[0], m.first], [first[1], m.second]]) assert.ok(Math.abs(now - then) < 0.001, `${m.id}: ${now} and ${then}`);
	}
});
test("everybody at the table makes a legal move, and Generation 0 takes the first column", async () => {
	const ask = await start();
	const player = await createPlayer(readFileSync(ROOT + "/iii/zero-iii.wasm"));
	for (const { id, mind, sims } of CONTENDERS) {
		if (id.startsWith("iii-")) {
			const best = player(id.slice(4), "33");
			assert.ok(best >= 0 && best < 7, id);
			continue;
		}
		if (mind.file !== "playouts") ask((mind.file.endsWith(".net") ? "net " : "load ") + mind.file, readFileSync("public" + mind.file));
		if (mind.direct && !mind.file.endsWith(".net")) {
			const best = ask(`direct ${mind.file} - 33`).best;
			assert.ok(best >= 0 && best < 7);
			if (id === "gen-0") assert.equal(best, 0);
			continue;
		}
		ask(`think x ${mind.file} - 33 1`);
		const said = ask(`step x ${sims ?? 1} 60000 0`);
		assert.ok(said.best >= 0 && said.best < 7 && said.simulations === (sims ?? 1), id);
	}
});

test("the added rule defeats each of seven replies from the witness", async () => {
	const play = await createPlayer(readFileSync(ROOT + "/iii/zero-iii.wasm"));
	const line = "13402631126055463";
	assert.equal(play("filter", line), 4);
	assert.equal(play("direct", line), 3);
	for (let i = 0; i < 7; i++) {
		const next = line + "3" + i;
		assert.equal(replay(next).line.length, 0);
		assert.ok(replay(next + play("direct", next)).line.length >= 4);
	}
});
