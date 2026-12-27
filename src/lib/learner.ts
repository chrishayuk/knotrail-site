import { load as engine } from "./engine";

/** One tick as the graph had it. A weight is null while the model does not read that sensor. */
export type Tick = { tick: number; truth: number; guess: number; error: number; weights: (number | null)[]; added: number; graph: string };
export type Work = { ran: number; kept: number; graphs: number };
/** The machine behaves differently, its output is measured less exactly, and sensors that are switched off. */
export type World = { changed: boolean; noisy: boolean; off: boolean[] };
/** The switches in the order the engine knows them: the two of the world, then one for each sensor. */
export const SWITCHES = ["changed", "noisy", "off0", "off1", "off2"] as const;
export type Learner = { restart(): void; step(world: World): { at: Tick } & Work; whatIf(from: number, moved: number): { ticks: Tick[] } & Work };

export const CALM: World = { changed: false, noisy: false, off: [false, false, false] };
const text = (w: World) => [w.changed, w.noisy, ...w.off].map(Number).join("");
/** The switches of a world as the engine counts them. */
export const switches = (w: World) => [w.changed, w.noisy, ...w.off];

export async function load(bytes: BufferSource): Promise<Learner> {
	const play = await engine(bytes);
	const ask = <T,>(input: string) => {
		const reply = play(input) as T | { error: string };
		if (reply && typeof reply === "object" && "error" in reply) throw new Error(reply.error);
		return reply as T;
	};
	return { restart: () => void ask("n"), step: (world) => ask("s" + text(world)), whatIf: (from, moved) => ask(`w${from},${moved}`) };
}
let loading: Promise<Learner> | null = null;
export function learner(): Promise<Learner> {
	return (loading ??= fetch("/learner.wasm").then(async (file) => {
		if (!file.ok) throw new Error("missing");
		return load(await file.arrayBuffer());
	}).catch((e) => { loading = null; throw e; }));
}
