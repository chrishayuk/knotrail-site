import { load as engine } from "./engine";

/** The two learners of /learn. Knotrail Learn runs them in the browser: see playground/lessons. */
export type Topic = "related" | "unrelated";
export type Rule = { first: number; steps: ["Both" | "Either", number][] };
type Seen = { eligible: boolean; pin: string; output: string; measures: [string, number | null][] };
export type Trace = { initial: Seen; ready: Seen; steps: { scope: Record<string, string>; budget: { ideas: number }; result: { pin: string; tried: number; rule: Rule | null } }[]; end: Seen };
/** What Knotrail Learn's compare returns. control may build on the known rule, withheld may not. */
export type Pair = { control: Trace; withheld: Trace; withheld_minus_control: { equal: number; improved: number; degraded: number; gained_coverage: number; lost_coverage: number }; control_replay_exact: boolean; withheld_replay_exact: boolean };

export const CARDS = 16, MOST = 100;
export const QUALITIES = ["amber", "blue", "round", "square", "big", "small", "striped", "plain"];
/** The number of the rule that both know, in the graph. The qualities are 1 to 8. */
export const KNOWN = 20;
export const has = (card: number, quality: number) => (((card >> (quality >> 1)) & 1) === 1) === (quality % 2 === 0);
export const LESSONS: Record<Topic, { name: string; rule: string; budget: number; yes: (card: number) => boolean }> = {
	related: { name: "Builds on the old rule", rule: "Amber and round, or big", budget: 40, yes: (c) => (has(c, 0) && has(c, 2)) || has(c, 4) },
	unrelated: { name: "Something else", rule: "Big and striped", budget: 52, yes: (c) => has(c, 4) && has(c, 6) },
};
export const known = (card: number) => has(card, 0) && has(card, 2);
/** A learned rule in words, in the order in which it was put together. */
export function words({ first, steps }: Rule) {
	const part = (id: number) => (id === KNOWN ? "the old rule" : QUALITIES[id - 1]);
	const text = steps.reduce((all, [join, id], i) => all + (join === "Both" ? " and " : i || first === KNOWN ? ", or " : " or ") + part(id), part(first));
	return text[0].toUpperCase() + text.slice(1);
}
export const right = (seen: Seen, which: "known" | "new") => { const all = seen.measures.filter(([id]) => id.startsWith(which + " ")); return all.every((m) => m[1] === null) ? null : all.filter((m) => m[1] === 1).length; };

export type Teach = (topic: Topic, budget: number) => Pair;
export async function load(bytes: BufferSource): Promise<Teach> {
	const play = await engine(bytes);
	return (topic, budget) => {
		const reply = play((topic === "related" ? "r" : "u") + budget) as Pair | { error: string };
		if ("error" in reply) throw new Error(reply.error);
		return reply;
	};
}
let loading: Promise<Teach> | null = null;
export function lessons(): Promise<Teach> {
	return (loading ??= fetch("/lessons.wasm").then(async (file) => {
		if (!file.ok) throw new Error("missing");
		return load(await file.arrayBuffer());
	}).catch((e) => { loading = null; throw e; }));
}
