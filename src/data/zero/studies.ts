/** Each question with what the archive of the experiments supports, and no more. */
export const STUDIES: [question: string, answer: string][] = [
	[
		"Can the learning loop work at all without a network?",
		"Yes, for Connect Four and tic-tac-toe. Zero plays itself, learns from the games and the searches, and beats its earlier self. With equal processor time the first learned players were slightly ahead of ordinary search, 0.53 to 0.59 of the points depending on the training run. Training three times as long lost that lead."
	],
	[
		"How much does it know without looking ahead?",
		"Enough to beat a search of 100 simulations a move, in the best of the runs: 61.65% over 14,406 games. Other training runs stayed below half."
	],
	[
		"Why does it get worse at things it could do?",
		"From generation 5 to 15 of one run, right answers on solved positions rose from 517 to 533 of 742. The score against 100 simulations fell from 52.14% to 49.11%, and double threats from 149 to 132 of 300. No pattern had been deleted. The weights around it had moved."
	],
	[
		"Is a computation good or bad?",
		"Often both. Switching off computation 176 lost 18 guaranteed wins and restored three. Of 932 weights tested in three players, 362 changed at least one guarantee, and 121 broke some while restoring others."
	],
	[
		"Does going over old games help?",
		"A little, and not for long. Offline sessions sometimes improved a player. Every schedule that was carried on to 500 steps ended below where it began. A repair of single decisions brought guaranteed wins back from 25 to 41, where the player that the study began with had 47."
	],
	[
		"Can two players win what neither can alone?",
		"Yes, on three positions. A learned switch from one policy to another wins against every defence, where each policy alone can be beaten. A fixed switch at 24 stones, found afterwards, wins the same three. So the timing did not have to be learned."
	],
	[
		"Does it matter which side of the board it is on?",
		"It should not, and it did. Sharing the scores between a board and its mirror image raised the score without search from 40.34% to 47.11%. All six training histories gained."
	],
	[
		"Can it beat a neural network?",
		"It beat the small networks trained here on the same number of games. Those are beginners. Averaged over three training runs with 1,024 games each, the networks scored about 37% against Zero without search. The real test was a much better network from outside. Without search it won 76.17% of the points. With one second of processor time a move for both, the original Zero won 57.91%, over 1,024 games and by rules fixed before the first one. That is one network, inside this project's own search, on one computer."
	]
];

/** How a piece of evidence was come by. Results of one kind are never offered as results of another. */
export type Kind = "own" | "taught" | "network" | "test";
export const KINDS: Record<Kind, [name: string, about: string]> = {
	own: ["Zero on its own", "It learned from its own games and searches. Every Zero that you can play here is of this kind."],
	taught: ["With a perfect teacher", "A diagnostic. A solver supplied the answers, to find out what the learner could do with them. These players are not published."],
	network: ["Neural control", "A small network given the same material, for comparison."],
	test: ["Independent test", "Openings and positions kept aside, and opponents from outside."],
};
/** The road to Zero III, in order. */
export const CHAPTERS: { title: string; text: string[]; results: [kind: Kind, what: string, result: string][]; open: string; link?: [href: string, text: string] }[] = [
	{
		title: "Better evidence was not enough",
		text: ["The first idea was that Zero learned from bad advice. So it was allowed to leave a comparison open when its searches disagreed, and to learn only from what held up.", "The evidence did get better. The play did not, by any clear margin, and the player kept fewer of its guaranteed wins in all three training runs."],
		results: [["own", "Comparisons right and reversed, taking everything", "26,140 and 2,037"], ["own", "The same, taking only what held up", "31,756 and 1,683"]],
		open: "Cleaner lessons are worth little to a learner that cannot express what they say.",
	},
	{
		title: "So it was given a perfect teacher",
		text: ["To see how much the advice mattered, a solver told a copy of the learner every right answer. This was a test of the learner and not a way to make a player.", "Against ARENA without search it scored less than the copy that had only imitated Zero's own searches, though the difference could be chance. The patterns seemed to hold it back more than the teacher did."],
		results: [["taught", "Perfect answers, against ARENA without search", "23.61%"], ["own", "Zero's own searches, same patterns", "25.27%"]],
		open: "One way of learning was tested on one kind of pattern. This is no limit on what a player without search can do.",
	},
	{
		title: "A richer way to describe a position",
		text: ["The first richer design, which reused its own computations in layers, did worse: 11.13% against ARENA, where plain tables made 18.60%. It had fitted its lessons and could not use them elsewhere.", "What helped was to describe the board by the shapes that never appear in unfinished games. With a perfect teacher, that player reached 41.70%. Learning on its own, a smaller one reached 33.94% on the same openings."],
		results: [["taught", "New description, perfect answers", "41.70%"], ["own", "New description, its own games", "33.94%"], ["network", "Small network, perfect answers", "38.53%"]],
		open: "The gap between 33.94% and 41.70% has more than one cause: the teacher, the size and the training all differ.",
	},
	{
		title: "Finding the winning lines of other games",
		text: ["The same search for missing shapes was run on seven other games and boards. With 512 games it found every winning line of ordinary Connect Four and of six others, in three streams out of three. On Connect Seven it found nothing, because seven cells are more than it can think of at once."],
		results: [["test", "Legal moves judged, over seven games", "522,351, none wrong"], ["test", "Connect Seven, winning moves missed", "10 of 10"]],
		open: "The kinds of shape it may consider are still supplied. Finding a new kind is another problem.",
		link: ["/zero/discovery#games", "Try all eight"],
	},
	{
		title: "Building on what it had found",
		text: ["From those shapes, Zero built a new computation: prefer a move that leaves two different cells to finish in. Three training streams arrived at the same rule. Counting open lines, the obvious idea, explained almost none of the same positions."],
		results: [["test", "Decisions changed, of 27,784 positions kept aside", "206"], ["test", "Better and worse, three moves ahead", "128 and 0"], ["test", "Against ARENA without search", "38.18% to 38.77%"]],
		open: "The last gain is 0.59 points, with a range of −0.07 to 1.25. It is weak evidence of stronger play in whole games.",
		link: ["/zero/discovery#cells", "Try the rule"],
	},
	{
		title: "Learning it without losing the rest",
		text: ["Earlier in this project, learning something usually cost something. Here each step kept every guaranteed win of the step before, on 908 late positions. The version that counted lines did not: it lost two."],
		results: [["test", "Guaranteed wins, step by step", "196, 202, 203"], ["test", "Positions where the earlier player was beaten and the new one always wins", "61"], ["test", "Still unknown for the earlier player", "29"]],
		open: "This is one computation, added with care. That a player can go on like this for long has not been shown.",
		link: ["/zero/discovery#beat", "Play the position"],
	},
	{
		title: "Championship II, and what is still missing",
		text: ["The new player, trained without a solver, sat down against ARENA on 512 new openings. Without search it went from 23.24% to 35.55% on the same openings. With one second a move it scored 58.45%, which is a win by the rules set beforehand, and no clear change from the first championship.", "Without search the network still beat this player. A later Zero won that match, in Championship IV."],
		results: [["test", "One second a move", "58.45%"], ["test", "Without search", "35.55%"], ["test", "Without search, right answers on solved positions", "89.08%, and ARENA 89.87%"]],
		open: "Zero III answers solved positions about as well as the network and still loses to it. Why right answers do not add up to won games is not known.",
		link: ["/zero/championship/ii", "See every game"],
	},
];
/** The three chapters of the research page. The numbers in `studies` are places in STUDIES; the third chapter is CHAPTERS. */
export const PARTS: { name: string; title: string; text: string; result: string; meaning: string; link: [href: string, text: string]; studies?: number[] }[] = [
	{
		name: "Zero I", title: "Learning without neural networks",
		text: "Zero plays itself, looks for patterns that help, and keeps the ones that hold up. Could that be enough to stand up to a neural network?",
		result: "57.91%", meaning: "of the points against a network from outside, over 1,024 games with one second a move. Without search it lost clearly.",
		link: ["/zero/championship/i", "Replay the first championship"], studies: [0, 1, 6, 7],
	},
	{
		name: "Zero II", title: "Forgetting, recovery and composition",
		text: "More training made it worse at things it could already do. So its computations were taken out one at a time, to see what each was for.",
		result: "18 lost, 3 won back", meaning: "guaranteed wins, when a single computation was removed. The same knowledge helped in one place and got in the way in another.",
		link: ["/zero/inside", "Remove that computation"], studies: [2, 3, 4, 5],
	},
	{
		name: "Zero III", title: "Discovering new computations",
		text: "Better lessons did not help a player that could not describe what it saw. So it was given a way to find descriptions of its own.",
		result: "3 of 1,296,603", meaning: "possible patterns survived, and they are the winning lines of Connect Four. Then it built a new tactic from them.",
		link: ["/zero/discovery", "Run the discovery"],
	},
];