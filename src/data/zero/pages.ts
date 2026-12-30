export const ZERO_PAGES = [
	{ href: "/zero/connect-four", name: "Play", title: "Play against Zero", text: "Nine opponents, from one that knows nothing to Zero III. Afterwards, step back through the game and see where it was decided." },
	{ href: "/zero/discovery", name: "Discover", title: "What Zero discovered", text: "It worked out how to win from unfinished games, and built a trap from that. Try to beat it." },
	{ href: "/zero/inside", name: "Inside", title: "Inside Zero", text: "Every decision is made of learned computations. Remove one and see what breaks." },
	{ href: "/zero/arena", name: "Arena", title: "The Arena", text: "Pick two players, give them a budget and press play. Networks sit at the table too." },
	{ href: "/zero/championship", name: "Championship", title: "The championships", text: "Two matches against a neural network that somebody else trained. Replay any of the games, and see what a second of thinking changes." },
	{ href: "/zero/leaderboard", name: "Leaderboard", title: "Leaderboard", text: "The other controlled measurements: a round robin of eighteen, matched comparisons, and the first tournament." },
	{ href: "/zero/research", name: "Research", title: "Research", text: "What was tried, what worked, what did not, and how it was measured." },
	{ href: "/zero/doubts", name: "Doubts", title: "Why you might not be impressed", text: "The best objections, how far each one is right, and what we can answer." },
];
/** Pages with an address of their own that the menu does not name. */
export const ZERO_MORE = ["/zero/championship/i"];
export const OTHELLO_PAGES = [
	{ href: "/zero/othello", name: "Play", title: "Play Othello" },
	{ href: "/zero/othello/discovery", name: "Discover", title: "What never changes?" },
	{ href: "/zero/othello/inside", name: "Inside", title: "Edit a learned computation" },
	{ href: "/zero/othello/inference", name: "Inference", title: "Forty rounds of inference" },
	{ href: "/zero/othello/arena", name: "Arena", title: "Othello Arena" },
	{ href: "/zero/othello/leaderboard", name: "Leaderboard", title: "Othello pilot results" },
	{ href: "/zero/othello/research", name: "Research", title: "Othello research" },
];

export function switchGame(here: string) {
	const fromSecond = here.startsWith("/zero/othello");
	const [from, to] = fromSecond ? [OTHELLO_PAGES, ZERO_PAGES] : [ZERO_PAGES, OTHELLO_PAGES];
	const current = from.find((page) => page.href === here) ?? from.find((page) => here.startsWith(page.href + "/") && page.href !== "/zero/othello");
	return (to.find((page) => page.name === current?.name) ?? to[0]).href;
}
