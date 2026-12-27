/** GPT-2's byte pair encoding, from merges.txt alone. TinyStories uses it. */
const plain = (b: number) => (b >= 33 && b <= 126) || (b >= 161 && b <= 172) || (b >= 174 && b <= 255);
const PIECES = /'s|'t|'re|'ve|'m|'ll|'d| ?\p{L}+| ?\p{N}+| ?[^\s\p{L}\p{N}]+|\s+(?!\S)|\s+/gu;
export type Words = { encode(text: string): number[]; decode(tokens: number[]): string };

export function words(merges: string): Words {
	const pairs = merges.split("\n").slice(1).filter(Boolean).map((line) => line.split(" "));
	// GPT-2 shows each byte as one printable character.
	const shown: string[] = [], byte = new Map<string, number>();
	for (let b = 0, n = 0; b < 256; b++) { shown[b] = String.fromCodePoint(plain(b) ? b : 256 + n++); byte.set(shown[b], b); }
	// Ids: the bytes in the order of their characters, then each merge, then the end of the text.
	const bytes = [...Array(256).keys()], order = bytes.filter(plain).concat(bytes.filter((b) => !plain(b)));
	const names = order.map((b) => shown[b]), ids = new Map(names.map((name, i) => [name, i])), rank = new Map<string, number>();
	pairs.forEach(([a, b], i) => { ids.set(a + b, 256 + i); names.push(a + b); rank.set(a + " " + b, i); });
	return {
		encode: (text) => {
			const out: number[] = [];
			for (const [piece] of text.matchAll(PIECES)) {
				let word = [...new TextEncoder().encode(piece)].map((b) => shown[b]);
				for (;;) {
					let best = Infinity, at = -1;
					for (let i = 0; i + 1 < word.length; i++) { const r = rank.get(word[i] + " " + word[i + 1]); if (r !== undefined && r < best) [best, at] = [r, i]; }
					if (at < 0) break;
					const a = word[at], b = word[at + 1], next: string[] = [];
					for (let i = 0; i < word.length; i++) { if (word[i] === a && word[i + 1] === b) { next.push(a + b); i++; } else next.push(word[i]); }
					word = next;
				}
				for (const w of word) out.push(ids.get(w)!);
			}
			return out;
		},
		// The last id is the end of the text, which has no bytes.
		decode: (tokens) => new TextDecoder().decode(new Uint8Array(tokens.flatMap((t) => [...(names[t] ?? "")].map((c) => byte.get(c)!)))),
	};
}
