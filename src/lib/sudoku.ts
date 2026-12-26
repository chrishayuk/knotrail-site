/** Real Knotrail, compiled for the browser. See playground/sudoku. */
export type Square = { digit: number; can: number; at: number; why: number; by: number[] };
export type Reply = { ran: number; cells: Square[] } | { clash: "twice" | "nowhere" | "nothing" | "broken"; digit: number; node: number } | { error: string };
type Engine = { memory: WebAssembly.Memory; input(): number; play(): number; output(): number; _initialize?(): void };

/** Load the engine. It asks its host only for the time, which Knotrail uses to say how long a step took. */
export async function load(bytes: BufferSource): Promise<(board: string) => Reply> {
	let engine: Engine;
	const view = () => new DataView(engine.memory.buffer);
	const wasi: Record<string, (...args: never[]) => number> = {
		clock_time_get: (_id: never, _precision: never, at: never) => (view().setBigUint64(at, BigInt(Math.round(performance.now() * 1e6)), true), 0),
		environ_sizes_get: (count: never, size: never) => (view().setUint32(count, 0, true), view().setUint32(size, 0, true), 0),
		environ_get: () => 0,
		random_get: (at: never, length: never) => (crypto.getRandomValues(new Uint8Array(engine.memory.buffer, at, length)), 0),
		fd_write: () => 8,
		proc_exit: () => { throw new Error("The engine stopped."); },
	};
	const { instance } = await WebAssembly.instantiate(bytes, { wasi_snapshot_preview1: wasi });
	engine = instance.exports as unknown as Engine;
	engine._initialize?.();
	return (board) => {
		if (!/^[0-9]{81}$/.test(board)) throw new Error("A board is 81 digits.");
		new Uint8Array(engine.memory.buffer, engine.input(), 81).set(new TextEncoder().encode(board));
		const length = engine.play();
		return JSON.parse(new TextDecoder().decode(new Uint8Array(engine.memory.buffer, engine.output(), length)));
	};
}
