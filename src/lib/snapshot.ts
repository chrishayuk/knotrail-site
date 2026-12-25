/**
 * A reader for ordered1 snapshots, small enough to run in the page.
 *
 * It decodes the bytes the released CLI wrote. It is an illustration, not a
 * second implementation of Knotrail: tests/cli.test.ts holds its answers to
 * the CLI's recorded output, for this one fixture.
 */
export type Edge = { target: number; port: number; role: string; origin: number; weight: number };
export type GridNode = { id: number; label: string; value: number; origin: number; edges: Edge[] };
export type Snapshot = { bytes: Uint8Array; root: string; parent: string; nodes: GridNode[]; uses: number };

export const ZERO = "0".repeat(64);
export const hex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
export const fromBase64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export async function digest(bytes: Uint8Array): Promise<string> {
	return hex(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes as Uint8Array<ArrayBuffer>)));
}

const REC = 48;
const text = (b: Uint8Array) => new TextDecoder().decode(b).replace(/\0+$/, "");

/** Where each section of a snapshot starts. The formulas are the format guide's. */
export function sections(n: number, e: number) {
	return { ids: 64, offsets: 64 + 8 * n, forward: 76 + 20 * n, inverse: 76 + 20 * n + 8 * e, records: 76 + 20 * n + 16 * e, end: 76 + 68 * n + 64 * e };
}

export function decode(bytes: Uint8Array): { parent: string; nodes: GridNode[]; uses: number } {
	const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
	if (text(bytes.slice(0, 8)) !== "QLMCSR01" || text(bytes.slice(24, 32)) !== "ordered1") throw new Error("Invalid");
	const n = v.getUint32(8, true);
	const e = v.getUint32(12, true);
	const at = sections(n, e);
	if (at.end !== bytes.length) throw new Error("Invalid");
	const u64 = (o: number) => Number(v.getBigUint64(o, true));
	const id = (row: number) => u64(at.ids + 8 * row);
	const nodes: GridNode[] = [];
	for (let i = 0; i < n; i++) {
		const body = at.records + v.getUint32(at.offsets + 4 * i, true);
		const first = v.getUint32(at.offsets + 4 * (n + 1) + 4 * i, true);
		const last = v.getUint32(at.offsets + 4 * (n + 1) + 4 * (i + 1), true);
		const edges: Edge[] = [];
		for (let s = 0; s < last - first; s++) {
			const pair = at.forward + 8 * (first + s);
			const rec = body + REC * (1 + s);
			edges.push({ target: id(v.getUint32(pair, true)), port: v.getUint32(pair + 4, true), role: text(bytes.slice(rec, rec + 32)), origin: u64(rec + 32), weight: v.getFloat64(rec + 40, true) });
		}
		nodes.push({ id: id(i), label: text(bytes.slice(body, body + 32)), origin: u64(body + 32), value: Number(v.getBigInt64(body + 40, true)), edges });
	}
	return { parent: hex(bytes.slice(32, 64)), nodes, uses: e };
}

export async function open(bytes: Uint8Array): Promise<Snapshot> {
	return { bytes, root: await digest(bytes), ...decode(bytes) };
}

/** A new complete snapshot with one target changed. The original is untouched. */
export async function repoint(g: Snapshot, source: number, slot: number, target: number): Promise<Uint8Array> {
	const row = g.nodes.findIndex((x) => x.id === source);
	const to = g.nodes.findIndex((x) => x.id === target);
	const edge = g.nodes[row]?.edges[slot];
	if (row < 0 || to < 0 || !edge) throw new Error("Missing");
	if (edge.target === target) throw new Error("Invalid");
	const out = g.bytes.slice();
	const v = new DataView(out.buffer);
	const n = g.nodes.length;
	const at = sections(n, g.uses);
	for (let i = 0; i < 32; i++) out[32 + i] = parseInt(g.root.slice(2 * i, 2 * i + 2), 16);
	const first = v.getUint32(at.offsets + 4 * (n + 1) + 4 * row, true);
	v.setUint32(at.forward + 8 * (first + slot), to, true);
	// The inverse index is derived, so rebuild it: owner then slot, per target.
	const inverse: [number, number][][] = Array.from({ length: n }, () => []);
	g.nodes.forEach((node, i) => node.edges.forEach((e, s) => {
		inverse[i === row && s === slot ? to : g.nodes.findIndex((x) => x.id === e.target)].push([i, s]);
	}));
	let k = 0;
	inverse.forEach((list, i) => {
		v.setUint32(at.offsets + 8 * (n + 1) + 4 * i, k, true);
		for (const [owner, s] of list) {
			v.setUint32(at.inverse + 8 * k, owner, true);
			v.setUint32(at.inverse + 8 * k + 4, s, true);
			k++;
		}
	});
	return out;
}
