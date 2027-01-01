/** Byte pair encoding on lower-case words, small enough to read. */
export type Merge = [left: string, right: string, seen: number];

function join(pieces: string[], left: string, right: string) {
	const out: string[] = [];
	for (const piece of pieces) {
		if (out.length && out[out.length - 1] === left && piece === right) out[out.length - 1] += piece;
		else out.push(piece);
	}
	return out;
}
/** Glue the commonest neighbouring pair, then count again. The first pair found wins a tie. */
export function learn(text: string, merges: number): Merge[] {
	const counts = new Map<string, number>();
	for (const [word] of text.toLowerCase().matchAll(/[a-z]+/g)) counts.set(word, (counts.get(word) ?? 0) + 1);
	let words = Array.from(counts, ([word, n]) => ({ pieces: Array.from(word), n }));
	const rules: Merge[] = [];
	while (rules.length < merges) {
		const pairs = new Map<string, Merge>();
		for (const { pieces, n } of words)
			for (let i = 0; i + 1 < pieces.length; i++) {
				const key = pieces[i] + " " + pieces[i + 1];
				const pair = pairs.get(key);
				if (pair) pair[2] += n;
				else pairs.set(key, [pieces[i], pieces[i + 1], n]);
			}
		let best: Merge | undefined;
		for (const pair of pairs.values()) if (!best || pair[2] > best[2]) best = pair;
		if (!best) break;
		const [left, right] = best;
		rules.push(best);
		words = words.map((w) => ({ pieces: join(w.pieces, left, right), n: w.n }));
	}
	return rules;
}
export function split(word: string, rules: Merge[]) {
	return rules.reduce((pieces, [left, right]) => join(pieces, left, right), Array.from(word));
}
