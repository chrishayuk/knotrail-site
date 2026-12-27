import { load as engine } from "./engine";

/** One day of the café as one timeline has it. Money is in pence. */
export type Day = { wanted: number; far: boolean; arriving: number; served: number; turnedAway: number; left: number; ordered: number; orderedFar: boolean; profit: number; total: number };
/** A timeline: its days, and where its next orders go. */
export type Line = { far: boolean; days: Day[] };
/** What following a change to the past cost, day by day, and what it cost to give a new timeline the days of the first. */
export type Work = { ran: number[]; kept: number[]; copied: number };
export type Cafe = { days: number; lines: Line[]; work?: Work };
export type Timelines = { restart(): Cafe; nextDay(): Cafe; orderFrom(line: number, far: boolean): Cafe; supplier(day: number): Cafe; fair(day: number): Cafe };
export const MOST_DAYS = 14, STEPS_A_DAY = 10, TARGET = 120, FAIR = 60;

export async function load(bytes: BufferSource): Promise<Timelines> {
	const play = await engine(bytes);
	const ask = (input: string) => {
		const reply = play(input) as Cafe | { error: string };
		if ("error" in reply) throw new Error(reply.error);
		return reply;
	};
	return { restart: () => ask("n"), nextDay: () => ask("d"), orderFrom: (line, far) => ask("o" + line + (far ? 1 : 0)), supplier: (day) => ask("s" + day), fair: (day) => ask("f" + day) };
}
let loading: Promise<Timelines> | null = null;
export function timelines(): Promise<Timelines> {
	return (loading ??= fetch("/timelines.wasm").then(async (file) => {
		if (!file.ok) throw new Error("missing");
		return load(await file.arrayBuffer());
	}).catch((e) => { loading = null; throw e; }));
}
