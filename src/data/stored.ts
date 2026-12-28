import runs from "./runs.json";

/** The pieces that a real repository holds, before and after one wire was moved. */
export type Piece = { pin: string; kind: string; map?: string; bytes: number; entries?: number; hex?: string };
export const FIRST: Piece[] = runs.stored.first.objects, SECOND: Piece[] = runs.stored.second.objects;
const had = new Set(FIRST.map((p) => p.pin));
export const ADDED = SECOND.filter((p) => !had.has(p.pin));
export const bytes = (pieces: Piece[]) => pieces.reduce((sum, p) => sum + p.bytes, 0);
/** One piece by its kind, and by its map if it is a chunk of one. */
export function piece(pieces: Piece[], kind: string, map?: string): Piece {
	const hits = pieces.filter((p) => p.kind === kind && p.map === map);
	if (hits.length !== 1) throw new Error(`Expected one piece ${kind} ${map ?? ""}, and there are ${hits.length}.`);
	return hits[0];
}
/** Generator 1's value in the piece with all things: the property's name, its type and then the number. */
const things = piece(FIRST, "T", "N");
export const VALUE = { hex: things.hex!, pin: things.pin, at: things.hex!.indexOf("0576616c756501") / 2 + 7 };
if (parseInt(VALUE.hex.slice(2 * VALUE.at, 2 * VALUE.at + 2), 16) !== 120) throw new Error("Generator 1 no longer has the value 120.");
