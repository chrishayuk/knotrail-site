import { load as engine } from "./engine";

/** The row after a change: what it shows and what the change cost. knows says whether the last step holds how its number was made. */
export type Row = { steps: number; left: number; right: number; leftFirst: boolean; early: boolean; total: number; last: number; looked: number; ran: number; kept: number; knows: boolean; found: boolean | null };
export type Steps = { start(steps: number): Row; swap(): Row; setRight(n: number): Row; follow(early: boolean): Row; why(): Row };
/** As many as a browser follows to the end in about a second. */
export const LIVE = 100_000;

export async function load(bytes: BufferSource): Promise<Steps> {
	const play = await engine(bytes);
	const ask = (input: string) => {
		const reply = play(input) as Row | { error: string };
		if ("error" in reply) throw new Error(reply.error);
		return reply;
	};
	return { start: (steps) => ask("n" + steps), swap: () => ask("s"), setRight: (n) => ask("r" + n), follow: (early) => ask(early ? "e" : "f"), why: () => ask("w") };
}
let loading: Promise<Steps> | null = null;
export function steps(): Promise<Steps> {
	return (loading ??= fetch("/steps.wasm").then(async (file) => {
		if (!file.ok) throw new Error("missing");
		return load(await file.arrayBuffer());
	}).catch((e) => { loading = null; throw e; }));
}
