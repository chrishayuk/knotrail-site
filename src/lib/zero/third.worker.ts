import { type Choose, type Role, third } from "./third";

type Request = { id: number; role: Role; moves: string; sims?: number };
const here = self as unknown as { onmessage: (e: MessageEvent<Request>) => void; postMessage(m: unknown): void };
const player: Promise<Choose> = fetch("/zero/iii/zero-iii.wasm").then((r) => { if (!r.ok) throw new Error("Zero III could not be loaded."); return r.arrayBuffer(); }).then(third);
here.onmessage = async ({ data: { id, role, moves, sims } }) => {
	try {
		const choose = await player, began = performance.now(), column = choose(role, moves, sims);
		here.postMessage({ id, column, microseconds: (performance.now() - began) * 1000 });
	} catch (error) { here.postMessage({ id, error: error instanceof Error ? error.message : String(error) }); }
};
