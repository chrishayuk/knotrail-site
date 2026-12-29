import { load as over, MemoryFiles } from "./files";

/** A graph that was learned: how its fingerprint begins, and what it says one coin weighs. */
export type Learned = [graph: string, grams: number];
export type State = { trust: "unquestioned" | "doubtful" | "relearning" | "unknown"; baskets: [coins: number, grams: number][]; learned: Learned[]; replaced: { branch: string; learned: Learned[] }[] };
export type Build = "good" | "bad";
export type Scales = {
	/** Close what is open and go on with its files as of the last save, or with none. Every call makes a new engine that knows nothing else. */
	open(build: Build, files?: Uint8Array): Promise<State>;
	/** refused says that Knotrail takes nothing in, because what was learned is in doubt. */
	weigh(count: number): State & { taken: number; refused: boolean };
	save(): State;
	/** Have a program that was built well learn everything a second time, and compare. */
	check(): State & { same: boolean };
	/** Learn every graph again from what the scales were told. */
	again(): State & { again: number };
	files(): Uint8Array;
};
export async function load(bytes: BufferSource | WebAssembly.Module): Promise<Scales> {
	const compiled = bytes instanceof WebAssembly.Module ? bytes : await WebAssembly.compile(bytes);
	let files = new MemoryFiles(), play: ((input: string) => unknown) | null = null;
	const ask = <T,>(input: string) => {
		if (!play) throw new Error("Nothing is open.");
		const reply = play(input) as T | { error: string };
		if (reply && typeof reply === "object" && "error" in reply) throw new Error(reply.error);
		return reply as T;
	};
	return {
		open: async (build, kept) => {
			const next = kept ? MemoryFiles.restore(kept) : new MemoryFiles(), engine = await over(compiled, next);
			files = next; play = engine;
			return ask("open " + build);
		},
		weigh: (count) => ask("weigh " + count),
		save: () => ask("save"),
		check: () => ask("check"),
		again: () => ask("again"),
		files: () => files.snapshot(),
	};
}
let compiling: Promise<WebAssembly.Module> | null = null;
export function scales(): Promise<Scales> {
	return (compiling ??= fetch("/doubt.wasm").then(async (file) => {
		if (!file.ok) throw new Error("missing");
		return WebAssembly.compile(await file.arrayBuffer());
	}).catch((e) => { compiling = null; throw e; })).then(load);
}
