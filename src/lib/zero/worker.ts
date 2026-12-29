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
here.onmessage = async ({ data: { id, head, body } }) => {
	try {
		const zero = await engine, line = new TextEncoder().encode(head + "\n"), rest = new Uint8Array(body ?? new ArrayBuffer(0));
		const at = zero.input(line.length + rest.length), into = new Uint8Array(zero.memory.buffer, at, line.length + rest.length);
		into.set(line); into.set(rest, line.length);
		const length = zero.play();
		here.postMessage({ id, reply: JSON.parse(new TextDecoder().decode(new Uint8Array(zero.memory.buffer, zero.output(), length))) });
	} catch (error) {
		here.postMessage({ id, reply: { error: String(error) } });
	}
};
