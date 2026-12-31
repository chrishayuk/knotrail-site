/**
 * The discovery experiment, small enough to run in a page. The learner sees only which cells each side occupies just before a game ends.
 * It looks for sets of two to six cells that no side ever fills, although every set with one cell fewer is often seen.
 * It is told nothing about lines. The game knows what ends it, and the learner is not shown that.
 */
export type Game = { w: number; h: number; k: number; gravity: boolean };
/** One unfinished board: 0 empty, 1 and 2 the two sides. Cell 0 is bottom left. */
export type Seen = number[];
/** A small seeded generator, so that a run can be repeated. */
export function random(seed: number): () => number {
	return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** Random legal moves until the game ends. What is returned is the board before the last move. */
export function unfinished({ w, h, k, gravity }: Game, next: () => number): Seen {
	const cells: number[] = Array(w * h).fill(0);
	for (let ply = 0; ; ply++) {
		const legal: number[] = [];
		for (let c = 0; c < w * h; c++) if (!cells[c] && (!gravity || c < w || cells[c - w])) legal.push(c);
		const at = legal[Math.floor(next() * legal.length)], side = 1 + (ply % 2), x = at % w, y = Math.floor(at / w);
		const ends = [[1, 0], [0, 1], [1, 1], [1, -1]].some(([dx, dy]) => {
			let run = 1;
			for (const s of [1, -1]) for (let a = x + s * dx, b = y + s * dy; a >= 0 && a < w && b >= 0 && b < h && cells[b * w + a] === side; a += s * dx, b += s * dy) run++;
			return run >= k;
		});
		if (ends || legal.length === 1) return cells;
		cells[at] = side;
	}
}
/** Cells as [across, up], from the shape's own corner. */
export type Shape = [number, number][];
export const enough = (games: number) => Math.max(32, Math.ceil(games / 10));
export class Observations {
	readonly planes: Uint32Array[]; readonly words: number;
	constructor(readonly w: number, readonly h: number, readonly boards: Seen[]) {
		this.words = Math.ceil(boards.length / 16);
		this.planes = Array.from({ length: w * h }, () => new Uint32Array(this.words));
		boards.forEach((cells, i) => cells.forEach((v, c) => { if (v) { const bit = 2 * i + v - 1; this.planes[c][bit >>> 5] |= 1 << (bit & 31); } }));
	}
	/** How often the least common part of a shape was seen, over every place and its mirror image. Null as soon as the whole shape is seen. */
	support(xs: Int32Array, ys: Int32Array, n: number, width: number, height: number): number | null {
		const { w, h, words, planes } = this, hits = HITS, refs = REFS, prefix = PREFIX;
		for (let j = 0; j < n; j++) hits[j] = 0;
		for (let y = 0; y <= h - height; y++) for (let x = 0; x <= w - width; x++) for (let mirror = 0; mirror < 2; mirror++) {
			for (let j = 0; j < n; j++) refs[j] = planes[(y + ys[j]) * w + x + (mirror ? width - 1 - xs[j] : xs[j])];
			for (let q = 0; q < words; q++) {
				let all = -1;
				for (let j = 0; j < n; j++) { prefix[j] = all; all &= refs[j][q]; }
				if (all) return null;
				let rest = -1;
				for (let j = n - 1; j >= 0; j--) { const v = prefix[j] & rest; if (v) hits[j] += bits(v); rest &= refs[j][q]; }
			}
		}
		let least = hits[0];
		for (let j = 1; j < n; j++) if (hits[j] < least) least = hits[j];
		return least;
	}
	/** One shape that a person drew. */
	test(shape: Shape): { least: number | null; boards: number[] } {
		const xs = shape.map((p) => p[0]), ys = shape.map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), width = Math.max(...xs) - x0 + 1, height = Math.max(...ys) - y0 + 1;
		// The drawing grid has its own origin. Match the same translated shape used for support.
		const own: Shape = shape.map(([x, y]) => [x - x0, y - y0]);
		const boards = this.boards.flatMap((_, i) => (this.places(own, i).length ? [i] : []));
		return { boards, least: this.support(Int32Array.from(xs, (v) => v - x0), Int32Array.from(ys, (v) => v - y0), shape.length, width, height) };
	}
	/** Where one side fills the whole shape, or its mirror image, on one board. */
	places(shape: Shape, board: number): number[][] {
		const { w, h } = this, cells = this.boards[board], width = Math.max(...shape.map((p) => p[0])), found: number[][] = [];
		for (const s of [1, -1]) for (let x = -width; x < w + width; x++) for (let y = 0; y < h; y++) {
			const at = shape.map(([a, b]) => [x + s * a, y + b]);
			if (at.some(([a, b]) => a < 0 || a >= w || b >= h)) continue;
			const ids = at.map(([a, b]) => b * w + a);
			if (cells[ids[0]] && ids.every((c) => cells[c] === cells[ids[0]])) found.push(ids);
		}
		return found;
	}
	/** Every candidate there is. Shapes that differ by a shift or a mirror image are one candidate. */
	*mine(): Generator<{ total: number; absent: number; kept: Shape[]; last: boolean }> {
		const { w, h } = this, cells = w * h, xs = new Int32Array(6), ys = new Int32Array(6), ax = new Int32Array(6), picks = new Int32Array(6), kept: Shape[] = [], need = enough(this.boards.length);
		let total = 0, absent = 0, n = 1, since = 0;
		picks[0] = 0;
		// Depth first over increasing cells. The first cell is on the bottom row, so a shape is met at one height only.
		while (n > 0) {
			const cell = picks[n - 1];
			if (cell >= (n === 1 ? w : cells)) { n--; if (n) picks[n - 1]++; continue; }
			ax[n - 1] = cell % w; ys[n - 1] = Math.floor(cell / w);
			if (n >= 2) {
				let low = w, high = 0;
				for (let j = 0; j < n; j++) { if (ax[j] < low) low = ax[j]; if (ax[j] > high) high = ax[j]; }
				if (low === 0 && canonical(ax, ys, n, high)) {
					total++;
					for (let j = 0; j < n; j++) xs[j] = ax[j];
					const least = this.support(xs, ys, n, high + 1, ys[n - 1] + 1);
					if (least !== null) { absent++; if (least >= need) kept.push(Array.from({ length: n }, (_, j) => [xs[j], ys[j]] as [number, number])); }
					if (++since === 4096) { since = 0; yield { total, absent, kept, last: false }; }
				}
			}
			if (n < 6) { picks[n] = cell + 1; n++; } else picks[n - 1]++;
		}
		yield { total, absent, kept, last: true };
	}
}
const HITS = new Int32Array(6), PREFIX = new Int32Array(6), REFS: Uint32Array[] = Array(6);
function bits(v: number): number { v -= (v >>> 1) & 0x55555555; v = (v & 0x33333333) + ((v >>> 2) & 0x33333333); return Math.imul((v + (v >>> 4)) & 0x0f0f0f0f, 0x01010101) >>> 24; }
/** Of a shape and its mirror image, keep one: the one whose cells, read as a number, are smaller. */
function canonical(xs: Int32Array, ys: Int32Array, n: number, high: number): boolean {
	for (let row = ys[n - 1]; row >= 0; row--) {
		let own = 0, other = 0;
		for (let j = 0; j < n; j++) if (ys[j] === row) { own |= 1 << xs[j]; other |= 1 << (high - xs[j]); }
		if (own !== other) return own < other;
	}
	return true;
}
/** The way the records write a shape: a number in base 16 with eight cells to a row. */
export const written = (shape: Shape) => shape.reduce((n, [x, y]) => n | (1n << BigInt(8 * y + x)), 0n).toString(16);
export function read(mask: string): Shape {
	const n = BigInt("0x" + mask), shape: Shape = [];
	for (let i = 0; i < 64; i++) if ((n >> BigInt(i)) & 1n) shape.push([i % 8, i >> 3]);
	return shape;
}
