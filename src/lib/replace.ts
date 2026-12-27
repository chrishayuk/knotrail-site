import { load as engine } from "./engine";

/** What a trial found: what each version showed for each input, and where the part touches the rest. */
export type Trial = { verdict: "accepted" | "rejected" | "insufficient" | "other"; why: string; differs: number; before: (number | null)[]; after: (number | null)[]; region: number[]; candidate: number[]; reads: number; readers: number };
/** The graph in use. published is the offer in use, or -1. */
export type Sheet = { x: number; shown: number | null; steps: number[]; ran: number[]; kept: number; graph: string; published: number; trial?: Trial };
export type Replace = { restart(): Sheet; put(x: number): Sheet; tryOut(offer: number, inputs: number[]): Sheet; use(offer: number, inputs: number[]): Sheet; askAgain(inputs: number[]): Sheet; takeBack(): Sheet };

/** The same as in playground/replace/src/lib.rs: times and plus. The first is right. The second is right for 2 only. */
export const OFFERS = [{ name: "4x + 4", of: (x: number) => 4 * x + 4 }, { name: "6x", of: (x: number) => 6 * x }];
export const NEEDED = 3;
/** What the four steps work out, by hand. */
export const sum = (x: number) => (x + 2) ** 2 - x ** 2;

export async function load(bytes: BufferSource): Promise<Replace> {
	const play = await engine(bytes);
	const ask = (input: string) => {
		const reply = play(input) as Sheet | { error: string };
		if ("error" in reply) throw new Error(reply.error);
		return reply;
	};
	return { restart: () => ask("n"), put: (x) => ask("x" + x), tryOut: (offer, inputs) => ask("t" + [offer, ...inputs].join(",")), use: (offer, inputs) => ask("p" + [offer, ...inputs].join(",")), askAgain: (inputs) => ask("a" + inputs.join(",")), takeBack: () => ask("b") };
}
let loading: Promise<Replace> | null = null;
export function replace(): Promise<Replace> {
	return (loading ??= fetch("/replace.wasm").then(async (file) => {
		if (!file.ok) throw new Error("missing");
		return load(await file.arrayBuffer());
	}).catch((e) => { loading = null; throw e; }));
}
