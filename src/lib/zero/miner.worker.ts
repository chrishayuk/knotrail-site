import { type Game, Observations, random, type Shape, unfinished } from "./miner";

export type Order = { game: Game; games: number; seed: number };
export type Progress = { total: number; absent: number; kept: Shape[]; last: boolean };
const here = self as unknown as { onmessage: (e: MessageEvent<Order>) => void; postMessage(m: Progress): void };
here.onmessage = ({ data: { game, games, seed } }) => {
	const next = random(seed), seen = new Observations(game.w, game.h, Array.from({ length: games }, () => unfinished(game, next)));
	let told = 0;
	for (const so of seen.mine()) if (so.last || performance.now() - told > 80) { told = performance.now(); here.postMessage(so); }
};
