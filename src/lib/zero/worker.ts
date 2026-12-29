import { MemoryFiles, wasi } from "../files";

// One engine in one worker. Requests are answered in the order they come.
type Request = { id: number; head: string; body?: ArrayBuffer };
type Engine = { memory: WebAssembly.Memory; _initialize?: () => void; input(n: number): number; play(): number; output(): number };
const here = self as unknown as { onmessage: (e: MessageEvent<Request>) => void; postMessage(m: unknown): void };

async function start(): Promise<Engine> {
	let engine: Engine;
	const imports = { wasi_snapshot_preview1: wasi(new MemoryFiles(), { memory: () => engine.memory } as object) } as unknown as WebAssembly.Imports;
	const bytes = await (await fetch("/zero/zero.wasm")).arrayBuffer();
	const { instance } = await WebAssembly.instantiate(bytes, imports);
	engine = instance.exports as unknown as Engine;
	engine._initialize?.();
	return engine;
}
const engine = start();
import { createPlayer } from "../../../public/zero/iii/zero-iii.mjs";
let third: ReturnType<typeof createPlayer> | undefined;
here.onmessage = async ({ data: { id, head, body } }) => {
	try {
		if (head.startsWith("iii ")) {
			const [, role, moves] = head.split(" ");
			third ??= fetch("/zero/iii/zero-iii.wasm").then((r) => r.arrayBuffer()).then(createPlayer);
			const choose = await third;
			const start = performance.now();
			const best = choose(role, moves);
			here.postMessage({ id, reply: { best, microseconds: 1000 * (performance.now() - start),
				simulations: role === "direct" ? 0 : 100, positions: 0, value: null, line: "", moves: [], tree: [] } });
			return;
		}
		const zero = await engine, line = new TextEncoder().encode(head + "\n"), rest = new Uint8Array(body ?? new ArrayBuffer(0));
		const at = zero.input(line.length + rest.length), into = new Uint8Array(zero.memory.buffer, at, line.length + rest.length);
		into.set(line); into.set(rest, line.length);
		const length = zero.play();
		here.postMessage({ id, reply: JSON.parse(new TextDecoder().decode(new Uint8Array(zero.memory.buffer, zero.output(), length))) });
	} catch (error) {
		here.postMessage({ id, reply: { error: String(error) } });
	}
};
