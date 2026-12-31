import Link from "next/link";
import { More } from "@/components/zero/More";
import { Rematch, Speed } from "@/components/zero/Rematch";

export const metadata = {
	title: "Championship III — The Native Rematch",
	description: "Compare Zero Guided and plain tree search against native ARENA across 8,192 Connect Four games.",
	alternates: { canonical: "/zero/championship" },
};
export default function Page() {
	return (
		<main className="z-page">
			<header>
				<p className="rm-kicker">Championship III</p>
				<h1>The Native Rematch</h1>
				<p className="z-lede">
					Zero beat a neural network running through Python. What if the network could think nearly five times faster? And how much could
					ordinary search do on its own?
				</p>
				<div className="z-row">
					<Link className="z-button z-primary" href="/zero/championship/iii/present">
						Present the rematch
					</Link>
					<Link className="z-button" href="/zero/championship/ii">
						Replay Championship II
					</Link>
					<Link className="z-button" href="/zero/championship/i">
						Replay Championship I
					</Link>
				</div>
			</header>
			<Rematch />
			<p className="z-claim">
				At 100 ms, the network won. At 250 ms they drew level. At 500 ms Zero pulled ahead. <strong>One second</strong> was the test we chose
				before play. Zero won 509 games, drew 86 and lost 429. That gave it 53.91% of the points.
			</p>
			<More title="Who actually played?">
				<p>
					Zero Guided is the frozen Zero III Guided player from Championship II, carried into Foundation 1. The name Zero III refers to the
					player. Championship III is the event. Foundation 2 remains experimental.
				</p>
				<p>
					Plain UCT explores a tree of possible moves and plays out games without learned guidance. Both entrants played against{" "}
					<a href="https://huggingface.co/arena-education/2.5-alphazero-connect4-weights">ARENA Education’s Connect Four weights</a>, trained
					independently in the style of AlphaZero. The project supplied its own search. DeepMind’s AlphaZero never played.
				</p>
				<p>
					Guided’s lead measures the complete player against a search control. To isolate the value of learned knowledge we would have to switch
					off individual parts while holding the rest fixed.
				</p>
			</More>
			<More title="How much faster was the network?">
				<Speed />
				<p>
					We kept the trained weights and moved the opponent to C++ and Apple Accelerate on CPU. The two versions picked the same direct move on
					6,705 of 6,705 positions, and the same search move on 96 of 96 at both 16 and 100 simulations. Small numerical differences remain. A
					deeper search could diverge.
				</p>
				<p>
					A separate 25 ms native test had already gone to ARENA. Guided took 43.75% over 256 games. That shorter test sits outside these 8,192
					games.
				</p>
			</More>
			<More title="The clock, the openings and the uncertainty">
				<p>
					On an Apple M3 Max, both sides paid process CPU time for choosing the move, including building and releasing their search tree.
					Loading, messages and reconstructing the board fell outside the clock. Each side carried time saved or overspent to its next turn. The
					computer was shared. Browser play uses a different clock.
				</p>
				<p>
					Each entrant played both colours on the same 512 six-move starts at each clock. We reused the Foundation 1 panel, distinct from
					Championship II. Each opening contributes the average of its two scores. For the gap we subtract UCT’s average from Guided’s on that
					same opening. Each interval extends 1.96 sample standard errors either side of the mean.
				</p>
				<p>
					The one-second interval had to clear 50% for a win, and the paired difference had to clear zero for an advantage. Other clocks are
					descriptive. This uncertainty covers openings for these fixed players. Other machines, implementations, opponents and training runs may
					give different answers.
				</p>
				<p>
					Independent replay checked the legal moves, endings and results of all 8,192 games. It cannot establish which code selected a move. The{" "}
					<Link href="/zero/research">research notes</Link> explain the controls.
				</p>
			</More>
			<section className="rm-history">
				<h2>Three championships, three questions</h2>
				<Link href="/zero/championship/i">
					<b>I · The original</b>Can a non-neural learner beat an AlphaZero-style network?
				</Link>
				<Link href="/zero/championship/ii">
					<b>II · The discovery</b>Can a player that discovered a tactic play better?
				</Link>
				<Link href="/zero/championship/iii/present">
					<b>III · The rematch</b>Does the win survive a faster opponent and a plain-search control?
				</Link>
			</section>
		</main>
	);
}
