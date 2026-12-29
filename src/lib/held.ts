import { load as engine } from "./engine";

export type Total = { total: number; provenance: string };
/** The run after a request. Bytes are those that its program asked for, now and at most during the request. Operations are the engine's count: those the request was about, and those that only brought back what had been let go. */
export type Meters = { ticks: number; from: number; bytes: number; peak: number; asked: number; restored: number; answer: Total | null };
export type Run = {
	/** Begin anew. Hold the results of so many readings, or of all. */
	start(held?: number): Meters;
	read(count: number): Meters;
	/** The first meter had used more, so many readings back. */
	correct(back: number, more: number): Meters;
	/** As if nobody had corrected anything. */
	back(): Meters;
};
export async function load(bytes: BufferSource): Promise<Run> {
	const play = await engine(bytes);
	const ask = (input: string) => {
		const reply = play(input) as Meters | { error: string };
		if ("error" in reply) throw new Error(reply.error);
		return reply;
	};
	return { start: (held) => ask(held === undefined ? "start" : "start " + held), read: (count) => ask("read " + count), correct: (back, more) => ask(`correct ${back} ${more}`), back: () => ask("back") };
}
let loading: Promise<ArrayBuffer> | null = null;
/** One more run, with a memory of its own. */
export function meters(): Promise<Run> {
	return (loading ??= fetch("/held.wasm").then((file) => {
		if (!file.ok) throw new Error("missing");
		return file.arrayBuffer();
	}).catch((e) => { loading = null; throw e; })).then(load);
}
