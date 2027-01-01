import type { PlayerId } from "../../../public/othello/v1/othello.js";

type Entry = { id: PlayerId; name: string; text: string };
/** How the site names the eleven players. The engine package keeps its own names, and the ids are the link. */
export const GROUPS: { title: string; players: Entry[] }[] = [
	{ title: "Zero, without search", players: [
		{ id: "persistence", name: "Zero Persistence", text: "Never looks ahead. It works out which discs can no longer flip, and uses that to choose." },
		{ id: "value", name: "Zero Direct", text: "Never looks ahead. It picks its two best moves, then compares them. The reference player without search." },
		{ id: "graph", name: "Zero V", text: "Experimental, never looks ahead. You can switch off one learned computation at a time." },
	] },
	{ title: "Zero, with search", players: [
		{ id: "guided", name: "Zero Guided", text: "Learned instinct decides which moves the search tries first." },
		{ id: "champion", name: "Zero Champion", text: "Learned instinct guides the search, and learned judgement helps to score it. The name is a configuration, not a title." },
		{ id: "leaf", name: "Zero, judgement only", text: "The search has the learned judgement, but not the learned instinct." },
	] },
	{ title: "Earlier players and comparisons", players: [
		{ id: "early", name: "Early Zero", text: "The first generation, with 32 learned patterns and no search." },
		{ id: "direct0", name: "Zero Direct, first run", text: "Another training run of Zero Direct. Guided and Champion are built on this one." },
		{ id: "consensus", name: "Three Zeros, one vote each", text: "Three training runs of Zero Direct vote on each move. No search." },
	] },
	{ title: "Not Zero", players: [
		{ id: "uct", name: "Ordinary search", text: "Plays out random games and follows the results. It has learned nothing." },
		{ id: "random", name: "Random", text: "Any legal move." },
	] },
];
export const NAMED = GROUPS.flatMap((g) => g.players);
export const named = (id: PlayerId) => NAMED.find((p) => p.id === id)!;
