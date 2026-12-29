import type { Metadata } from "next";
import Link from "next/link";
import { STUDIES } from "@/data/zero/studies";

export const metadata: Metadata = { title: "Research: Experiments, Results and Methodology", description: "What Knotrail Zero set out to test, what worked, what failed and how it was measured. An AI that learns by self-play with no neural network.", alternates: { canonical: "/zero/research" } };
export default function Page() {
	return (
		<main className="z-page">
			<header><h1>What was tried, and what happened</h1><p className="z-lede">Knotrail Zero is an experiment that began in December 2026. Most of what it found out is about forgetting.</p></header>
			<ul className="z-studies">{STUDIES.map(([q, a]) => <li key={q}><h2>{q}</h2><p>{a}</p></li>)}</ul>
			<section className="z-wide-section">
				<h2>How Zero works</h2>
				<div className="z-prose">
					<p>A pattern is a few cells and what may be on each: its own stone, the opponent&apos;s, nothing, or the edge of the board. Each pattern has a weight. One set of patterns scores a position. Another scores a move. Both are sums, and both are stored as graphs of small operations that Knotrail can run.</p>
					<p>In each generation Zero plays itself, with a tree search to help it. The learner proposes new patterns, fits the weights to what the searches preferred and who won, and keeps what helps on games it did not learn from.</p>
					<p>Learning weights for patterns, tree search and self-play are all older than this project. A weighted sum of patterns is also, mathematically, a single layer. What is new here is to keep every version of it as a graph that can be opened, cut and run again.</p>
				</div>
			</section>
			<section className="z-wide-section">
				<h2>How it was measured</h2>
				<div className="z-prose">
					<p><strong>Games come in pairs.</strong> Each opening is played twice, once with each player first. Ranges describe the variation between openings, for one frozen player.</p>
					<p><strong>A guarantee is a proof.</strong> The player without search has to win against every legal reply, to the end. One defence that holds is enough to refuse it. Your browser runs the same check.</p>
					<p><strong>The solver is a referee.</strong> It never teaches. No solved position, human game or tactical label is used in training.</p>
					<p><strong>The players were chosen.</strong> The strongest were picked from many. Read their scores as what was possible, and the results over several training runs as what is usual.</p>
				</div>
			</section>
			<section className="z-wide-section">
				<h2>Take a player home</h2>
				<div className="z-prose">
					<p>Each player is a text file. A line is one pattern: a weight, the generation it was learned in, and its cells. The first two numbers of a cell are rows up and columns right. The third says what may be there: 1 empty, 2 its own stone, 4 the opponent&apos;s, 8 off the board, added together.</p>
					<p><a href="/zero/players/direct.txt" download="zero-direct.txt">Zero Direct</a> (32 KB), <a href="/zero/players/guided.txt" download="zero-guided.txt">Zero Guided</a> (48 KB), <a href="/zero/players/champion.txt" download="zero-champion.txt">Zero Champion</a> (58 KB)</p>
					<p>They are the same files that the <Link href="/zero/arena">Arena</Link> plays with.</p>
					<p>You may use, change and share them, also in commercial work, under the <a href="/zero/LICENSE.txt">Apache License 2.0</a>. It covers every file published here: the players, the two small networks, the compiled engine and the championship&apos;s records. The <a href="/zero/NOTICE.txt">notice</a> says what else the engine contains. The source code of Zero is not published.</p>
				</div>
			</section>
		</main>
	);
}
