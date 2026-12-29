import { load as over, MemoryFiles } from "./files";

/** The kinds of fruit, in the order of the engine, and about what one weighs. */
export const FRUIT = [{ one: "apple", many: "apples", about: 150 }, { one: "pear", many: "pears", about: 180 }, { one: "plum", many: "plums", about: 60 }] as const;
/** The delivery, counted from 0, that somebody counted wrongly, its kind of fruit, and how many there were. */
export const WRONG = { delivery: 3, fruit: 1, count: 5 } as const;
/** A graph that was learned: how its fingerprint begins, and the grams it says for one of each kind. */
export type Learned = { graph: string; grams: number[] };
/** The steps that ran, by delivery and the engine's number of the step, and the graphs that were learned. */
export type Work = { ran: [delivery: number, step: number][]; graphs: number };
/** here counts the results in memory for each delivery. knows is read from the present graph. */
export type State = { deliveries: [count: number, grams: number][][]; here: number[]; knows: number[]; told: Learned[]; corrected: Learned[] };
export type Recalled = { told: [count: number, grams: number][]; guessed: number[]; total: number };
export type Scales = {
	look(): State;
	learn(count: number): State & { work: Work };
	/** Let the results of every delivery but the last go. */
	forget(): State;
	recall(delivery: number): State & { recalled: Recalled; work: Work };
	correct(delivery: number, fruit: number, count: number): State & { work: Work };
	/** The kinds of fruit whose connection differs between the last graphs of the two branches. */
	compare(): State & { differ: number[] };
};
/** The row of a step: a kind of fruit, or 3 for the total. */
export const row = (step: number) => (step === 1 ? FRUIT.length : Math.floor(step / 10) - 1);

/** Every call makes new scales that know nothing yet. */
export async function load(bytes: BufferSource | WebAssembly.Module): Promise<Scales> {
	const compiled = bytes instanceof WebAssembly.Module ? bytes : await WebAssembly.compile(bytes);
	const play = await over(compiled, new MemoryFiles());
	const ask = <T,>(input: string) => {
		const reply = play(input) as T | { error: string };
		if (reply && typeof reply === "object" && "error" in reply) throw new Error(reply.error);
		return reply as T;
	};
	ask("open");
	return {
		look: () => ask("look"),
		learn: (count) => ask("learn " + count),
		forget: () => ask("forget"),
		recall: (delivery) => ask("recall " + delivery),
		correct: (delivery, fruit, count) => ask(`correct ${delivery} ${fruit} ${count}`),
		compare: () => ask("compare"),
	};
}
let compiling: Promise<WebAssembly.Module> | null = null;
export function scales(): Promise<Scales> {
	return (compiling ??= fetch("/remains.wasm").then(async (file) => {
		if (!file.ok) throw new Error("missing");
		return WebAssembly.compile(await file.arrayBuffer());
	}).catch((e) => { compiling = null; throw e; })).then(load);
}
