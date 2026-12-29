import type { Metadata } from "next";
import Link from "next/link";
import { CellRule } from "@/components/zero/CellRule";
import { Duel } from "@/components/zero/Duel";
import { Finder } from "@/components/zero/Finder";
import { More } from "@/components/zero/More";
import { Stages } from "@/components/zero/Stages";
import { Worlds } from "@/components/zero/Worlds";

const STEPS: [string, string][] = [["four", "Can AI discover how to win?"], ["games", "Does it work on other games?"], ["cells", "Can it build on what it learned?"], ["beat", "Can you beat it?"]];

export const metadata: Metadata = { title: "Discovery: How Zero Found Out What Wins", description: "Watch a non-neural AI find the winning patterns of Connect Four in unfinished games, build a trap from them, and then try to beat it.", alternates: { canonical: "/zero/discovery" } };
export default function Page() {
	return (
		<main className="z-page">
			<header><h1>Nobody told this learner that four in a row wins.</h1><p className="z-lede">We showed it unfinished games and gave it a way to investigate patterns. Out of {(1296603).toLocaleString("en-GB")} possibilities, it kept three. Then it used them to learn a new tactic.</p><p className="z-note">The game engine knows the rules and stops each game when somebody wins. The learner sees only the boards.</p></header>
			<Stages steps={STEPS}>
				<section id="four" className="z-chapter">
					<h2 className="sr-only">Can AI discover how to win?</h2>
					<p className="z-lede">When somebody wins, the game is over. So an unfinished game never contains a win. Run the search and see what it notices.</p>
					<Finder />
					<More title="How we know">
						<div className="z-columns">
							<div><h3>What it was given</h3><p>The size of the board and which cells each side holds. A way to form patterns of two to six cells, shared by shift and mirror image. A rule for how much evidence is enough. Games that stop when they are over.</p></div>
							<div><h3>What it found</h3><p>That exactly three patterns are never filled although all their parts are common. Nobody told it that lines matter, or that four does. In the recorded experiment, three separate streams of 512 games kept the same three.</p></div>
							<div><h3>What that does not mean</h3><p>That a game stops is information, and it learned from it. The kinds of pattern it could consider were ours. It chose among candidates and did not invent a language of its own.</p></div>
						</div>
						<p className="z-note">This learner is separate from the player that learned by self-play. That player was given the rules, including what counts as a win. The first time these patterns were found, the 2,938 games came from an experiment that had used a solver to choose its boards. The runs here used random games only and found the same three. <a href="/zero/iii/geometry.csv" download>Every run</a></p>
					</More>
				</section>
				<section id="games" className="z-chapter">
					<h2>Does it work on other games?</h2>
					<p className="z-lede">The same learner, unchanged, on eight games. It solved seven. The last one shows its limit.</p>
					<Worlds />
					<More title="How we know">
						<p>Seven of the eight were within its reach. From 512 games on, it recovered every winning line of all seven, in three streams out of three. The legal moves of those seven were then examined once, 522,351 in all, and it judged every one correctly.</p>
						<p>On Connect Seven it kept nothing and missed all 10 winning moves. A pattern stands for all its places on the board and their mirror images. That sharing was supplied.</p>
						<p className="z-note"><a href="/zero/iii/geometry.csv" download>Every run</a> and <a href="/zero/iii/placements.csv" download>the examination</a> can be downloaded.</p>
					</More>
				</section>
				<section id="cells" className="z-chapter">
					<h2>Can it build on what it learned?</h2>
					<p className="z-lede">First it found the winning patterns. Then it used them to find something better: a move that leaves two places to win.</p>
					<CellRule />
					<div className="z-row"><Link className="z-button" href="/zero/inside">Take it apart in Knotrail</Link></div>
					<More title="How we know">
						<div className="z-columns">
							<div><h3>What it was given</h3><p>General operators: count things, and join sets so that nothing is counted twice.</p></div>
							<div><h3>What it acquired</h3><p>Which of them to combine, on which of its own patterns, and when to act on the result: two of its stones, none of the other side&apos;s, two cells that can be played now, and at least two different cells to finish in.</p></div>
							<div><h3>How firm it is</h3><p>Three separate streams of games chose the same rule. On the boards that could tell the ideas apart, it explained 447 of 874, 422 of 805 and 459 of 843. Counting lines explained 2, 4 and 6.</p></div>
						</div>
					</More>
				</section>
				<section id="beat" className="z-chapter">
					<h2>Can you beat it?</h2>
					<p className="z-proof">61 positions. Wins it used to miss. Now guaranteed.</p>
					<p className="z-lede">Try one yourself. Beat the earlier player, or watch how it was done. Then switch on what it learned.</p>
					<Duel />
					<More title="How we know">
						<p>The new computation was checked on 27,784 positions kept aside. It changed 206 decisions.</p>
						<div className="z-scroll"><table className="z-table"><tbody>
							<tr><td>Better three moves ahead</td><td>128</td></tr>
							<tr><td>Worse three moves ahead</td><td>0</td></tr>
							<tr><td>Earlier player lost, new player wins against every defence</td><td>45</td></tr>
							<tr><td>Earlier player drew, new player wins against every defence</td><td>16</td></tr>
							<tr><td>Both win against every defence</td><td>105</td></tr>
							<tr><td>New player wins, earlier player&apos;s result still unknown</td><td>29</td></tr>
							<tr><td>Lost whatever is played</td><td>11</td></tr>
						</tbody></table></div>
						<p>The 206 are the positions where the two players differ, so they are not a sample of all positions. In whole games the gain was small: 38.77% against ARENA without search, from 38.18%, which chance could explain.</p>
						<h3>Did it lose anything it had?</h3>
						<p>No. On 908 other positions from late in the game, guaranteed wins went from 196 to 202 with its first learned rules, and to 203 with this one. Each step kept every guarantee of the step before. A version that counted lines, and not cells, reached 200 and lost two. <a href="/zero/iii/guarantees.csv" download>The counts</a></p>
						<p className="z-note">Zero&apos;s moves here are computed in your browser as you play, by the players that were measured, and neither searches. Only the defender&apos;s moves in the replay come from the record.</p>
					</More>
				</section>
			</Stages>
			<p className="z-note">Showing this to a room? There is a <Link href="/zero/discovery/present">version that gives nothing away</Link>. The trap can also be tried on <Link href="/zero/inside">any position of your own</Link>.</p>
		</main>
	);
}