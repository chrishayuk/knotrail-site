import type { Mind } from "@/lib/zero/engine";

export type Side = "zero" | "neural" | "plain";
export type Contender = { id: string; name: string; kind: Side; about: string; mind: Mind; /** Simulations a move, where it searches. */ sims?: number; file?: string };
const DIR = "/zero/players/";
const of = (g: number) => `/zero/generations/${g}.txt`;

/** Everybody who can sit at the board. The files are the frozen ones of the studies. */
export const CONTENDERS: Contender[] = [
	{ id: "gen-0", name: "Generation 0", kind: "zero", about: "Before learning. Nothing scores higher than anything else, so it takes the first open column.", mind: { file: of(0), direct: true } },
	{ id: "gen-5", name: "Generation 5", kind: "zero", about: "Early discoveries. It can judge a position a little. It has no sense yet of which moves deserve a look.", mind: { file: of(5) }, sims: 100 },
	{ id: "gen-100", name: "Generation 100", kind: "zero", about: "An experienced player: the end of one history of a hundred generations.", mind: { file: of(100) }, sims: 100 },
	{ id: "direct", name: "Zero Direct", kind: "zero", about: "Learned intuition, no search. It never looks one move ahead.", mind: { file: DIR + "direct.txt", direct: true } },
	{ id: "guided", name: "Zero Guided", kind: "zero", about: "Learned intuition with search. The Guided player from Championship I.", mind: { file: DIR + "guided.txt" }, sims: 100 },
	{ id: "champion", name: "Zero Champion", kind: "zero", about: "First in the round robin of fifteen finalists.", mind: { file: DIR + "champion.txt" }, sims: 100 },
	{ id: "iii-direct", name: "Zero III Direct", kind: "zero", about: "Uses learned relationships between playable squares. No search.", mind: { file: "iii-direct", direct: true } },
	{ id: "iii-guided", name: "Zero III Guided", kind: "zero", about: "Gives the new policy half the weight at the root. 100 simulations.", mind: { file: "iii-guided" }, sims: 100 },
	{ id: "iii-champion", name: "Zero III Champion", kind: "zero", about: "Gives the new policy a quarter of the weight at the root. 100 simulations.", mind: { file: "iii-champion" }, sims: 100 },
	{ id: "neural-xs", name: "Neural XS", kind: "neural", about: "A small residual network of 41,274 parameters. 256 games of self-play.", mind: { file: DIR + "XS.net" }, sims: 100 },
	{ id: "neural-s", name: "Neural S", kind: "neural", about: "A residual network of 300,826 parameters. 256 games of self-play.", mind: { file: DIR + "S.net" }, sims: 100 },
	{ id: "neural-s-direct", name: "Neural S Direct", kind: "neural", about: "The same network without search: one pass, one move.", mind: { file: DIR + "S.net", direct: true } },
	{ id: "playouts", name: "Search alone", kind: "plain", about: "Ordinary Monte Carlo tree search with random playouts. It has learned nothing.", mind: { file: "playouts" }, sims: 100 },
];
export const contender = (id: string): Contender => {
	const found = CONTENDERS.find((c) => c.id === id);
	if (!found) throw new Error("no contender " + id);
	return found;
};
export const COLOUR: Record<Side | "human", string> = { zero: "var(--z-amber)", neural: "var(--z-blue)", plain: "var(--z-grey)", human: "var(--z-human)" };
