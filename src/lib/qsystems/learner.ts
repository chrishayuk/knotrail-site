/**
 * The learner of ACQUIRE-Q, line for line where it matters: tools/acquire_q/learner.py, transfer.py
 * and compile.py of ORGANISE. It holds no French and no rule of the 1970 report. A test gives it the
 * recorded lessons and compares what it learns, and everything it says, with the archive.
 */
export type Leaf = [tag: string, word: string];
export type Head = [tag: string, word: string];
export type Tree = Leaf | [tag: string, head: Head, first: Tree, second: Tree];
/** A word, or the place of the first or the second part. */
export type Pattern = (string | 0 | 1)[];
/** Where the part stands in what is around it: which place, in which order, and whether the verb is kept. */
export type Context = (number | number[] | boolean | string)[];
export type Lesson = { tree: Tree; words: string[] };
export type Rule = { key: string; context: Context; tag: string; head: Head; pattern: Pattern; /** The lessons it rests on. None means that it was inferred. */ lessons: number[] };
type Step = [key: string, pattern: string];

export const isLeaf = (t: Tree): t is Leaf => t.length === 2;
export const parts = (t: Tree): [Tree, Tree] => [t[2] as Tree, t[3] as Tree];
export function readTree(text: string): Tree {
	const tokens = text.match(/[\w-]+|[(),]/g) ?? [];
	let at = 0;
	const want = (x: string) => { if (tokens[at++] !== x) throw new Error("not a tree: " + text); };
	const node = (): Tree => {
		const tag = tokens[at++]; want("(");
		const value = tokens[at++];
		if (tokens[at] === ")") { at++; return [tag, value]; }
		want("(");
		const head: Head = [value, tokens[at++]]; want(")"); want(",");
		const first = node(); want(",");
		const second = node(); want(")");
		return [tag, head, first, second];
	};
	const tree = node();
	if (at !== tokens.length) throw new Error("not a tree: " + text);
	return tree;
}
export const writeTree = (t: Tree): string => isLeaf(t) ? `${t[0]}(${t[1]})` : `${t[0]}(${(t[1] as Head)[0]}(${(t[1] as Head)[1]}),${parts(t).map(writeTree).join(",")})`;
/** How many sentences lie inside one another, below the outermost. */
export const depth = (t: Tree): number => isLeaf(t) ? -1 : 1 + Math.max(...parts(t).map(depth));
export const lessons = (tsv: string): Lesson[] => tsv.trim().split("\n").map((l) => { const [tree, words] = l.split("\t"); return { tree: readTree(tree), words: words.split(" ") }; });
/** The verbs and names that some lessons use. */
export function signature(trees: Tree[]) {
	const roots = new Set<string>(), inner = new Set<string>(), leaves = new Set<string>();
	const walk = (t: Tree, root: boolean) => {
		if (isLeaf(t)) { leaves.add(JSON.stringify(t)); return; }
		(root ? roots : inner).add(JSON.stringify([t[0], t[1]]));
		parts(t).forEach((p) => walk(p, false));
	};
	trees.forEach((t) => walk(t, true));
	const list = <T,>(s: Set<string>) => [...s].sort().map((x) => JSON.parse(x) as T);
	return { roots: list<[string, Head]>(roots), inner: list<[string, Head]>(inner), leaves: list<Leaf>(leaves) };
}

const same = (a: (string | number)[], b: (string | number)[]) => a.length === b.length && a.every((x, i) => x === b[i]);
const keyOf = (context: Context, t: Tree) => JSON.stringify([context, t[0], t[1]]);

export class Grammar {
	/** key → pattern → lessons */
	rules = new Map<string, Map<string, Set<number>>>();
	proofs = new Map<number, Step[]>();
	private known = new Set<string>();
	/** features: 1 sees the place, 2 the order as well, and 3 whether the verb was kept. */
	constructor(leaves: Leaf[], readonly features = 3) { this.know(leaves); }
	protected know(leaves: Leaf[]) { this.known = new Set(leaves.map((l) => l.join(" "))); }

	next(verb: string, pattern: Pattern, place: number): Context {
		return [place, pattern.filter((x): x is 0 | 1 => typeof x === "number"), pattern.includes(verb)].slice(0, this.features);
	}
	private *extract(tree: Tree, words: string[], context: Context): Generator<Step[]> {
		const args = parts(tree), key = keyOf(context, tree), nested = [0, 1].filter((i) => !isLeaf(args[i])), count = (n: string) => words.filter((w) => w === n).length;
		if (!nested.length) {
			const names = args.map((a) => a[1] as string);
			if (names[0] !== names[1] && names.every((n) => count(n) === 1)) yield [[key, JSON.stringify(words.map((w) => (w === names[0] ? 0 : w === names[1] ? 1 : w)))]];
		} else if (nested.length === 1) {
			const i = nested[0], name = args[1 - i][1] as string;
			if (count(name) !== 1) return;
			for (const written of this.rules.get(key)?.keys() ?? []) {
				const pattern = JSON.parse(written) as Pattern, filled = pattern.map((x) => (x === 1 - i ? name : x)), cut = filled.indexOf(i as 0 | 1), end = words.length - (pattern.length - cut - 1);
				if (cut < end && same(words.slice(0, cut), filled.slice(0, cut)) && same(words.slice(end), filled.slice(cut + 1)))
					for (const path of this.extract(args[i], words.slice(cut, end), this.next((tree[1] as Head)[1], pattern, i))) yield [[key, written], ...path];
			}
		}
	}
	/** Learn from one lesson. It says no when the lesson can be read in no way, or in more than one. */
	teach(id: number, { tree, words }: Lesson): { rule: string; fresh: boolean } | null {
		const paths = [...this.extract(tree, words, [])];
		if (paths.length !== 1) return null;
		const [key, pattern] = paths[0][paths[0].length - 1];
		if (!this.rules.has(key)) this.rules.set(key, new Map());
		const patterns = this.rules.get(key)!, fresh = !patterns.has(pattern);
		if (fresh) patterns.set(pattern, new Set());
		patterns.get(pattern)!.add(id);
		this.proofs.set(id, paths[0]);
		return { rule: key + pattern, fresh };
	}
	/** Every way to say it. */
	generate(tree: Tree, context: Context = []): Set<string> {
		if (isLeaf(tree)) return new Set(this.known.has(tree.join(" ")) ? [tree[1]] : []);
		const out = new Set<string>();
		for (const written of this.rules.get(keyOf(context, tree))?.keys() ?? []) {
			const pattern = JSON.parse(written) as Pattern, [first, second] = parts(tree).map((p, i) => this.generate(p, this.next((tree[1] as Head)[1], pattern, i)));
			for (const a of first) for (const b of second) out.add(pattern.map((x) => (x === 0 ? a : x === 1 ? b : x)).join(" "));
		}
		return out;
	}
	/** Every meaning that a sentence can have. */
	analyse(words: string[]): Tree[] {
		const memo = new Map<string, Map<string, Tree>>(), rules = this.list().map((r) => ({ ...r, at: JSON.stringify(r.context), a: Math.min(r.pattern.indexOf(0), r.pattern.indexOf(1)), b: Math.max(r.pattern.indexOf(0), r.pattern.indexOf(1)) }));
		const parse = (context: Context, from: number, to: number): Map<string, Tree> => {
			const at = JSON.stringify(context), id = at + from + "," + to, seen = memo.get(id);
			if (seen) return seen;
			const found = new Map<string, Tree>(), s = words.slice(from, to);
			memo.set(id, found);
			if (context.length && s.length === 1) for (const l of this.known) { const [tag, word] = l.split(" "); if (word === s[0]) found.set(l, [tag, word]); }
			for (const { at: where, tag, head, pattern: p, a, b } of rules) {
				if (where !== at) continue;
				const middle = p.slice(a + 1, b), after = p.slice(b + 1), end = s.length - after.length;
				if (end < 0 || !same(s.slice(0, a), p.slice(0, a)) || !same(s.slice(end), after)) continue;
				for (let split = a + 1; split < end - middle.length; split++) {
					if (!same(s.slice(split, split + middle.length), middle)) continue;
					const spans = [[a, split], [split + middle.length, end]];
					const [first, second] = [0, 1].map((i) => { const [x, y] = spans[p[a] === i ? 0 : 1]; return parse(this.next(head[1], p, i), from + x, from + y); });
					for (const l of first.values()) for (const r of second.values()) { const t: Tree = [tag, head, l, r]; found.set(writeTree(t), t); }
				}
			}
			return found;
		};
		return [...parse([], 0, words.length).values()];
	}
	list(): Rule[] {
		return [...this.rules].flatMap(([key, patterns]) => { const [context, tag, head] = JSON.parse(key) as [Context, string, Head]; return [...patterns].map(([p, ids]) => ({ key, context, tag, head, pattern: JSON.parse(p) as Pattern, lessons: [...ids].sort((a, b) => a - b) })); });
	}
	get size() { let n = 0; for (const p of this.rules.values()) n += p.size; return n; }
}
export function fit(all: Lesson[], leaves: Leaf[], features = 3): Grammar {
	const g = new Grammar(leaves, features);
	all.map((l, i) => ({ l, i, d: depth(l.tree) })).sort((a, b) => a.d - b.d || a.i - b.i).forEach(({ l, i }) => g.teach(i, l));
	return g;
}
/** The verb of the innermost sentence. */
export function innermost(t: Tree): string {
	while (depth(t) > 0) t = parts(t).reduce((a, b) => (depth(b) > depth(a) ? b : a));
	return (t[1] as Head)[1];
}

/* What changes between two places for one verb is taken to change in the same way for another. */
type Shape = Map<string, Pattern>;
function variants(patterns: Iterable<string>, verb: string): Shape | null {
	const table: Shape = new Map();
	for (const written of patterns) {
		const p = JSON.parse(written) as Pattern, shape = JSON.stringify([p.filter((x) => typeof x === "number"), p.includes(verb)]);
		if (table.has(shape)) return null;
		table.set(shape, p);
	}
	return table;
}
const begins = (p: Pattern, shape: string) => p.slice(0, p.indexOf(JSON.parse(shape)[0][0]));
const alike = (a: Shape, b: Shape | Map<string, unknown>) => a.size === b.size && [...a.keys()].every((k) => b.has(k));
function mapping(left: Iterable<string>, right: Iterable<string>, verb: string) {
	const before = variants(left, verb), after = variants(right, verb), edits = new Map<string, [Pattern, Pattern] | null>();
	if (!before?.size || !after || !alike(before, after)) return null;
	for (const [shape, p] of before) {
		const q = after.get(shape)!, a = begins(p, shape), b = begins(q, shape);
		if (same(p, q)) { edits.set(shape, null); continue; }
		if (!same(p.slice(a.length), q.slice(b.length)) || [...a, ...b].includes(verb)) return null;
		edits.set(shape, [a, b]);
	}
	return edits;
}
/** Fill in what was never shown for the other verbs. Returns how many rules were inferred. */
export function analogies(g: Grammar, anchor: [string, Head], verbs: [string, Head][]): number {
	const contexts = [...new Set([...g.rules.keys()].map((k) => JSON.stringify(JSON.parse(k)[0])))].filter((c) => c !== "[]"), key = (c: string, v: [string, Head]) => JSON.stringify([JSON.parse(c), ...v]);
	const inferred = new Map<string, Map<string, Set<number>>>();
	for (const to of contexts) for (const verb of verbs) {
		if (g.rules.has(key(to, verb))) continue;
		const found = new Set<string>();
		for (const from of contexts) {
			const own = g.rules.get(key(from, verb)), a = g.rules.get(key(from, anchor)), b = g.rules.get(key(to, anchor));
			if (!own || !a) continue;
			const edits = b && mapping(a.keys(), b.keys(), anchor[1][1]), shapes = variants(own.keys(), verb[1][1]) ?? new Map();
			if (!edits || !alike(shapes, edits)) continue;
			const out = new Set<string>();
			for (const [shape, p] of shapes) { const e = edits.get(shape); if (!e) out.add(JSON.stringify(p)); else if (same(begins(p, shape), e[0])) out.add(JSON.stringify([...e[1], ...p.slice(e[0].length)])); }
			if (out.size === shapes.size) found.add(JSON.stringify([...out].sort()));
		}
		if (found.size === 1) inferred.set(key(to, verb), new Map((JSON.parse([...found][0]) as string[]).map((p) => [p, new Set<number>()])));
	}
	let n = 0;
	for (const [k, v] of inferred) { g.rules.set(k, v); n += v.size; }
	return n;
}

/** Which rules stand when some lessons are taken away. A lesson needs its own evidence, and an earlier lesson that stands for every rule around it. */
export function standing(g: Grammar, gone: Set<number>): Set<string> {
	const rules = new Set<string>();
	for (const [id, path] of [...g.proofs].sort((a, b) => a[0] - b[0])) if (!gone.has(id) && path.slice(0, -1).every(([k, p]) => rules.has(k + p))) rules.add(path[path.length - 1].join(""));
	return rules;
}
export type Plan = { nodes: [kind: string, holds: string, reads: number[]][]; roots: number[]; /** The number of each rule in the graph. */ frames: Map<string, number> };
/** The grammar and some questions, as one shared graph for Knotrail. */
export function plan(g: Grammar, trees: Tree[]): Plan {
	const nodes: Plan["nodes"] = [], shared = new Map<string, number>(), frames = new Map<string, number>();
	const emit = (kind: string, holds: string, reads: number[], as = holds) => { const id = kind + "|" + as + "|" + reads, known = shared.get(id); if (known) return known; nodes.push([kind, holds, reads]); shared.set(id, nodes.length); return nodes.length; };
	// Two places can use the same words, and are still two rules.
	for (const [k, ps] of g.rules) for (const p of ps.keys()) frames.set(k + p, emit("Frame", p, [], k + p));
	const build = (t: Tree, context: Context): number => {
		if (isLeaf(t)) return emit("Word", t[1], []);
		const key = keyOf(context, t);
		return emit("All", "", [...(g.rules.get(key)?.keys() ?? [])].map((p) => emit("Bind", "", [frames.get(key + p)!, ...parts(t).map((a, i) => build(a, g.next((t[1] as Head)[1], JSON.parse(p), i)))])));
	};
	return { nodes, roots: trees.map((t) => build(t, [])), frames };
}

/** One reply at a time instead of all of them: go round the questions in a new order each time, and hear one way to say each. */
export function single(questions: { tree: Tree; ways: string[][] }[], leaves: Leaf[], stops: number[], random: () => number): Set<string>[] {
	const g = new Grammar(leaves), order = questions.map((_, i) => i), out: Set<string>[] = [];
	let waiting: [number, Lesson][] = [];
	for (let i = 0; i < Math.max(...stops); i++) {
		if (i % order.length === 0) for (let k = order.length - 1; k > 0; k--) { const j = Math.floor(random() * (k + 1)); [order[k], order[j]] = [order[j], order[k]]; }
		const q = questions[order[i % order.length]], l = { tree: q.tree, words: q.ways[Math.floor(random() * q.ways.length)] };
		if (!g.teach(i, l)) waiting.push([i, l]);
		// What could not be read yet is tried again once more is known.
		if (stops.includes(i + 1)) { for (let k = 0; k < 2; k++) waiting = waiting.filter(([id, w]) => !g.teach(id, w)); out.push(new Set(g.list().map((r) => r.key + JSON.stringify(r.pattern)))); }
	}
	return out;
}
/** Numbers that look random and are the same for the same seed. */
export function dice(seed: number) {
	return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
