import { MemoryFiles, wasi } from "../files";

/** What the stored graph says about one position. Columns and cells are counted from 0, cell 0 is bottom left. */
export type Tactic = {
	before: number; after: number; same: boolean; prefers: number[] | null; patterns: [boolean, boolean, boolean]; tactic: boolean;
	columns: { lines: { pattern: number; cells: number[]; finish: number }[]; cells: number[] }[];
	operations: number; uses: number; examined: number; ran: number; provenance: string | null; history: { commit: string; why: string }[];
};
/** The program: a Knotrail repository in the page's memory, with three patterns and a tactic built from them. */
export async function tactic(bytes: BufferSource): Promise<(request: string) => Tactic> {
	let it: { memory: WebAssembly.Memory; _initialize?: () => void; input(n: number): number; play(): number; output(): number };
	const imports = { wasi_snapshot_preview1: wasi(new MemoryFiles(), { memory: () => it.memory } as object) } as unknown as WebAssembly.Imports;
	const made = await WebAssembly.instantiate(bytes, imports) as unknown as { instance: WebAssembly.Instance };
	it = made.instance.exports as unknown as typeof it;
	it._initialize?.();
	return (request) => {
		const text = new TextEncoder().encode(request), at = it.input(text.length);
		new Uint8Array(it.memory.buffer, at, text.length).set(text);
		const length = it.play(), said = JSON.parse(new TextDecoder().decode(new Uint8Array(it.memory.buffer, it.output(), length)));
		if (said.error) throw new Error(said.error);
		return said;
	};
}
