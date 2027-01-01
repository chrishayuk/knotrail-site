import type { Phase } from "./machine";

/** The page's way to both machines. They run in this browser, in a worker, and nothing is sent anywhere. */
type Waiting = { done: (v: never) => void; fail: (e: Error) => void; part?: (v: never) => void };
let worker: Worker | undefined, last = 0;
const waiting = new Map<number, Waiting>();
function ask<T, P = never>(kind: string, w?: unknown, part?: (p: P) => void): Promise<T> {
	if (!worker) {
		worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
		worker.onmessage = ({ data }) => {
			const who = waiting.get(data.id);
			if (data.part !== undefined) { who?.part?.(data.part as never); return; }
			waiting.delete(data.id);
			if (data.error) who?.fail(new Error(data.error)); else who?.done(data.done as never);
		};
		worker.onerror = () => { for (const { fail } of waiting.values()) fail(new Error("The machines did not start.")); waiting.clear(); worker = undefined; };
	}
	return new Promise((done, fail) => { const id = ++last; waiting.set(id, { done, fail, part }); worker!.postMessage({ id, kind, with: w }); });
}
export type Compared = { done: number; right: number; sentences: number };
export type Spoken = { done: number; extra: number[] };
export type Without = { looked: number; answers: (number | null)[]; ms: number; nodes: number; rules: string[] };
export type Settled = { family: string; verb: string; order: [number, number] };
export type Three = { sentences: string[]; bootstrap: number; patterns: number; names: string[]; verbs: string[]; families: string[]; questions: { at: number; tree: string; settled: Settled[] }[] };
export type Asked = { done: number; of: number; right: number; common: number; extra: number; missed: number; settled: Settled[] };
export const learnThree = () => ask<Three>("three");
export const sayIt = (words: string) => ask<{ tree: string; ways: string[] } | null>("say", words);
export const askAbout = (ats: number[], part: (p: Asked) => void) => ask<Asked, Asked>("ask", ats, part);
export type Reading = { tree: string; full: string[] };
export const readings = (words: string) => ask<Reading[]>("readings", words);
export const readSentence = (words: string) => ask<string | null>("read", words);
export const writeMeaning = (tree: string) => ask<Phase>("write", tree);
export const compareAll = (part: (p: Compared) => void) => ask<Compared, Compared>("compare", undefined, part);
export const speakAll = (part: (p: Spoken) => void) => ask<Spoken, Spoken>("speak", undefined, part);
export const withoutLessons = (gone: number[]) => ask<Without>("without", gone);
/** For each of 64 learners, how many rules are wrong or missing after 150, 300, 600 and 1,200 replies. */
export const oneAtATime = (seed: number, part: (p: number[][]) => void) => ask<number[][], number[][]>("single", seed, part);
