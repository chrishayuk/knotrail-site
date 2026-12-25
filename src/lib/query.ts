import type { GridNode, Snapshot } from "./snapshot";

/** The bounded query subset, following src/cypher.rs and src/query.rs. */
type Filter = { label?: string; id?: bigint };
export type Plan = { from: Filter; to: Filter; reverse: boolean; role: string; min: number; max: number; output: "node" | "id" | "count" };
export type Report = { visits: number; result: string[] | GridNode[] | number };

const syntax = () => new Error("Syntax");
const limit = () => new Error("Limit");

export function parse(input: string): Plan {
	if (input.length > 4096) throw limit();
	if (/[^\x00-\x7f]/.test(input)) throw syntax();
	let rest = input;
	const eat = (t: string) => {
		const s = rest.trimStart();
		if (!s.startsWith(t)) return false;
		rest = s.slice(t.length);
		return true;
	};
	const need = (t: string) => { if (!eat(t)) throw syntax(); };
	const word = () => {
		const s = rest.trimStart();
		const w = s.match(/^[A-Za-z0-9_]+/)?.[0];
		if (!w) throw syntax();
		rest = s.slice(w.length);
		return w;
	};
	const name = () => { const w = word(); if (/^\d/.test(w)) throw syntax(); return w; };
	const number = () => {
		const w = word();
		if (!/^(0|[1-9]\d*)$/.test(w)) throw syntax();
		if (BigInt(w) > 0xffffffffffffffffn) throw limit();
		return BigInt(w);
	};
	const node = (): [string, Filter] => {
		need("(");
		const n = name();
		const f: Filter = {};
		if (eat(":")) f.label = name();
		if (eat("{")) { if (word() !== "id") throw syntax(); need(":"); f.id = number(); need("}"); }
		need(")");
		return [n, f];
	};
	if (word().toUpperCase() !== "MATCH") throw syntax();
	const [start, from] = node();
	const reverse = eat("<-");
	if (!reverse) need("-");
	need("["); need(":");
	const role = name();
	let min = 1, max = 1;
	if (eat("*")) {
		const lo = number(); need(".."); const hi = number();
		if (lo === 0n || lo > hi) throw syntax();
		if (hi > 16n) throw limit();
		min = Number(lo); max = Number(hi);
	}
	need("]"); need(reverse ? "-" : "->");
	const [end, to] = node();
	if (start === end) throw syntax();
	let clause = word().toUpperCase();
	if (clause === "WHERE") {
		if (to.id !== undefined || name() !== end) throw syntax();
		need("."); if (word() !== "id") throw syntax(); need("=");
		to.id = number();
		clause = word().toUpperCase();
	}
	if (clause !== "RETURN") throw syntax();
	const item = name();
	let output: Plan["output"] = "node";
	if (item.toLowerCase() === "count" && eat("(")) { if (name() !== end) throw syntax(); need(")"); output = "count"; }
	else if (item !== end) throw syntax();
	else if (eat(".")) { if (word() !== "id") throw syntax(); output = "id"; }
	if (rest.trim()) throw syntax();
	return { from, to, reverse, role, min, max, output };
}

export function inspect(q: Plan, g: Snapshot, budget: number): Report {
	let left = budget;
	const found: GridNode[] = [];
	const path: string[] = [];
	const byId = new Map(g.nodes.map((n) => [n.id, n]));
	const accepts = (f: Filter, n: GridNode) => (f.label === undefined || f.label === n.label) && (f.id === undefined || f.id === BigInt(n.id));
	// Every start and every slot looked at costs one visit, matched or not.
	const debit = () => { if (left === 0) throw limit(); left--; };
	const consider = (source: number, slot: number, role: string, id: number) => {
		debit();
		const use = source + ":" + slot;
		if (role !== q.role || path.includes(use)) return;
		path.push(use);
		const node = byId.get(id)!;
		if (path.length >= q.min && accepts(q.to, node)) found.push(node);
		if (path.length < q.max) follow(node);
		path.pop();
	};
	const follow = (n: GridNode) => {
		if (!q.reverse) return n.edges.forEach((e, s) => consider(n.id, s, e.role, e.target));
		for (const owner of g.nodes) owner.edges.forEach((e, s) => { if (e.target === n.id) consider(owner.id, s, e.role, owner.id); });
	};
	const starts = q.from.id === undefined ? g.nodes : g.nodes.filter((n) => BigInt(n.id) === q.from.id);
	if (q.from.id !== undefined && !starts.length) debit();
	for (const n of starts) { debit(); if (accepts(q.from, n)) follow(n); }
	return { visits: budget - left, result: q.output === "count" ? found.length : q.output === "id" ? found.map((n) => String(n.id)) : found };
}
