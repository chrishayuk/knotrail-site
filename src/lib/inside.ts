import { load as engine } from "./engine";
import { words, type Words } from "./bpe";

/** What one call cost, what the model now says comes next, and what happened to each operation that was reached. */
export type Step = { ran: number; reused: number; examined: number; micros: number; top: [token: number, logProbability: number][]; digest: string; events: [id: number, outcome: number][] };
/** One tick of the model that learns while it reads. Losses are in nats, and null at the first token. */
export type Read = { tick: number; token: number; loss: number | null; trained: number | null; scales: number[]; bonus: number | null; recalled: number | null; starts: boolean; top: [token: number, logProbability: number][] };
export type Work = { ran: number; kept: number; graphs: number; micros: number };
export type Reader = {
	/** Read one more token, and learn from what had been expected. */
	read(token: number): { read: Read; work: Work };
	/** Every tick from one on, had another token come there. Nothing is kept of it. */
	whatIf(tick: number, token: number): { reads: Read[]; work: Work };
};
/** The longest text the reader takes, in tokens. */
export const LONGEST = 200;
export type Inside = Words & {
	/** A new graph that has read nothing. The one before is gone. */
	reader(): Reader;
	/** A new text. Changes are followed only as far as numbers change. */
	run(tokens: number[]): Step;
	append(token: number): Step;
	/** Exchange the two operands of an addition, or put them back. */
	exchange(id: number): Step;
	/** Zeros in place of a result, or the result back. */
	zero(id: number, on: boolean): Step;
	value(id: number): { digest: string; row: number[] };
};
/** Operations at each position: the token, its place, their sum, eight for each of eight layers, and a last scaling. */
export const LAYERS = 8, PER_LAYER = 8, STRIDE = 4 + PER_LAYER * LAYERS, MOST = 64, SCORES = 1 + MOST * STRIDE;
const PARTS = ["scaling before attention", "key", "value", "attention", "sum with attention", "scaling before feed forward", "feed forward", "sum with feed forward"];
export type Place = { position: number; offset: number; layer: number; part: number; name: string; addition: boolean; input: boolean };
/** Where an operation sits, from its id. */
export function place(id: number): Place {
	const position = Math.floor((id - 1) / STRIDE), offset = (id - 1) % STRIDE, inner = offset >= 3 && offset < STRIDE - 1;
	const layer = inner ? Math.floor((offset - 3) / PER_LAYER) : -1, part = inner ? (offset - 3) % PER_LAYER : -1;
	const name = offset === 0 ? "the token" : offset === 1 ? "its place in the text" : offset === 2 ? "token plus place" : inner ? PARTS[part] : "last scaling";
	return { position, offset, layer, part, name, addition: offset === 2 || part === 4 || part === 7, input: offset < 2 };
}
export const idOf = (position: number, offset: number) => 1 + position * STRIDE + offset;
/** Whether an outcome means the operation was worked out again, was put aside for zeros, or was looked at and kept. */
export const outcome = (code: number) => (code === 1 ? "ran" : code === 7 ? "replaced" : code === 0 || code === 8 ? "none" : "kept");

export async function load(wasm: BufferSource, config: Uint8Array, tensors: Uint8Array, merges: string): Promise<Inside> {
	const play = await engine(wasm);
	const ask = <T,>(input: string | Uint8Array) => {
		const reply = play(input) as T | { error: string };
		if (reply && typeof reply === "object" && "error" in reply) throw new Error(reply.error);
		return reply as T;
	};
	// The length of config.json, config.json, then the weights.
	const model = new Uint8Array(4 + config.length + tensors.length);
	new DataView(model.buffer).setUint32(0, config.length, true);
	model.set(config, 4); model.set(tensors, 4 + config.length);
	ask(model);
	const reader = (): Reader => { ask("reader"); return { read: (token) => ask("read " + token), whatIf: (tick, token) => ask("whatif " + tick + " " + token) }; };
	return { ...words(merges), reader, run: (tokens) => ask("early " + tokens.join(" ")), append: (token) => ask("append " + token), exchange: (id) => ask("exchange " + id), zero: (id, on) => ask((on ? "zero " : "restore ") + id), value: (id) => ask("value " + id) };
}
export const FILES = "/tinystories-1m/";
export async function inside(): Promise<Inside> {
	const get = async (path: string) => { const file = await fetch(path); if (!file.ok) throw new Error("missing"); return file; };
	const [wasm, config, tensors, merges] = await Promise.all([get("/inside.wasm"), get(FILES + "config.json"), get(FILES + "model.safetensors"), get(FILES + "merges.txt")]);
	return load(await wasm.arrayBuffer(), new Uint8Array(await config.arrayBuffer()), new Uint8Array(await tensors.arrayBuffer()), await merges.text());
}
