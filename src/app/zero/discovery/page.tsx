import type { Metadata } from "next";
import Link from "next/link";
import { CellRule } from "@/components/zero/CellRule";
import { Duel } from "@/components/zero/Duel";
import { Finder } from "@/components/zero/Finder";
import { Worlds } from "@/components/zero/Worlds";

export const metadata: Metadata = { title: "Discovery: How Zero Found Four in a Row", description: "Watch a non-neural AI find the winning shapes of Connect Four in unfinished games, build a new computation from them, and then try to beat it.", alternates: { canonical: "/zero/discovery" } };
export default function Page() {
	return (
		<main className="z-page z-story">
			<header><h1>What did Zero discover?</h1><p className="z-lede">It found the shapes that end a game by noticing what unfinished games never contain. Then it used those shapes to build something new, and that changed how it plays. All of it can be tried here.</p>
				<ol className="z-steps"><li><a href="#four">Four in a row</a></li><li><a href="#games">Other games</a></li><li><a href="#cells">Building on it</a></li><li><a href="#beat">Beat it</a></li></ol></header>
			<section id="four">
				<h2>1. Discovering four in a row</h2>
				<p className="z-lede">When somebody completes a line, the game stops. So an unfinished game never has one. Put any set of cells to these games and see whether it survives.</p>
				<Finder />
				<div className="z-columns">
					<div><h3>What it was given</h3><p>The size of the board and which cells each side holds. A way to form sets of two to six cells, shared by shift and mirror image. A rule for how much evidence is enough. Games that stop when they are over.</p></div>
					<div><h3>What it found</h3><p>That exactly three sets are never filled although all their parts are common: four across, four up, and four on a diagonal. Nobody told it that lines matter, or that four does.</p></div>
					<div><h3>What that does not mean</h3><p>That a game stops is information, and it learned from it. The kinds of set it could consider were ours. It chose among {(1296603).toLocaleString("en-GB")} candidates and did not invent a language of its own.</p></div>
				</div>
				<p className="z-note">The first time these shapes were found, the 2,938 games came from an experiment that had used a solver to choose its boards. The runs shown here used random games only and found the same three.</p>
			</section>
			<section id="games">
				<h2>2. Does it work on other games?</h2>
				<p className="z-lede">The same learner, unchanged, on seven more boards. It succeeded on six of them. The last was out of its reach, and it is worth a look.</p>
				<Worlds />
				<p className="z-note">Counting ordinary Connect Four, seven environments were within its vocabulary, and from 512 games on it recovered all of them in three streams out of three. The moves of each environment were examined once, 522,351 in all, with no mistake. <a href="/zero/iii/geometry.csv" download>Every run</a> and <a href="/zero/iii/placements.csv" download>the examination</a> can be downloaded.</p>
			</section>
			<section id="cells">
				<h2>3. Learning to build on previous knowledge</h2>
				<p className="z-lede">Two open lines look like a sure win. They are not, if both need the same cell. Zero learned to count the cells and not the lines.</p>
				<CellRule />
				<div className="z-columns">
					<div><h3>What it was given</h3><p>General operators: count things, and join sets so that nothing is counted twice.</p></div>
					<div><h3>What it acquired</h3><p>Which of them to combine, on which of its own shapes, and when to act on the result: two of its stones, none of the other side&apos;s, two cells that can be played now, and at least two different cells to finish in.</p></div>
					<div><h3>How firm it is</h3><p>Three separate streams of games chose the same rule. On the boards that could tell the ideas apart, it explained 447 of 874, 422 of 805 and 459 of 843. Counting lines explained 2, 4 and 6.</p></div>
				</div>
			</section>
			<section id="beat">
				<h2>4. Can you beat it?</h2>
				<p className="z-lede">A real position after 17 moves, with Zero to play. The earlier player can be beaten from here. Beat it, or watch how it was done. Then give the computation back and try again.</p>
				<Duel />
				<div className="z-panel">
					<h3>Was it only this position?</h3>
					<div className="z-scroll"><table className="z-table"><tbody>
						<tr><td>Positions kept aside to check it</td><td>27,784</td></tr>
						<tr><td>Decisions the computation changed</td><td>206</td></tr>
						<tr><td>Better three moves ahead</td><td>128</td></tr>
						<tr><td>Worse three moves ahead</td><td>0</td></tr>
						<tr><td>Positions where the earlier player was beaten and the new one always wins</td><td>61</td></tr>
						<tr><td>Positions where the earlier player&apos;s result is still unknown</td><td>29</td></tr>
					</tbody></table></div>
					<p className="z-note">Of the 206, the new player wins against every defence on 195. On 105 of those the earlier player did too, on 61 it was beaten, and on 29 the check ran out of budget. On the other 11 every move loses. The 206 are the positions where the two differ, so they are not a sample of all positions. In whole games the gain was small: 38.77% against ARENA without search, from 38.18%, which chance could explain.</p>
				</div>
				<div className="z-panel">
					<h3>Did it lose anything it had?</h3>
					<p>A separate test took 908 positions from late in the game and counted the ones where the player wins against every defence.</p>
					<div className="z-scroll"><table className="z-table"><thead><tr><th scope="col">Player</th><th scope="col">Guaranteed wins</th><th scope="col">Lost on the way</th></tr></thead><tbody><tr><td>Learned scores alone</td><td>196</td><td>–</td></tr><tr><td>With its first learned rules</td><td>202</td><td>0</td></tr><tr><td>With the new computation</td><td>203</td><td>0</td></tr></tbody></table></div>
					<p className="z-note">Each step kept every guarantee of the one before. A version that counted lines, and not cells, reached 200 and lost two. <a href="/zero/iii/guarantees.csv" download>The counts</a></p>
				</div>
			</section>
			<p className="z-note">Showing this to a room? There is a <Link href="/zero/discovery/present">version that gives nothing away</Link>. The computation can also be tried on <Link href="/zero/inside">any position of your own</Link>, and the <Link href="/zero/research">research page</Link> says what is still open.</p>
		</main>
	);
}
