import { load as over, MemoryFiles } from "./files";

/** One tick as the graph had it. A weight is null while the model does not read that sensor. */
export type Tick = { tick: number; truth: number; guess: number; error: number; weights: (number | null)[]; added: number; graph: string };
export type Work = { ran: number; kept: number; graphs: number };
/** The machine behaves differently, its output is measured less exactly, and sensors that are switched off. */
export type World = { changed: boolean; noisy: boolean; off: boolean[] };
/** The switches in the order the engine knows them: the two of the world, then one for each sensor. */
export const SWITCHES = ["changed", "noisy", "off0", "off1", "off2"] as const;
/** What opening found: the ticks that were kept and what was set at each, and what resuming cost. resumed is null for a new graph. */
export type Opened = { ticks: Tick[]; worlds: World[]; resumed: Work | null };
/** What one save added: Knotrail's own count of entries in the log, results and their bytes, and the learned graphs. */
export type Saved = { entries: number; results: number; bytes: number; graphs: number };
export type Learner = {
	/** Start over with nothing kept, or go on from the files of a save. Every call makes a new engine. */
	open(snapshot?: Uint8Array): Promise<Opened>;
	step(world: World): { at: Tick } & Work;
	whatIf(from: number, moved: number): { ticks: Tick[] } & Work;
	/** Save into Knotrail's repository. Ticks after the last save are lost with the page. */
	save(): Saved;
	/** Save with a checkpoint: Knotrail learns everything again from what it was told, compares, and keeps the receipt. */
	checkpoint(): { ticks: number; results: number };
	/** Every file of the repository as one piece, as of the last save. */
	snapshot(): Uint8Array;
};

export const CALM: World = { changed: false, noisy: false, off: [false, false, false] };
const text = (w: World) => [w.changed, w.noisy, ...w.off].map(Number).join("");
const world = (digits: string): World => { const on = [...digits].map((d) => d === "1"); return { changed: on[0], noisy: on[1], off: on.slice(2) }; };
/** The switches of a world as the engine counts them. */
export const switches = (w: World) => [w.changed, w.noisy, ...w.off];

/** The engine over files in memory. Nothing is opened yet. */
export async function load(bytes: BufferSource | WebAssembly.Module): Promise<Learner> {
	const compiled = bytes instanceof WebAssembly.Module ? bytes : await WebAssembly.compile(bytes);
	let files = new MemoryFiles(), play: ((input: string) => unknown) | null = null;
	const ask = <T,>(input: string) => {
		if (!play) throw new Error("Nothing is open.");
		const reply = play(input) as T | { error: string };
		if (reply && typeof reply === "object" && "error" in reply) throw new Error(reply.error);
		return reply as T;
	};
	return {
		// A new instance each time: the one before holds the files it had open.
		open: async (snapshot) => {
			const next = snapshot ? MemoryFiles.restore(snapshot) : new MemoryFiles(), engine = await over(compiled, next);
			const found = engine("o") as { ticks: Tick[]; worlds: string[]; resumed: Work | null } | { error: string };
			if ("error" in found) throw new Error(found.error);
			files = next; play = engine;
			return { ticks: found.ticks, worlds: found.worlds.map(world), resumed: found.resumed };
		},
		step: (w) => ask("s" + text(w)),
		whatIf: (from, moved) => ask(`w${from},${moved}`),
		save: () => ask<{ saved: Saved }>("v").saved,
		checkpoint: () => ask<{ checkpoint: { ticks: number; results: number } }>("c").checkpoint,
		snapshot: () => files.snapshot(),
	};
}
let compiling: Promise<WebAssembly.Module> | null = null;
export function learner(): Promise<Learner> {
	return (compiling ??= fetch("/learner.wasm").then(async (file) => {
		if (!file.ok) throw new Error("missing");
		return WebAssembly.compile(await file.arrayBuffer());
	}).catch((e) => { compiling = null; throw e; })).then(load);
}
