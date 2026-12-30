import { tactic } from "./tactic";

const here = self as unknown as { onmessage: (e: MessageEvent<string[]>) => void; postMessage(m: unknown): void };
const program = fetch("/zero/tactic/tactic.wasm").then((r) => { if (!r.ok) throw new Error("The graph could not be loaded."); return r.arrayBuffer(); }).then(tactic);
here.onmessage = async ({ data }) => {
	try { const ask = await program; here.postMessage({ said: data.map(ask).at(-1) }); } catch (error) { here.postMessage({ error: error instanceof Error ? error.message : String(error) }); }
};
