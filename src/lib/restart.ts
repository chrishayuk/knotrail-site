import { load as over, MemoryFiles } from "./files";

/** The steps of a day, as the engine numbers them. */
export const STEP = { broken: 3, taken: 4 } as const;
/** Steps that every day has. */
export const STEPS_A_DAY = 8;
/** One evening. A number is null while its result is not here. */
export type Day = { sold: number | null; broken: number | null; taken: number | null; arriving: number | null; shelf: number | null; total: number | null; report: boolean };
/** What a call did, as the engine counts it: steps that ran, by day, and how many of them the engine counts as bringing back what a limit had dropped. What was forgotten on purpose counts as ordinary work since v0.10.0. */
export type Work = { ran: number[]; restored: number };
export type Answer = { shelf: number; total: number; provenance: string };
export type Saved = { entries: number; results: number; bytes: number; held: number };
/** The shop as it stands: the graph's fingerprint, results that are here and results that are lost. */
export type State = { graph: string; here: number; lost: number; days: Day[] };
type Raw = Omit<State, "days"> & { days: [number | null, number | null, number | null, number | null, number | null, number | null, boolean][] };
export type Shop = {
	/** Go on with what these files hold, or begin a new shop. Every call makes a new engine that knows nothing else. */
	open(files?: Uint8Array, room?: number): Promise<State>;
	days(count: number): State & { work: Work };
	ask(day: number): State & { answer: Answer; work: Work };
	rebuild(day: number): State & { work: Work };
	correct(day: number, step: number, value: number): State & { work: Work };
	restore(day: number, step: number): State & { work: Work };
	save(): State & { saved: Saved };
	checkpoint(): State & { checkpoint: { day: number; results: number } };
	forget(): State & { saved: Saved };
	/** Every file as one piece, as of the last save. */
	files(): Uint8Array;
	/** Let go of the engine and all that it has in memory. */
	close(): void;
};
export const sum = (work: Work) => work.ran.reduce((all, n) => all + n, 0);
/** The days on which something ran. */
export const touched = (work: Work) => work.ran.flatMap((n, day) => (n ? [day] : []));

const state = <T extends Raw>(raw: T) => ({ ...raw, days: raw.days.map(([sold, broken, taken, arriving, shelf, total, report]): Day => ({ sold, broken, taken, arriving, shelf, total, report })) });

export async function load(bytes: BufferSource | WebAssembly.Module): Promise<Shop> {
	const compiled = bytes instanceof WebAssembly.Module ? bytes : await WebAssembly.compile(bytes);
	let files = new MemoryFiles(), play: ((input: string) => unknown) | null = null;
	const ask = <T,>(input: string) => {
		if (!play) throw new Error("Nothing is open.");
		const reply = play(input) as (Raw & T) | { error: string };
		if ("error" in reply) throw new Error(reply.error);
		return state(reply);
	};
	return {
		open: async (kept, room) => {
			const next = kept ? MemoryFiles.restore(kept) : new MemoryFiles(), engine = await over(compiled, next);
			const found = engine(room === undefined ? "open" : "open " + room) as Raw | { error: string };
			if ("error" in found) throw new Error(found.error);
			files = next; play = engine;
			return state(found);
		},
		days: (count) => ask("days " + count),
		ask: (day) => ask("ask " + day),
		rebuild: (day) => ask("rebuild " + day),
		correct: (day, step, value) => ask(`correct ${day} ${step} ${value}`),
		restore: (day, step) => ask(`restore ${day} ${step}`),
		save: () => ask("save"),
		checkpoint: () => ask("checkpoint"),
		forget: () => ask("forget"),
		files: () => files.snapshot(),
		close: () => { play = null; files = new MemoryFiles(); },
	};
}
let compiling: Promise<WebAssembly.Module> | null = null;
/** One more shop. All of them share one compiled engine. */
export function shop(): Promise<Shop> {
	return (compiling ??= fetch("/restart.wasm").then(async (file) => {
		if (!file.ok) throw new Error("missing");
		return WebAssembly.compile(await file.arrayBuffer());
	}).catch((e) => { compiling = null; throw e; })).then(load);
}
