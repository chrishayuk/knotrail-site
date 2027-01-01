import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import results from "../src/data/qsystems/results.json";
import { HIS, HIS_TREE, LISTING, PLACES } from "../src/data/qsystems/story";
import { load, MemoryFiles } from "../src/lib/files";
import { analogies, depth, dice, fit, type Grammar, innermost, lessons, plan, readTree, signature, standing, type Tree, writeTree } from "../src/lib/qsystems/learner";
import { doubt, Ground, holds, learn, learnWithout, read as readAll, request, without } from "../src/lib/qsystems/surface";
import { meaning, phases, read, run, sentence, walk } from "../src/lib/qsystems/machine";

const file = (name: string) => readFileSync("public/qsystems/" + name);
const SEED = lessons(file("seed.tsv").toString()), ASKED = lessons(file("queries.tsv").toString()), { roots, inner, leaves } = signature(SEED.map((l) => l.tree));
const CASES = Object.values(JSON.parse(file("cases.json").toString()) as Record<string, [string, number][]>).flat().map(([t, n]) => ({ tree: readTree(t), n }));
const FULL = fit(ASKED, leaves), { reads, writes } = phases(file("paraphrase.q").toString()), QSYS = new WebAssembly.Module(file("qsys.wasm"));
const equal = (a: Iterable<string>, b: Iterable<string>) => assert.deepEqual([...a].sort(), [...b].sort());
const surplus = (g: Grammar, t: Tree) => { const right = FULL.generate(t); return [...g.generate(t)].filter((s) => !right.has(s)).length; };

test("the files are the ones that the script noted", () => {
	assert.deepEqual(Object.fromEntries(readdirSync("public/qsystems").map((n) => [n, createHash("sha256").update(file(n)).digest("hex")])), results.files);
});
test("158 lessons give 60 rules, from 15 questions no deeper than two", () => {
	assert.deepEqual([SEED.length, ASKED.length, new Set(ASKED.map((l) => writeTree(l.tree))).size, FULL.size, FULL.proofs.size], [8, 150, 15, 60, 150]);
	assert.equal(Math.max(...[...SEED, ...ASKED].map((l) => depth(l.tree))), 2);
});
test("982 meanings it never met: as many sentences as the record says, and the weaker grammars invent as many", () => {
	const met = new Set([...SEED, ...ASKED].map((l) => writeTree(l.tree)));
	assert.equal(CASES.length, 982);
	assert.ok(CASES.every((c) => !met.has(writeTree(c.tree)) && FULL.generate(c.tree).size === c.n));
	assert.equal(CASES.reduce((n, c) => n + c.n, 0), 77976);
	// Only these lie deeper than any lesson. A page may not say it of all 982.
	assert.deepEqual([3, 4].map((d) => CASES.filter((c) => depth(c.tree) === d).length), [128, 128]);
	for (const [features, name] of [[1, "place"], [2, "order"]] as const) {
		const g = fit(ASKED, leaves, features);
		assert.deepEqual([g.size, CASES.reduce((n, c) => n + surplus(g, c.tree), 0)], [results.models[name].rules, results.models[name].extra]);
	}
});
test("both machines say the same of the sentence that Colmerauer printed, and it was in no lesson", async () => {
	const words = HIS.split(" "), tree = read(await run(QSYS, reads, sentence(words)))!, all = walk(await run(QSYS, writes, meaning(tree)));
	assert.deepEqual(FULL.analyse(words).map(writeTree), [tree]);
	equal(FULL.generate(readTree(tree)), all);
	assert.deepEqual([all.length, tree], [18, HIS_TREE]);
	assert.ok(![...SEED, ...ASKED].some((l) => writeTree(l.tree) === tree || l.words.join(" ") === HIS));
	assert.deepEqual([1, 2, 3].map((f) => surplus(fit(ASKED, leaves, f), readTree(tree))), [24, 6, 0]);
	for (const f of [1, 2, 3]) assert.deepEqual(fit(ASKED, leaves, f).analyse(words).map(writeTree), [tree]);
});
test("both machines agree, live, on meanings of every depth", async () => {
	for (let i = 0; i < CASES.length; i += 40) equal(FULL.generate(CASES[i].tree), walk(await run(QSYS, writes, meaning(writeTree(CASES[i].tree)))));
});
test("fifteen clauses give 9,565,938 sentences on 2,760 arrows", async () => {
	const clause = (d: number, tag = "PH"): string => `${tag}(V(CONSTATE),${d ? clause(d - 1) + "," + clause(d - 1) : "SN(BENOIT),SN(GAETANE)"})`;
	const p = await run(QSYS, writes, meaning(clause(3, "PI")));
	assert.deepEqual([p.sentences, p.kept.length, p.count], ["9565938", 2760, 2760]);
	assert.ok(walk(p, 50).every((s) => FULL.analyse(s.split(" ")).map(writeTree).join() === clause(3, "PI")));
});
test("from one verb it infers twelve rules for the others, and they are right", () => {
	const deep = CASES.filter((c) => depth(c.tree) > 2);
	for (const verb of inner) {
		const shown = ASKED.filter((l) => depth(l.tree) < 2 || innermost(l.tree) === verb[1][1]), g = fit(shown, leaves);
		assert.deepEqual([shown.length + SEED.length, g.size, analogies(g, verb, inner), g.size], [86, 48, 12, 60]);
		assert.ok(deep.every((c) => surplus(g, c.tree) === 0 && g.generate(c.tree).size === c.n), verb[1][1]);
	}
	assert.equal(roots.length, 3);
});
test("Knotrail suspends 324 answers without the first lesson, and has all 982 when it is back", async () => {
	assert.equal([...FULL.proofs.keys()].filter((i) => standing(FULL, new Set([i])).size === 60).length, results.harmless);
	const p = plan(FULL, CASES.map((c) => c.tree)), ask = await load(readFileSync("public/language.wasm"), new MemoryFiles()) as (s: string) => { looked: number; answers: (number | null)[]; same?: boolean };
	assert.equal(p.nodes.length, 17034);
	const count = (a: (number | null)[]) => [a.filter((n) => n === null).length, a.reduce<number>((n, x) => n + (x ?? 0), 0)];
	assert.deepEqual(count(ask("open " + JSON.stringify({ nodes: p.nodes, roots: p.roots })).answers), [0, 77976]);
	const left = standing(FULL, new Set([0])), gone = [...p.frames].filter(([r]) => !left.has(r)).map(([, id]) => id), without = ask("without " + gone.join(" "));
	assert.deepEqual([gone.length, count(without.answers), without.looked], [1, [324, 52416], results.execution[1].events]);
	assert.ok(ask("check").same);
	assert.deepEqual(count(ask("without ").answers), [0, 77976]);
	assert.ok(ask("check").same);
});
test("the listing on the page is the program that runs, and every learned rule has its place", () => {
	const program = reads.split("\n").filter((l) => l.trim() && !l.startsWith("**") && !l.startsWith("-INV-"));
	assert.deepEqual(LISTING.flatMap((l) => l.rules).map((r) => r.trimEnd()), program.map((l) => l.trimEnd()));
	assert.equal(program.length, 16);
	assert.deepEqual([...new Set(FULL.list().map((r) => JSON.stringify(r.context)))].sort(), PLACES.map((p) => p.context).sort());
});
test("the pages do not claim more than was shown", () => {
	const page = (n: string) => readFileSync(`src/app/qsystems/${n}page.tsx`, "utf8"), all = ["", "machine/", "questions/", "learning/", "speaking/", "evidence/", "limits/"].map(page).join("");
	assert.match(page("learning/"), /256 of them go three or four deep/);
	assert.match(page("limits/"), /The whole meaning of each sentence that it asks about/);
	assert.match(page(""), /That way of choosing was given to it/);
	assert.match(page("questions/"), /another run of the experiment, with 2,200 sentences/);
	assert.match(page("limits/"), /Nobody has proved that the two always agree/);
	assert.match(page(""), /No program of 1969 is known to survive/);
	assert.doesNotMatch(all, /always works|understands language|any sentence/i);
	assert.deepEqual(results.sample.map((s) => s.at.map((a) => a.right)), [[0, 0, 9, 54, 64], [0, 0, 7, 58, 64]]);
	assert.ok(existsSync("src/app/qsystems/present/page.tsx"));
});
const POOL = readAll(file("sentences.txt").toString()), { surface: SURFACE, bootstrap } = learn(POOL), teacher = async (w: string[]) => readTree(read(await run(QSYS, reads, sentence(w)))!);
const MEANINGS = (JSON.parse(file("meanings.json").toString()) as [string, number][]).map(([t, n]) => ({ tree: readTree(t), n }));
const after = async (ats: number[]) => new Ground(SURFACE, await Promise.all(ats.map(async (at) => ({ tree: await teacher(POOL[at]), words: POOL[at] }))));
test("from 1,400 sentences it finds the patterns, asks the three recorded questions, and says everything right", async () => {
	assert.deepEqual([POOL.length, bootstrap, SURFACE.size, SURFACE.names.size, SURFACE.families().length], [1400, 51, 60, 4, 9]);
	const asked = await request(SURFACE, POOL, teacher), g = new Ground(SURFACE, asked.map((a) => a.lesson));
	assert.deepEqual(asked.map((a) => [writeTree(a.lesson.tree), a.lesson.words.join(" ")]), results.open.labels);
	assert.deepEqual([1, 2, 3].map((n) => new Ground(SURFACE, asked.slice(0, n).map((a) => a.lesson)).settled.size), [3, 6, 9]);
	assert.deepEqual([MEANINGS.length, MEANINGS.reduce((n, m) => n + m.n, 0), Math.max(...MEANINGS.map((m) => depth(m.tree)))], [1174, 122904, 5]);
	for (const m of MEANINGS) { const ours = g.generate(m.tree), right = FULL.generate(m.tree); assert.ok(ours.size === m.n && right.size === m.n && [...ours].every((s) => right.has(s))); }
	// The deepest sentence it was shown has two others inside. His example is not among them, and nothing that means the same.
	const met = await Promise.all(POOL.map(teacher));
	assert.equal(Math.max(...met.map(depth)), 2);
	assert.deepEqual([1, 2, 3].map((n) => { const x = new Ground(SURFACE, asked.slice(0, n).map((a) => a.lesson)); return MEANINGS.filter((m) => x.generate(m.tree).size === m.n).length; }), results.hidden.sets);
	// Every choice of three, counted by what they settle.
	const names = [...g.settled], ways = [new Map([[0, 1]]), new Map<number, number>(), new Map<number, number>(), new Map<number, number>()];
	for (const [i, tree] of met.entries()) { const mask = [...new Ground(SURFACE, [{ tree, words: POOL[i] }]).settled].reduce((m, f) => m | (1 << names.indexOf(f)), 0); for (const k of [3, 2, 1]) for (const [had, n] of ways[k - 1]) ways[k].set(had | mask, (ways[k].get(had | mask) ?? 0) + n); }
	assert.deepEqual([[...ways[3].values()].reduce((a, b) => a + b), ways[3].get(511)], [results.hidden.choices, results.hidden.enough]);
	assert.deepEqual([results.hidden.choices, results.hidden.enough], [456353800, 53406]);
	const known = new Set(met.map(writeTree));
	assert.ok(!known.has(HIS_TREE) && MEANINGS.every((m) => !known.has(writeTree(m.tree))), "a test meaning was in the sentences");
	assert.equal(g.generate(readTree(HIS_TREE)).size, 18);
});
test("other questions: the first three get nothing right, and chance never settles all nine", async () => {
	const right = (g: Ground) => MEANINGS.filter((m) => g.generate(m.tree).size === m.n).length, first = (n: number) => after(Array.from({ length: n }, (_, i) => i));
	assert.deepEqual([(await first(3)).settled.size, right(await first(3))], [5, 0]);
	assert.ok(right(await first(8)) < 1174);
	assert.equal(right(await first(16)), 1174);
	const next = dice(5);
	for (let i = 0; i < 200; i++) assert.ok((await after([0, 1, 2].map(() => Math.floor(next() * 1400)))).settled.size < 9);
});
test("without LE FAIT QUE it finds both meanings, and asks what the experiment asked", async () => {
	const { asked, grammar, surface } = await learnWithout(POOL, teacher), rows = JSON.parse(file("ambiguous.json").toString()) as [string, string, number, number][];
	assert.deepEqual([asked.map((a) => a.at), surface.size, rows.length], [results.hidden.labels, 60, 836]);
	for (const [words, tree, n, questions] of rows) {
		let left = grammar.analyse(words.split(" ")), asks = 0;
		assert.equal(left.length, n);
		for (let f = doubt(left); f; f = doubt(left)) { const yes = holds(readTree(tree), f); left = left.filter((t) => holds(t, f!) === yes); asks++; }
		assert.deepEqual([left.map(writeTree), asks], [[tree], questions]);
	}
	// The one on the page: the 1969 machine writes these words for both meanings.
	const words = "BENOIT EST CONSTATE PAR RICHARD DETRUIT RICHARD .", two = grammar.analyse(words.split(" "));
	assert.equal(two.length, 2);
	assert.deepEqual(doubt(two), { path: [], word: "CONSTATE" });
	for (const t of two) assert.ok(walk(await run(QSYS, writes, meaning(writeTree(t)))).some((x) => without(x.split(" ")).join(" ") === words));
	assert.deepEqual([results.hidden.guarded, results.hidden.relaxed, results.hidden.recognised, results.hidden.meant, results.hidden.one, results.hidden.ambiguous, results.hidden.asked, results.hidden.settled], [172, 1079, 1092, 1092, 256, 836, 1758, 1092]);
});
