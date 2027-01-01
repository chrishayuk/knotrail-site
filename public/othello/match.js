// Own one WASM instance in the worker. Never cache a second set of game rules in the UI.
import { createEngine, players } from "./v1/othello.js";
const ready = createEngine();
self.onmessage = async ({data: {id, path, options, without, term}}) => {
	try {
		const game = await ready, frames = game.replay(path), position = frames.at(-1);
		const state = game.inspect(position);
		const answer = state.terminal || state.pass ? null : game.analyze(position, options);
		let changed = null;
		if (answer && (without || term != null)) {
			changed = game.analyze(position, {...options, ...(without ? {disablePersistence: true} : {muteTerm: term})});
		}
		self.postMessage({id, answer, state, position, before: frames.at(-2), players, changed});
	} catch (e) {
		self.postMessage({id, error: e instanceof Error ? e.message : String(e)});
	}
};
