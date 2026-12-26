import { load as engine } from "./engine";

export type Added = { on: number[]; ran: number[]; kept: number };
export type Steps = { steps: number[]; ran: number; kept: number; nodes: number[] };
export type Games = { add(a: number, b: number): Added; maze(walls: string): Steps };

export async function load(bytes: BufferSource): Promise<Games> {
	const play = await engine(bytes);
	const ask = <T,>(text: string) => {
		const reply = play(text) as T | { error: string };
		if (reply && typeof reply === "object" && "error" in reply) throw new Error(reply.error);
		return reply as T;
	};
	const bits = (n: number) => [0, 1, 2, 3].map((i) => (n >> i) & 1).join("");
	return { add: (a, b) => ask<Added>("a" + bits(a) + bits(b)), maze: (walls) => ask<Steps>("m" + walls) };
}
let loading: Promise<Games> | null = null;
/** One copy for the page, however many demos ask for it. */
export function games(): Promise<Games> {
	return (loading ??= fetch("/games.wasm").then(async (file) => {
		if (!file.ok) throw new Error("missing");
		return load(await file.arrayBuffer());
	}).catch((e) => { loading = null; throw e; }));
}
