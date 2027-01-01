import Link from "next/link";
import { More } from "@/components/zero/More";
import { Rematch, Speed } from "@/components/zero/Rematch";

const title = "Championship III — The Native Rematch";
const description = "Zero lost at 100 ms, drew level at 250 ms and pulled ahead at 500 ms. Explore 8,192 Connect Four games against an AlphaZero-style opponent.";
export const metadata = {
	title,
	description,
	openGraph: { title, description, url: "/zero/championship", siteName: "Knotrail", type: "website" },
	twitter: { card: "summary", title, description },
	alternates: { canonical: "/zero/championship" },
};
export default function Page() {
	return (
		<main className="z-page">
			<header>
				<p className="rm-kicker">Championship III</p>
				<h1>The Native Rematch</h1>
				<p className="z-lede">
					Can a player without a neural network beat an AlphaZero-style opponent? At 100 ms per move, ARENA beat Zero.
					At 250 ms they drew level. At 500 ms Zero pulled ahead. At one second it scored <strong>53.91%</strong>.
				</p>
				<div className="z-row">
					<Link className="z-button z-primary" href="/zero/championship/iii/present">
						Present the rematch
					</Link>
					<Link className="z-button" href="/zero/championship/iv">
						Championship IV: without search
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
				We chose <strong>one second</strong> as the main test before play. Zero won 509 games, drew 86 and lost 429.
				Plain search scored 44.68% against the same opponent. The 9.23-point gap compares two complete players.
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
					6,705 of 6,705 positions, and the same search move on 96 of 96 at both 16 and 100 simulations. Small numerical differences remain.
				</p>
				<p>
					<strong>Do they still agree at match depth?</strong> We haven’t tested that. At one second against Guided, native ARENA ran a median
					of 12,947 simulations on its first turn and about 64,808 across all its turns. A simulation that reaches a finished game can skip
					the neural network. Search speed varies with the position.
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
					Independent replay checked the legal moves, endings and results of all 8,192 games. It cannot establish which code selected a move or how often each player preserved a win or draw against perfect play. The{" "}
					<Link href="/zero/research">research notes</Link> explain the controls.
				</p>
			</More>
			<section className="rm-history">
				<h2>Four championships, four questions</h2>
				<Link href="/zero/championship/iv">
					<b>IV · Without search</b>Can Zero win when nobody may look ahead?
				</Link>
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
