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
		"It beat the small networks trained here on the same number of games. Those are beginners. Averaged over three training runs with 1,024 games each, the networks scored about 37% against Zero without search. The real test was a much better network from outside. Without search it won 76.17% of the points. With one second of processor time a move for both, Zero won 57.91%, over 1,024 games and by rules fixed before the first one. That is one network, inside this project's own search, on one computer."
	]
];
