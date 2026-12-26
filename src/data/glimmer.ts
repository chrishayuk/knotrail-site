import raw from "./glimmer.json";

export type GlimmerStep = { id: number; layer: number; name: string; reads: number[]; simpler: boolean };
const NAMES: Record<string, string> = {
	attn_q: "What is each word looking for?", attn_k: "What can each word offer?", attn_v: "What does each word say?",
	attn_gate: "How much should get through?", attn_output: "Mix the results", ffn_gate: "What matters here?", ffn_up: "Spread out the details", ffn_down: "Pull them back together",
	token_embd: "Turn words into numbers", output: "Score every possible next word",
};
const KINDS: Record<string, string> = { rms: "Even out the numbers", view: "Split into smaller groups", rotate: "Mark where each word is", read: "Look back at earlier words", sigmoid: "Squeeze between 0 and 1", silu: "Turn down the negatives", multiply: "Let that much through", add: "Add it to what we had", scale: "Resize the numbers", tanh: "Keep the scores in range" };

export const GLIMMER: GlimmerStep[] = raw.steps.map(([layer, kind, reads, key, simpler], i) => {
	const name = NAMES[key as string] ?? KINDS[kind as string];
	if (!name) throw new Error("A step of Glimmer has no plain name: " + kind + " " + key);
	return { id: i + 1, layer: layer as number, name, reads: reads as number[], simpler: simpler === 1 };
});
export const LAYERS = 52;
type Guess = [text: string, percent: number];
export const RUN = raw.run as { at: number; ran: number; again: number; undo: number; before: Guess[]; after: Guess[] };
export const WIRES = GLIMMER.reduce((n, s) => n + s.reads.length, 0);
/** How many blocks of numbers the steps use. */
export const BLOCKS = new Set(raw.steps.filter((s) => s[3]).map((s) => s[0] + " " + s[3])).size;

/** A step and everything that needs it, directly or not. Steps only read earlier ones, so one pass is enough. */
export function affected(from: number): Set<number> {
	const hit = new Set([from]);
	for (const s of GLIMMER) if (s.id > from && s.reads.some((r) => hit.has(r))) hit.add(s.id);
	return hit;
}
