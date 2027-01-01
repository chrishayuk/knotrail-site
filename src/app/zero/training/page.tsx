import type { Metadata } from "next";
import Link from "next/link";
import { More } from "@/components/zero/More";
import { Curriculum, Lessons, Patterns } from "@/components/zero/Training";
import data from "@/data/zero/training.json";
import { SOURCE } from "@/data/zero/source";

const n = (v: number) => v.toLocaleString("en-GB"), last = data.steps[data.steps.length - 1], total = data.depth.reduce((a, b) => a + b);
export const metadata: Metadata = { title: "How Zero Was Trained", description: "From the rules of Connect Four to a player that beat a neural network without looking ahead. Follow the curriculum, try its real lessons and read the patterns it grew.", alternates: { canonical: "/zero/training" } };
export default function Page() {
	return (
		<main className="z-page">
			<header><h1>How Zero was trained</h1><p className="z-lede">It started with the rules of Connect Four and one command. {Math.floor(last.seconds / 3600)} hours and {Math.round((last.seconds % 3600) / 60)} minutes later, on one Mac, it beat a neural network with neither side looking ahead. It never saw a human game or a solved position. All its training data came from playing itself.</p></header>
			<section className="z-wide-section">
				<h2>The curriculum</h2>
				<p className="z-lede">First it learns from its own careful games, where it can look ahead. Then it practises quickly, by instinct alone, and only winning and losing teaches it. Drag through the training and watch it pass the network.</p>
				<Curriculum />
			</section>
			<section className="z-wide-section">
				<h2>Try one of its lessons</h2>
				<p className="z-lede">When Zero looks ahead, it finds good moves it would miss at a glance. So each of those moves becomes a lesson: next time, see it straight away.</p>
				<Lessons />
			</section>
			<section className="z-wide-section">
				<h2>What it learns is patterns</h2>
				<p className="z-lede">A pattern is a few yes-or-no questions about the squares near a move, and a vote. If every answer is yes, the vote counts. Zero adds up the votes for each column and plays the highest.</p>
				<Patterns />
				<ul className="z-facts">
					<li><b>{n(total)}</b><span>patterns in the finished player</span></li>
					<li><b>1 to {data.depth.length}</b><span>questions in each. More than half have three or four</span></li>
					<li><b>3 shapes</b><span>of four in a row, which it found itself before its first lesson</span></li>
				</ul>
			</section>
			<section className="z-wide-section">
				<More title="Where do the patterns come from?">
					<p>Before any lessons, it looked at 1,500 random games and asked which shapes never appear filled in while a game is still going. It found four across, four up and four diagonally. Those gave it something to ask about, such as whether a piece would complete one.</p>
					<p>Then it studies its lessons in rounds. It finds the places where its votes disagree most with what its search said, takes a pattern that fits there, and adds the one question that explains most of the difference. So every longer pattern grew from a shorter one, and Knotrail keeps those links.</p>
					<p>One game in ten is held back. Those games teach nothing. They show whether the new patterns work on games it did not learn from.</p>
				</More>
				<More title="Why two kinds of teacher?">
					<p>Lessons from the search, with a short practice after each round, got it to about 46% against the network. The search is only as good as its 600 looks ahead, and a copy of it has the same blind spots. In practice nobody tells it which move was good. Over millions of games, the votes that lead to wins grow.</p>
					<p>You can see the change. The finished player picks its first teacher&apos;s favourite move {data.agree[3]}% of the time, less often than the first version did, at {data.agree[0]}%. It plays much better.</p>
				</More>
				<More title="Who decides when it is good enough?">
					<p>After every step except the joining, the new version plays about 2,000 games against the one before, without looking ahead. Only if it scores more than half is it kept. In this run all 16 passed. A version that fails would stay in Knotrail on a branch of its own.</p>
				</More>
				<More title="Why two runs, joined?">
					<p>Two runs from different random starts make different mistakes, and adding their votes evens some of those out. The joining lifted them from about 52% to {data.steps.find((s) => s.kind === "join")?.score[1].toFixed(1)}%, before any more practice. Whether one run could get there alone is not known.</p>
				</More>
				<More title="What people decided">
					<p>We wrote the rules, the search, the kinds of question a pattern can ask, and the order of these steps. That recipe came from earlier players we tried and tested against this network. We didn&apos;t write a single pattern or vote, or order the lessons by difficulty. They come from its own games, in the order it played them.</p>
				</More>
				<More title="Which Zero is this, and how was it measured?">
					<p>This is the second Zero in <Link href="/zero/championship/iv">Championship IV</Link>, the one trained by a single command. The first went the same way, with some steps started by hand. You can&apos;t play either on this site yet. <Link href="/zero/evolution">Evolution</Link> shows an older player that learned differently.</p>
					<p>The last point on the chart is the registered match, played once. We played the other versions afterwards, on the same openings, to draw the curve. No choice in the training depended on them.</p>
					<p>The lessons here were made again from the saved player and its random seed. The count came out the same as in the training log: {n(data.taught)}.{SOURCE && <> <a href={`${SOURCE}/tree/main/results/general/again`}>The log, the player and the command</a> are in the source.</>}</p>
				</More>
			</section>
		</main>
	);
}
