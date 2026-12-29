/** The page's way to Zero. Everything is computed in this browser, in a worker. */
import type { Role } from "./third";

export type Board = { cells: number[]; turn: 1 | 2; legal: number[]; over: boolean; winner: 0 | 1 | 2; line: number[] };
export type Considered = { move: number; visits: number; value: number | null };
export type Thought = { simulations: number; positions: number; best: number; value: number | null; line: string; moves: Considered[]; tree: { path: string; visits: number; value: number | null }[]; microseconds: number };
export type Proof = { status: "W" | "F" | "?"; calls: number; line: string };
export type Term = { weight: number; born: number; tests: [dx: number, dy: number, mask: number][] };
export type Explained = { best: number; value: number; bias: number; moves: { move: number; cell: number; score: number; share: number; fired: [id: number, weight: number][] }[]; seen: { id: number; count: number; part: number; places: number[][] }[] };
export type Knot = { same: boolean; scores: number[]; raw: number; commit: string; cause: string; provenance: string; operations: number; uses: number; ran: number; microseconds: number };

let worker: Worker | undefined, last = 0;
const waiting = new Map<number, { done: (v: never) => void; fail: (e: Error) => void }>();
function engine(): Worker {
	if (worker) return worker;
	worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
	worker.onmessage = ({ data }) => {
		const who = waiting.get(data.id);
		waiting.delete(data.id);
		if (data.reply?.error) who?.fail(new Error(data.reply.error)); else who?.done(data.reply as never);
	};
	worker.onerror = () => { for (const { fail } of waiting.values()) fail(new Error("The engine did not start.")); waiting.clear(); };
	return worker;
}
export const ask = <T>(head: string, body?: ArrayBuffer): Promise<T> => new Promise((done, fail) => {
	const id = ++last;
	waiting.set(id, { done, fail });
	engine().postMessage({ id, head, body }, body ? [body] : []);
});

/** Files are fetched once and stay in the engine under their address. */
const loaded = new Map<string, Promise<unknown>>();
export function load(kind: "load" | "net" | "pair", file: string): Promise<unknown> {
	const known = loaded.get(file);
	if (known) return known;
	const made = fetch(file).then((r) => { if (!r.ok) throw new Error("A player could not be loaded."); return r.arrayBuffer(); }).then((body) => ask(kind + " " + file, body));
	loaded.set(file, made);
	made.catch(() => loaded.delete(file));
	return made;
}
/** A position is a line of columns, or a stored board with "+" and the columns after it. */
export const at = (line: string) => line || "-";
export const board = (line: string) => ask<Board>("board " + at(line));
export const prove = (file: string, line: string, gone = "-", limit = 400000) => ask<Proof>(`prove ${file} ${gone} ${at(line)} ${limit}`);

/** Zero III is a program of its own, in a worker of its own. It says a column, and how long it took is measured here. */
let second: Worker | undefined, asked = 0;
const awaited = new Map<number, { done: (v: { column: number; microseconds: number }) => void; fail: (e: Error) => void }>();
export function choose(role: Role, moves: string, sims?: number): Promise<{ column: number; microseconds: number }> {
	if (!second) {
		second = new Worker(new URL("./third.worker.ts", import.meta.url), { type: "module" });
		second.onmessage = ({ data }) => { const who = awaited.get(data.id); awaited.delete(data.id); if (data.error) who?.fail(new Error(data.error)); else who?.done(data); };
		second.onerror = () => { for (const { fail } of awaited.values()) fail(new Error("Zero III did not start.")); awaited.clear(); };
	}
	return new Promise((done, fail) => { const id = ++asked; awaited.set(id, { done, fail }); second!.postMessage({ id, role, moves, sims }); });
}

export type Budget = { sims: number } | { ms: number };
/** Who thinks. A file ending in .net is a network, "playouts" has learned nothing. */
export type Mind = { file: string; direct?: boolean; gone?: string; /** A player of Zero III. It counts simulations and cannot keep to a clock. */ role?: Role };
const NOTHING = { signal: undefined as AbortSignal | undefined, onProgress: undefined as ((t: Thought) => void) | undefined, branches: 0 };
let searches = 0;
export async function think(mind: Mind, line: string, budget: Budget, options: Partial<typeof NOTHING> = {}): Promise<Thought> {
	const { signal, onProgress, branches } = { ...NOTHING, ...options };
	const { file, gone = "-" } = mind, net = file.endsWith(".net");
	if (mind.role) {
		if (!mind.direct && !("sims" in budget)) throw new Error("Zero III has no clock in a browser. Give it simulations.");
		const { column, microseconds } = await choose(mind.role, line, mind.direct ? undefined : (budget as { sims: number }).sims);
		signal?.throwIfAborted();
		return { simulations: mind.direct ? 0 : (budget as { sims: number }).sims, positions: 0, best: column, value: null, line: "", moves: [], tree: [], microseconds };
	}
	if (file !== "playouts") await load(net ? "net" : "load", file);
	if (mind.direct && !net) return ask<Thought>(`direct ${file} ${gone} ${at(line)}`);
	const id = "s" + ++searches;
	await ask(`think ${id} ${file} ${gone} ${at(line)} ${1 + Math.floor(Math.random() * 1e9)}`);
	try {
		const sims = mind.direct ? 1 : "sims" in budget ? budget.sims : 1e7, ms = "ms" in budget && !mind.direct ? budget.ms : 1e7;
		let used = 0, done = 0;
		for (;;) {
			const so = await ask<Thought>(`step ${id} ${sims - done} ${Math.max(1, Math.min(40, Math.round(ms - used)))} ${branches}`);
			used += so.microseconds / 1000;
			const now = { ...so, microseconds: used * 1000 };
			signal?.throwIfAborted();
			onProgress?.(now);
			done = so.simulations;
			if (done >= sims || used >= ms) return now;
		}
	} finally { void ask("drop " + id); }
}
