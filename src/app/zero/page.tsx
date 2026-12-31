import type { Metadata } from "next";
import Link from "next/link";
import { SOURCE } from "@/data/zero/source";
import { Finder } from "@/components/zero/Finder";
import { Hero } from "@/components/zero/Hero";
import { TacticGraph } from "@/components/zero/TacticGraph";
import { More } from "@/components/zero/More";
import { match } from "@/data/zero/editions";
import { ZERO_PAGES } from "@/data/zero/pages";

const won = match("ii", "1000");

export const metadata: Metadata = { description: "An experimental AI that learns Connect Four by playing itself, with no neural network. Play against it, replay its championship, and take its decisions apart, all in your browser.", alternates: { canonical: "/zero" } };
export default function Page() {
	return (
		<main>
			<header className="z-hero">
				<div>
					<h1>Intelligence without neural networks.</h1>
					<p className="z-lede"><strong>Knotrail Zero is an experimental AI that taught itself Connect Four by playing against itself.</strong> It runs in your browser. Play it, watch it learn, and take its decisions apart.</p>
					<p className="z-lede">It worked out that four in a row wins by examining unfinished games, and used that to learn a new tactic. With one second to think, it beat an AlphaZero-style neural network that somebody else trained. In smaller tests, ordinary search did about as well, and a faster version of the network won when both had less time. <Link href="/zero/doubts">Here is what the learning adds</Link>.</p>
					<div className="z-row"><Link className="z-button z-primary" href="/zero/discovery">See what it discovered</Link><Link className="z-button" href="/zero/connect-four">Play against Zero</Link><Link className="z-button" href="/zero/championship">Watch the championship</Link></div>
					<p className="z-record">{won.wins} wins. {won.draws} draws. {won.losses} losses.</p>
					<p>{won.score.toFixed(2)}% of the points, with the same processor time for both. The opponent is ARENA Education&apos;s network, not DeepMind&apos;s AlphaZero. <Link href="/zero/championship">How it was measured</Link></p>
				</div>
				<Hero />
			</header>
			<section className="z-wide-section">
				<h2>Nobody told this learner that four in a row wins.</h2>
				<p className="z-lede">The game engine knows the rules, and stops each game when somebody wins. The learner sees only the boards from before that moment, and looks for patterns that never appear. Run it.</p>
				<Finder small />
				<ul className="z-facts">
					<li><b>7 of 8</b><span>games whose winning lines it found, in a later test</span></li>
					<li><b>0 wrong</b><span>of 522,351 legal moves judged in those seven games</span></li>
					<li><b>61 positions</b><span>where the earlier Zero let a win slip and the new one always wins</span></li>
				</ul>
				</section>
			<section className="z-wide-section" id="tactic">
				<h2>It built this from them. Now break it.</h2>
				<p className="z-lede">Zero used those patterns to build a tactic: leave two ways to win, so that one move cannot block both. Take a pattern out, and see whether the tactic survives.</p>
				<TacticGraph small />
				<div className="z-row"><Link className="z-button z-primary" href="/zero/inside">Try other positions</Link><Link className="z-button" href="/zero/discovery#beat">Try to beat it</Link></div>
			</section>
			<section className="z-wide-section">
				{SOURCE && <p className="z-lede">You need not take our word for it. <a href={SOURCE}>The source is public</a>, with one command for each claim.</p>}
				<ul className="z-index">{ZERO_PAGES.map((p) => <li key={p.href}><Link href={p.href}><b>{p.title}</b><span>{p.text}</span></Link></li>)}</ul>
			</section>
			<section className="z-wide-section">
				<More title="What was Zero given, and what did it learn?">
					<p>There are two learners. The player was given the rules of Connect Four, including what counts as a win, and ways to search ahead and to weigh patterns. From its own games it learned which positions are good and which moves deserve a look. No human games, no tactics written by hand, no neural network.</p>
					<p>The discovery experiment was not told what wins. It saw boards from games that had not ended yet.</p>
				</More>
				<More title="What is still open?">
					<p>How much of the championship is learning, and how much is fast search. In a small test at one second a move, <Link href="/zero/doubts">ordinary search did about as well</Link>. Without search the network is still clearly better. And Zero <Link href="/zero/evolution">forgets things it had learned</Link>. Keeping everything it learned while it learns more has worked for one computation, and not yet in general.</p>
				</More>
				<More title="What is running on these pages?">
					<p>The frozen players from the experiments, in your browser, in the Rust code that was measured. There is no account and no server that thinks for them.</p>
					<p>The opponent in the live game above is a small network that this project trained on 256 games. It is weak, and beating it proves little. The <Link href="/zero/championship">championship</Link> was against a much better network from outside the project.</p>
					<p>Zero is built with <Link href="/">Knotrail</Link>. What the original player learned is a graph of small operations, and every generation is a version that can be opened, changed and run again. The three patterns and the tactic of Zero III are a graph too, and you can <Link href="/zero/inside">take it apart</Link>. The search that found them, and the fast program that plays, are ordinary Rust.</p>
				</More>
			</section>
		</main>
	);
}