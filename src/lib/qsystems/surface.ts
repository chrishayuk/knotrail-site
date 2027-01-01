import { Grammar, type Context, type Head, isLeaf, type Leaf, type Lesson, parts, type Pattern, type Tree, writeTree } from "./learner";

/**
 * The second learner, from ACQUIRE-Q 011 to 030: tools/open_q/surface.py of ORGANISE. It finds the
 * patterns of a language in plain sentences, and then asks what a few of them mean.
 * A pattern is the words before its first part and the words between the two. A place is the word before it.
 */
export type Frame = [before: string[], between: string[]];
type Parsed = string | [frame: Frame, first: Parsed, second: Parsed];
const ROOT = "root", START = "start", id = (x: unknown) => JSON.stringify(x), J = (w: string[]) => w.join(" ");
const starts = (s: string[], p: string[], at = 0) => p.every((w, i) => s[at + i] === w);

/** Words that stand in sentences which are otherwise the same. */
export function classes(sentences: string[][]): Map<string, string> {
	const up = new Map(sentences.flat().map((w) => [w, w])), find = (w: string) => { while (up.get(w) !== w) w = up.get(w)!; return w; }, frames = new Map<string, string>();
	for (const s of sentences) s.forEach((w, i) => { const key = [...s.slice(0, i), "", ...s.slice(i + 1)].join(" "), other = frames.get(key); if (!other) { frames.set(key, w); return; } const [a, b] = [find(w), find(other)].sort(); up.set(b, a); });
	return new Map([...up.keys()].map((w) => [w, find(w)]));
}
export class Surface {
	frames = new Map<string, Map<string, Frame>>([[ROOT, new Map()]]);
	stems = new Set<string>(); missing = new Set<string>(); names = new Set<string>(); classes: Map<string, string>; end: string;
	constructor(sentences: string[][]) {
		this.end = sentences[0][sentences[0].length - 1];
		this.classes = classes(sentences);
		const size = new Map<string, number>();
		for (const c of this.classes.values()) size.set(c, (size.get(c) ?? 0) + 1);
		const most = Math.max(...size.values());
		if (most < 2) return;
		this.names = new Set([...this.classes].filter(([, c]) => size.get(c) === most).map(([w]) => w));
		// Four names: the words between the middle two belong to the sentence around, and to the start of what follows.
		const after = new Map<string, Set<string>>(), windows = new Map<string, [string[], string[], string[], string[]]>();
		for (const full of sentences) {
			const s = full.slice(0, -1), at = s.flatMap((w, i) => (this.names.has(w) ? [i] : [])), last = s.length - 1;
			if (at.length === 2 && at[0] === 0 && at[1] === last) this.stems.add(J(s.slice(1, last)));
			if (at.length !== 4 || at[3] !== last) continue;
			const [i, j, k] = at, gap = s.slice(j + 1, k), w: [string[], string[], string[], string[]] = [s.slice(0, i), s.slice(i + 1, j), gap, s.slice(k + 1, last)];
			for (let cut = 1; cut < gap.length; cut++) { const p = J(gap.slice(0, cut)); if (!after.has(p)) after.set(p, new Set()); after.get(p)!.add(gap[cut]); }
			windows.set(id(w), w);
		}
		const openers = new Set([...windows.values()].flatMap(([pre]) => pre.slice(0, 1))), branches = [...after].filter(([, next]) => [...next].filter((w) => openers.has(w)).length > 1).map(([p]) => p);
		for (const p of branches) if (!branches.some((q) => q !== p && q.startsWith(p + " "))) this.stems.add(p);
		for (const p of [...this.stems]) if (!p.split(" ").some((w) => size.get(this.classes.get(w)!)! > 1)) this.stems.delete(p);
		for (const p of this.stems) this.add(ROOT, [[], p.split(" ")]);
		for (const [pre, mid, gap, last] of windows.values()) {
			const around = [...this.stems].map((p) => p.split(" ")).filter((p) => starts(gap, p));
			if (around.length !== 1 || !pre.length || around[0].length === gap.length) continue;
			this.add(START, [pre, mid]); this.add(around[0][around[0].length - 1], [gap.slice(around[0].length), last]);
		}
		this.missing = new Set([...this.frames.values()].flatMap((ps) => [...ps.values()].flatMap((p) => [this.place(p, 0), this.place(p, 1)])).filter((c) => !this.frames.has(c)));
	}
	add(place: string, f: Frame) { if (!this.frames.has(place)) this.frames.set(place, new Map()); this.frames.get(place)!.set(id(f), f); }
	place([pre, mid]: Frame, part: 0 | 1): string { return part ? mid[mid.length - 1] : this.stems.has(J(mid)) ? START : pre[pre.length - 1] ?? START; }
	/** One pattern with the same meaning wherever it stands. */
	family(f: Frame): Frame { return this.stems.has(J(f[1])) ? [[], f[1]] : f; }
	/** Every way to take a sentence apart. A hole is a place where a new pattern may stand. */
	parse(sentence: string[], holes: Set<string> = new Set()): Parsed[] {
		if (sentence[sentence.length - 1] !== this.end) return [];
		const s = sentence.slice(0, -1), memo = new Map<string, Parsed[]>();
		const go = (place: string, from: number, to: number): Parsed[] => {
			if (from >= to) return [];
			const key = `${place} ${from} ${to}`, known = memo.get(key);
			if (known) return known;
			const out = new Map<string, Parsed>(), keep = (p: Parsed) => out.set(id(p), p);
			if (place !== ROOT && to - from === 1 && this.names.has(s[from])) keep(s[from]);
			else if (holes.has(place)) {
				const at: number[] = []; for (let i = from; i < to; i++) if (this.names.has(s[i])) at.push(i);
				if (at.length === 2 && at[1] === to - 1 && at[0] + 1 < at[1]) keep([[s.slice(from, at[0]), s.slice(at[0] + 1, at[1])], s[at[0]], s[at[1]]]);
			} else for (const f of this.frames.get(place)?.values() ?? []) {
				const [pre, mid] = f;
				if (from + pre.length > to || !starts(s, pre, from)) continue;
				for (let j = from + pre.length + 1; j < to - mid.length; j++) {
					if (!starts(s, mid, j)) continue;
					const first = go(this.place(f, 0), from + pre.length, j);
					if (first.length) for (const b of go(this.place(f, 1), j + mid.length, to)) for (const a of first) keep([f, a, b]);
				}
			}
			const all = [...out.values()]; memo.set(key, all); return all;
		};
		return go(ROOT, 0, s.length);
	}
	/** Fill the places that no sentence had shown, from sentences that can be read in one way only. */
	extend(sentences: string[][]): number {
		const found = (t: Parsed, place: string): [string, Frame][] => typeof t === "string" ? [] : this.missing.has(place) ? [[place, t[0]]] : [...found(t[1], this.place(t[0], 0)), ...found(t[2], this.place(t[0], 1))];
		let used = 0;
		for (const s of sentences) { const all = this.parse(s, this.missing), fresh = all.length === 1 ? found(all[0], ROOT) : []; if (fresh.length === 1) { this.add(...fresh[0]); used++; } }
		return used;
	}
	get size() { let n = 0; for (const f of this.frames.values()) n += f.size; return n; }
	families(): Frame[] { return [...new Map([...this.frames.values()].flatMap((ps) => [...ps.values()].map((f) => { const x = this.family(f); return [id(x), x] as const; }))).values()]; }
}
export type Link = { verb: Head; /** Which part of the meaning is said first. */ order: [0 | 1, 0 | 1] };
/** The learner of ACQUIRE-Q 031 to 050 (tools/hidden_q/boundary.py). It needs no words that announce a clause: what often stands around a part shows where the part begins. */
export class Recurrent extends Surface {
	constructor(pool: string[][], share = .45) {
		super(pool);
		type Vote = { frame: Frame; n: number };
		const votes = new Map<string, Map<string, Vote>>(), ends = new Set<string>(), stems = [...this.stems].map((p) => p.split(" ")), group = (w: string) => this.classes.get(w)!;
		const vote = (at: string, frame: Frame) => { if (!votes.has(at)) votes.set(at, new Map()); const all = votes.get(at)!, k = id(frame), v = all.get(k); if (v) v.n++; else all.set(k, { frame, n: 1 }); };
		for (const s of pool) {
			const at = s.flatMap((w, i) => (this.names.has(w) ? [i] : []));
			if (at.length !== 4 || at[3] !== s.length - 2) continue;
			const [i, j, k, last] = at, gap = s.slice(j + 1, k), end = s.slice(k + 1, last), around = stems.filter((p) => starts(gap, p));
			ends.add(J(end));
			if (around.length === 1) { vote(START, [s.slice(0, i), s.slice(i + 1, j)]); vote(group(around[0][around[0].length - 1]), [gap.slice(around[0].length), end]); }
		}
		this.frames = new Map([[ROOT, new Map()]]);
		for (const p of stems) this.add(ROOT, [[], p]);
		for (const slot of new Set([START, ...stems.map((p) => p[p.length - 1])])) {
			const all = [...votes.get(slot === START ? START : group(slot))?.values() ?? []], mass = new Map<string, number>(), best = new Map<string, number>();
			for (const { frame: [pre, mid], n } of all) { if (this.stems.has(J(mid))) mass.set(J(pre), (mass.get(J(pre)) ?? 0) + n); best.set(J(mid), Math.max(best.get(J(mid)) ?? 0, n)); }
			const most = Math.max(...mass.values());
			for (const { frame, n } of all) { const [pre, mid] = frame.map(J); if (this.stems.has(mid) ? mass.get(pre)! >= share * most : ends.has(mid) && pre && n >= share * best.get(mid)!) this.add(slot, frame); }
		}
		this.missing = new Set([...this.frames.values()].flatMap((ps) => [...ps.values()].flatMap((p) => [this.place(p, 0), this.place(p, 1)])).filter((c) => !this.frames.has(c)));
	}
}
/** A sentence without the words that announce a clause. */
export const without = (words: string[]) => words.join(" ").replaceAll("LE FAIT QUE ", "").split(" ");
/** Something that is true of a meaning: which word stands where. 0 goes to who does it, 1 to what it is done to. */
export type Fact = { path: number[]; word: string };
export const facts = (t: Tree, path: number[] = []): Fact[] => isLeaf(t) ? [{ path, word: t[1] }] : [{ path, word: (t[1] as Head)[1] }, ...parts(t).flatMap((p, i) => facts(p, [...path, i]))];
export const holds = (t: Tree, f: Fact) => facts(t).some((x) => id(x) === id(f));
/** The yes or no question that divides the meanings best, nearest the top (tools/hidden_q/clarify.py). */
export function doubt(meanings: Tree[]): Fact | null {
	const seen = new Map<string, { f: Fact; n: number }>();
	for (const t of meanings) for (const f of facts(t)) { const k = id(f), s = seen.get(k); if (s) s.n++; else seen.set(k, { f, n: 1 }); }
	const off = (n: number) => Math.abs(meanings.length - 2 * n), all = [...seen.values()].filter((s) => s.n < meanings.length);
	all.sort((a, b) => off(a.n) - off(b.n) || a.f.path.length - b.f.path.length || (a.f.path.join() < b.f.path.join() ? -1 : a.f.path.join() > b.f.path.join() ? 1 : a.f.word < b.f.word ? -1 : 1));
	return meanings.length > 1 ? all[0]?.f ?? null : null;
}
/** Learn the language without LE FAIT QUE. The teacher explains what the full sentence meant. */
export async function learnWithout(pool: string[][], teacher: (words: string[]) => Promise<Tree>) {
	const short = pool.map(without), full = new Map<string, string[]>();
	short.forEach((s, i) => { if (!full.has(J(s))) full.set(J(s), pool[i]); });
	const surface = new Recurrent(short); surface.extend(short);
	const asked = await request(surface, short, (w) => teacher(full.get(J(w))!));
	return { surface, asked, grammar: new Ground(surface, asked.map((a) => a.lesson)) };
}
/** The patterns, with the meaning that some answers give them. */
export class Ground extends Grammar {
	links = new Map<string, Map<string, Link>>();
	constructor(private surface: Surface, labels: Lesson[]) {
		super([]);
		const tags = { leaf: new Set<string>(), root: new Set<string>(), inner: new Set<string>() };
		const align = (u: Parsed, t: Tree, root: boolean): [string, Link][][] => {
			if (typeof u === "string") { if (!isLeaf(t) || t[1] !== u) return []; tags.leaf.add(t[0]); return [[]]; }
			if (isLeaf(t)) return [];
			tags[root ? "root" : "inner"].add(t[0]);
			const kids = parts(t);
			return ([[0, 1], [1, 0]] as [0 | 1, 0 | 1][]).flatMap((order) => { const a = align(u[1], kids[order[0]], false), b = align(u[2], kids[order[1]], false); return a.flatMap((x) => b.map((y): [string, Link][] => [[id(surface.family(u[0])), { verb: t[1] as Head, order }], ...x, ...y])); });
		};
		for (const { tree, words } of labels) {
			const paths = surface.parse(words).flatMap((u) => align(u, tree, true));
			if (paths.length === 1) for (const [f, l] of paths[0]) { if (!this.links.has(f)) this.links.set(f, new Map()); this.links.get(f)!.set(id(l), l); }
		}
		this.know([...tags.leaf].flatMap((tag) => [...surface.names].map((n): Leaf => [tag, n])));
		for (const [place, frames] of surface.frames) for (const f of frames.values()) {
			const link = this.links.get(id(surface.family(f)));
			if (link?.size !== 1) continue;
			const [{ verb, order }] = link.values(), p: Pattern = [...f[0], order[0], ...f[1], order[1], ...(place === ROOT ? [surface.end] : [])];
			for (const tag of tags[place === ROOT ? "root" : "inner"]) { const key = id([place === ROOT ? [] : [place], tag, verb]); if (!this.rules.has(key)) this.rules.set(key, new Map()); this.rules.get(key)!.set(id(p), new Set()); }
		}
	}
	/** The patterns whose meaning is settled. */
	get settled(): Set<string> { return new Set([...this.links].filter(([, l]) => l.size === 1).map(([f]) => f)); }
	override next(_: string, p: Pattern, part: number): Context {
		const [a, b] = [p.indexOf(0), p.indexOf(1)].sort((x, y) => x - y);
		return [this.surface.place([p.slice(0, a) as string[], p.slice(a + 1, b) as string[]], p[a] === part ? 0 : 1)];
	}
}
/** Ask about the sentence that has the most patterns whose meaning is not settled yet, until none is left. The rule for choosing was given to it. */
export async function request(surface: Surface, pool: string[][], teacher: (words: string[]) => Promise<Tree>, limit = 12): Promise<{ at: number; lesson: Lesson }[]> {
	const inside = (t: Parsed): string[] => typeof t === "string" ? [] : [id(surface.family(t[0])), ...inside(t[1]), ...inside(t[2])], leaves = (t: Parsed): string[] => typeof t === "string" ? [t] : [...leaves(t[1]), ...leaves(t[2])];
	const open = pool.flatMap((s, at) => { const all = surface.parse(s); return all.length === 1 ? [{ at, has: new Set(inside(all[0])), names: new Set(leaves(all[0])).size }] : []; }), out: { at: number; lesson: Lesson }[] = [];
	for (let settled = new Set<string>(); out.length < limit && open.length;) {
		const fresh = (o: (typeof open)[number]) => [...o.has].filter((f) => !settled.has(f)).length;
		let best = 0, score = [-1, -1];
		open.forEach((o, i) => { const s = [fresh(o), o.names]; if (s[0] > score[0] || (s[0] === score[0] && s[1] > score[1])) { best = i; score = s; } });
		if (!score[0]) break;
		const [{ at }] = open.splice(best, 1);
		out.push({ at, lesson: { tree: await teacher(pool[at]), words: pool[at] } });
		settled = new Ground(surface, out.map((o) => o.lesson)).settled;
	}
	return out;
}
export const read = (text: string) => text.trim().split("\n").map((l) => l.split(" "));
export function learn(pool: string[][]): { surface: Surface; bootstrap: number } { const surface = new Surface(pool), bootstrap = surface.size; surface.extend(pool); return { surface, bootstrap }; }
export const same = (a: Tree, b: Tree) => writeTree(a) === writeTree(b);
