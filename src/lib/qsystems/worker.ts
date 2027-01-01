import { load, MemoryFiles } from "../files";
import { dice, fit, type Grammar, lessons, plan, readTree, signature, single, standing, type Tree, writeTree } from "./learner";
import { Ground, learn, learnWithout, read as sentences, request, without } from "./surface";
import { meaning, phases, read, run, sentence, walk } from "./machine";

// Both machines, away from the page. Requests are answered one after the other.
type Request = { id: number; kind: string; with?: unknown };
const here = self as unknown as { onmessage: (e: MessageEvent<Request>) => void; postMessage(m: unknown): void };
const get = async (path: string) => { const r = await fetch(path); if (!r.ok) throw new Error("A file is missing: " + path); return r; };
const once = <T,>(make: () => Promise<T>) => { let made: Promise<T> | undefined; return () => (made ??= make().catch((e) => { made = undefined; throw e; })); };
const montreal = once(async () => ({ tool: await WebAssembly.compile(await (await get("/qsystems/qsys.wasm")).arrayBuffer()), ...phases(await (await get("/qsystems/paraphrase.q")).text()) }));
const school = once(async () => {
	const [seed, asked] = (await Promise.all(["seed", "queries"].map(async (n) => (await get(`/qsystems/${n}.tsv`)).text()))).map(lessons);
	const { leaves } = signature(seed.map((l) => l.tree));
	return { asked, leaves, grammars: [1, 2, 3].map((f) => fit(asked, leaves, f)) };
});
const cases = once(async () => Object.values(await (await get("/qsystems/cases.json")).json() as Record<string, [string, number][]>).flat().map(([t]) => readTree(t)));
const knotrail = once(async () => {
	const [{ grammars }, trees, tool] = await Promise.all([school(), cases(), get("/language.wasm").then((r) => r.arrayBuffer())]);
	const ask = await load(tool, new MemoryFiles()) as (s: string) => { error?: string; looked: number; answers: (number | null)[] }, p = plan(grammars[2], trees);
	const said = (text: string) => { const r = ask(text); if (r.error) throw new Error(r.error); return r; };
	return { said, frames: p.frames, first: said("open " + JSON.stringify({ nodes: p.nodes, roots: p.roots })), nodes: p.nodes.length };
});
/** What the second learner finds in 1,400 sentences, and what it then asks the 1969 machine. */
const raw = once(async () => {
	const pool = sentences(await (await get("/qsystems/sentences.txt")).text()), { surface, bootstrap } = learn(pool);
	return { pool, surface, bootstrap, asked: await request(surface, pool, teacher) };
});
const teacher = async (words: string[]) => { const m = await montreal(), t = read(await run(m.tool, m.reads, sentence(words))); if (!t) throw new Error("The 1969 machine finds no meaning in that."); return readTree(t); };
const shorter = once(async () => learnWithout(sentences(await (await get("/qsystems/sentences.txt")).text()), teacher));
const links = (g: Ground) => [...g.links].filter(([, l]) => l.size === 1).map(([family, l]) => { const [{ verb, order }] = l.values(); return { family, verb: verb[1], order }; });
/** What the 1969 machine says for each meaning of the second test. It is asked once. */
const truth: Set<string>[] = [];
const both = async (tree: Tree) => { const m = await montreal(); return walk(await run(m.tool, m.writes, meaning(writeTree(tree)))); };
const surplus = (g: Grammar, tree: Tree, right: Set<string>) => [...g.generate(tree)].filter((s) => !right.has(s));

const three = once(async () => { const { surface, asked } = await raw(); return new Ground(surface, asked.map((a) => a.lesson)); });
const tests = once(async () => (await (await get("/qsystems/meanings.json")).json() as [string, number][]).map(([t]) => readTree(t)));
const answers: Record<string, (w: never, tell: (x: unknown) => void) => Promise<unknown>> = {
	/** What a sentence means to the machine of 1969. */
	read: async (words: string) => { const m = await montreal(); return read(await run(m.tool, m.reads, sentence(words.split(" ")))); },
	/** The graph that it makes from a meaning. */
	write: async (tree: string) => { const m = await montreal(); return run(m.tool, m.writes, meaning(tree)); },
	/** Learn from plain sentences, and ask. */
	three: async () => {
		const { pool, surface, bootstrap, asked } = await raw(), verbs = [...surface.classes].filter(([w, c]) => !surface.names.has(w) && [...surface.classes.values()].filter((x) => x === c).length > 1).map(([w]) => w);
		return { sentences: pool.map((s) => s.join(" ")), bootstrap, patterns: surface.size, names: [...surface.names], verbs, families: surface.families().map((f) => JSON.stringify(f)), questions: asked.map((a, i) => ({ at: a.at, tree: writeTree(a.lesson.tree), settled: links(new Ground(surface, asked.slice(0, i + 1).map((x) => x.lesson))) })) };
	},
	/** What the second learner makes of a sentence. */
	say: async (words: string) => { const g = await three(), all = g.analyse(words.split(" ")); return all.length === 1 ? { tree: writeTree(all[0]), ways: [...g.generate(all[0])] } : null; },
	/** Every meaning that a sentence without LE FAIT QUE can have, and the words that the 1969 machine would have used for each. */
	readings: async (words: string) => Promise.all((await shorter()).grammar.analyse(words.split(" ")).map(async (t) => ({ tree: writeTree(t), full: (await both(t)).filter((s) => without(s.split(" ")).join(" ") === words) }))),
	/** The same sentences, but these questions. Every answer is compared with the 1969 machine. */
	ask: async (ats: number[], tell) => {
		const { pool, surface } = await raw(), trees = await tests(), g = new Ground(surface, await Promise.all(ats.map(async (at) => ({ tree: await teacher(pool[at]), words: pool[at] })))), settled = links(g);
		let right = 0, common = 0, extra = 0, missed = 0, last = 0;
		for (const [i, tree] of trees.entries()) {
			const theirs = (truth[i] ??= new Set(await both(tree))), ours = g.generate(tree);
			let shared = 0; for (const s of ours) if (theirs.has(s)) shared++;
			common += shared; extra += ours.size - shared; missed += theirs.size - shared;
			if (shared === ours.size && shared === theirs.size) right++;
			if (performance.now() - last > 60 || i === trees.length - 1) { last = performance.now(); tell({ done: i + 1, of: trees.length, right, common, extra, missed, settled }); }
		}
		return { done: trees.length, of: trees.length, right, common, extra, missed, settled };
	},
	/** Every question of the test, to both machines. Nothing here is a record. */
	compare: async (_: never, tell) => {
		const [{ grammars }, trees] = await Promise.all([school(), cases()]);
		let right = 0, sentences = 0, last = 0;
		for (const [i, tree] of trees.entries()) {
			const theirs = new Set(await both(tree)), ours = grammars[2].generate(tree);
			if (theirs.size === ours.size && [...ours].every((s) => theirs.has(s))) right++;
			sentences += ours.size;
			if (performance.now() - last > 60 || i === trees.length - 1) { last = performance.now(); tell({ done: i + 1, right, sentences }); }
		}
		return { done: trees.length, right, sentences };
	},
	/** The same questions to the three grammars. What the 1969 machine does not say is invented. */
	speak: async (_: never, tell) => {
		const [{ grammars }, trees] = await Promise.all([school(), cases()]), extra = [0, 0, 0];
		let last = 0;
		for (const [i, tree] of trees.entries()) {
			const right = new Set(await both(tree));
			grammars.forEach((g, k) => { extra[k] += surplus(g, tree, right).length; });
			if (performance.now() - last > 60 || i === trees.length - 1) { last = performance.now(); tell({ done: i + 1, extra: [...extra] }); }
		}
		return { done: trees.length, extra };
	},
	/** The learned grammar as a Knotrail graph, without some lessons. */
	without: async (gone: number[]) => {
		const [{ grammars }, k] = await Promise.all([school(), knotrail()]), left = standing(grammars[2], new Set(gone)), waits = [...k.frames].filter(([r]) => !left.has(r)), began = performance.now(), said = k.said("without " + waits.map(([, id]) => id).join(" "));
		return { ...said, ms: performance.now() - began, nodes: k.nodes, rules: waits.map(([r]) => r) };
	},
	/** 64 new learners that hear one reply at a time. */
	single: async (seed: number, tell) => {
		const { asked, leaves, grammars } = await school(), full = new Set(grammars[2].list().map((r) => r.key + JSON.stringify(r.pattern))), by = new Map<string, { tree: Tree; ways: string[][] }>(), stops = [150, 300, 600, 1200], done: number[][] = [];
		for (const l of asked) { const k = writeTree(l.tree); if (!by.has(k)) by.set(k, { tree: l.tree, ways: [] }); by.get(k)!.ways.push(l.words); }
		for (let i = 0; i < 64; i++) { done.push(single([...by.values()], leaves, stops, dice(seed * 1000 + i)).map((s) => [...full].filter((r) => !s.has(r)).length + [...s].filter((r) => !full.has(r)).length)); if (i % 4 === 3) tell([...done]); }
		return done;
	},
};
let line = Promise.resolve();
here.onmessage = ({ data: { id, kind, with: w } }) => {
	line = line.then(async () => {
		try { here.postMessage({ id, done: await answers[kind](w as never, (part) => here.postMessage({ id, part })) }); } catch (e) { here.postMessage({ id, error: e instanceof Error ? e.message : String(e) }); }
	});
};
