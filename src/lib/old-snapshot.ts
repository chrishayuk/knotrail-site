/**
 * The layout of a .ktr file, the snapshot that Knotrail wrote up to v0.8. Its guide is kept, and
 * its pictures show a real file. Knotrail itself no longer reads these: knotrail-convert does.
 */
export type Edge = { target: number; port: number; role: string; origin: number; weight: number };
export type GridNode = { id: number; label: string; value: number; origin: number; edges: Edge[] };

export const hex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
export const fromBase64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const REC = 48;
const text = (b: Uint8Array) => new TextDecoder().decode(b).replace(/\0+$/, "");

/** Where each section of a snapshot starts. The formulas are the format guide's. */
export function sections(n: number, e: number) {
	return { ids: 64, offsets: 64 + 8 * n, forward: 76 + 20 * n, inverse: 76 + 20 * n + 8 * e, records: 76 + 20 * n + 16 * e, end: 76 + 68 * n + 64 * e };
}

export function decode(bytes: Uint8Array): { nodes: GridNode[]; uses: number } {
	const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
	if (text(bytes.slice(0, 8)) !== "QLMCSR01" || text(bytes.slice(24, 32)) !== "ordered1") throw new Error("Invalid");
	const n = v.getUint32(8, true), e = v.getUint32(12, true), at = sections(n, e);
	if (at.end !== bytes.length) throw new Error("Invalid");
	const u64 = (o: number) => Number(v.getBigUint64(o, true)), id = (row: number) => u64(at.ids + 8 * row);
	const nodes = Array.from({ length: n }, (_, i): GridNode => {
		const body = at.records + v.getUint32(at.offsets + 4 * i, true);
		const first = v.getUint32(at.offsets + 4 * (n + 1) + 4 * i, true), last = v.getUint32(at.offsets + 4 * (n + 1) + 4 * (i + 1), true);
		const edges = Array.from({ length: last - first }, (_, s): Edge => {
			const pair = at.forward + 8 * (first + s), rec = body + REC * (1 + s);
			return { target: id(v.getUint32(pair, true)), port: v.getUint32(pair + 4, true), role: text(bytes.slice(rec, rec + 32)), origin: u64(rec + 32), weight: v.getFloat64(rec + 40, true) };
		});
		return { id: id(i), label: text(bytes.slice(body, body + 32)), origin: u64(body + 32), value: Number(v.getBigInt64(body + 40, true)), edges };
	});
	return { nodes, uses: e };
}
