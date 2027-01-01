export const ZERO_PAGES = [
	{ href: "/zero/connect-four", name: "Play", title: "Play against Zero", text: "Nine opponents, from one that knows nothing to Zero III. Afterwards, step back through the game and see where it was decided." },
	{ href: "/zero/discovery", name: "Discover", title: "What Zero discovered", text: "It worked out how to win from unfinished games, and built a trap from that. Try to beat it." },
	{ href: "/zero/overthinking", name: "Overthinking", title: "Can an AI overthink?", text: "Move through 10,000 simulations and see Zero abandon the winning move, then find it again." },
	{ href: "/zero/evolution", name: "Evolution", title: "Watch it learn, and forget", text: "Drag through a hundred generations. See Zero learn to force a win, forget how, and find it again." },
	{ href: "/zero/training", name: "Training", title: "How Zero was trained", text: "Follow the curriculum from nothing to beating a neural network. Try its real lessons, and read the patterns it grew." },
	{ href: "/zero/inside", name: "Inside", title: "Inside Zero", text: "Every decision is made of learned computations. Remove one and see what breaks." },
	{ href: "/zero/arena", name: "Arena", title: "The Arena", text: "Pick two players, give them a budget and press play. Networks sit at the table too." },
	{ href: "/zero/championship", name: "Championship", title: "The championships", text: "Four championships. The rematch with time to think, the match without search, and every game of the first two." },
	{ href: "/zero/leaderboard", name: "Leaderboard", title: "Leaderboard", text: "The other controlled measurements: a round robin of eighteen, matched comparisons, and the first tournament." },
	{ href: "/zero/research", name: "Research", title: "Research", text: "What was tried, what worked, what did not, and how it was measured." },
	{ href: "/zero/doubts", name: "Doubts", title: "Why you might not be impressed", text: "The best objections, how far each one is right, and what we can answer." },
];
/** Pages with an address of their own that the menu does not name. */
export const ZERO_MORE = ["/zero/championship/i", "/zero/championship/ii", "/zero/championship/iv"];
export const OTHELLO_PAGES = [
	{ href: "/zero/othello", name: "Play", title: "Play Othello", text: "Eleven players, from random moves to learned instinct with search. Switch on what Zero knows as you play." },
	{ href: "/zero/othello/discovery", name: "Discover", title: "What never changes?", text: "It worked out which discs could no longer flip, starting with the corners." },
	{ href: "/zero/othello/inside", name: "Inside", title: "Edit a learned computation", text: "Take one learned computation out of a live player, and see it lose one won game and win another." },
	{ href: "/zero/othello/inference", name: "Inference", title: "Forty rounds of inference", text: "Follow one chain of conclusions across a board sixteen times the size." },
	{ href: "/zero/othello/arena", name: "Arena", title: "Othello Arena", text: "Pick two players and watch them play, or step through one move at a time." },
	{ href: "/zero/othello/leaderboard", name: "Leaderboard", title: "Othello pilot results", text: "Early, small tests against search and against outside players." },
	{ href: "/zero/othello/research", name: "Research", title: "Othello research", text: "What carried over from Connect Four, what did not, and what is still open." },
];

export function switchGame(here: string) {
	const fromSecond = here.startsWith("/zero/othello");
	const [from, to] = fromSecond ? [OTHELLO_PAGES, ZERO_PAGES] : [ZERO_PAGES, OTHELLO_PAGES];
	const current = from.find((page) => page.href === here) ?? from.find((page) => here.startsWith(page.href + "/") && page.href !== "/zero/othello");
	return (to.find((page) => page.name === current?.name) ?? to[0]).href;
}
