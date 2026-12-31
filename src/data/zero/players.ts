import type { Mind } from "@/lib/zero/engine";

export type Side = "zero" | "neural" | "plain";
export type Era = "third" | "first" | "history" | "other";
export type Contender = { id: string; name: string; kind: Side; era: Era; about: string; mind: Mind; /** Simulations a move, where it searches. */ sims?: number; file?: string };
const DIR = "/zero/players/";
const of = (g: number) => `/zero/generations/${g}.txt`;

const III = "/zero/iii/zero-iii.wasm";
/** Where a player comes from, in the words of the pages. */
export const ERAS: Record<Era, string> = { third: "Zero III, the current generation", first: "Players of the first championship", history: "Earlier in the history", other: "Not Zero" };

/** Everybody who can sit at the board. The files are the frozen ones of the studies. */
export const CONTENDERS: Contender[] = [
	{ id: "iii-direct", name: "Zero III Direct", kind: "zero", era: "third", about: "No search. It looks at the board as it is and picks a column, and it is much better at that than the first Direct.", mind: { file: III, role: "direct", direct: true } },
	{ id: "iii-guided", name: "Zero III Guided", kind: "zero", era: "third", about: "The new instinct decides half of what the search looks at first. This player competed in Championships II and III.", mind: { file: III, role: "guided" }, sims: 100 },
	{ id: "iii-champion", name: "Zero III Champion", kind: "zero", era: "third", about: "The first Champion with a quarter of the new instinct. The name is a configuration, not a title.", mind: { file: III, role: "champion" }, sims: 100 },
	{ id: "gen-0", name: "Generation 0", kind: "zero", era: "history", about: "Before learning. Nothing scores higher than anything else, so it takes the first open column.", mind: { file: of(0), direct: true } },
	{ id: "gen-5", name: "Generation 5", kind: "zero", era: "history", about: "Early discoveries. It can judge a position a little. It has no sense yet of which moves deserve a look.", mind: { file: of(5) }, sims: 100 },
	{ id: "gen-100", name: "Generation 100", kind: "zero", era: "history", about: "An experienced player: the end of one history of a hundred generations.", mind: { file: of(100) }, sims: 100 },
	{ id: "direct", name: "Zero Direct", kind: "zero", era: "first", about: "The original player without search. It never looks one move ahead.", mind: { file: DIR + "direct.txt", direct: true } },
	{ id: "guided", name: "Zero Guided", kind: "zero", era: "first", about: "Learned intuition with search. It played the first championship.", mind: { file: DIR + "guided.txt" }, sims: 100 },
	{ id: "champion", name: "Zero Champion", kind: "zero", era: "first", about: "First in the first round robin, of fifteen finalists.", mind: { file: DIR + "champion.txt" }, sims: 100 },
	{ id: "neural-xs", name: "Neural XS", kind: "neural", era: "other", about: "A small residual network of 41,274 parameters. 256 games of self-play.", mind: { file: DIR + "XS.net" }, sims: 100 },
	{ id: "neural-s", name: "Neural S", kind: "neural", era: "other", about: "A residual network of 300,826 parameters. 256 games of self-play.", mind: { file: DIR + "S.net" }, sims: 100 },
	{ id: "neural-s-direct", name: "Neural S Direct", kind: "neural", era: "other", about: "The same network without search: one pass, one move.", mind: { file: DIR + "S.net", direct: true } },
	{ id: "playouts", name: "Search alone", kind: "plain", era: "other", about: "Ordinary Monte Carlo tree search with random playouts. It has learned nothing.", mind: { file: "playouts" }, sims: 100 },
];
export const contender = (id: string): Contender => {
	const found = CONTENDERS.find((c) => c.id === id);
	if (!found) throw new Error("no contender " + id);
	return found;
};
export const COLOUR: Record<Side | "human", string> = { zero: "var(--z-amber)", neural: "var(--z-blue)", plain: "var(--z-grey)", human: "var(--z-human)" };
