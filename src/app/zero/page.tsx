import type { Metadata } from "next";
import Link from "next/link";
import { Finder } from "@/components/zero/Finder";
import { Hero } from "@/components/zero/Hero";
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
					<p className="z-lede">A non-neural AI that taught itself to play Connect Four through self-play, discovered computational relationships and learned to combine them into new strategies.</p>
					<p className="z-record">{won.wins} wins. {won.draws} draws. {won.losses} losses.</p>
					<p>Championship II: {won.score.toFixed(2)}% against ARENA&apos;s independently trained AlphaZero-style network, with one second of CPU time a move for each. ARENA is not DeepMind&apos;s AlphaZero. <Link href="/zero/championship">How it was measured</Link></p>
					<div className="z-row"><Link className="z-button z-primary" href="/zero/connect-four">Play against Zero</Link><Link className="z-button" href="/zero/championship">Watch the championship</Link><Link className="z-button" href="/zero/discovery">Explore what it discovered</Link></div>
				</div>
				<Hero />
			</header>
			<section className="z-wide-section">
				<h2>What did Zero discover?</h2>
				<p className="z-lede">It was shown boards one move before their games ended, and it noticed what never appears on them. Draw any set of cells, and see whether it would have survived.</p>
				<Finder small />
				<div className="z-pair">
					<div className="z-scroll"><table className="z-table"><caption>The original experiment, on ordinary Connect Four</caption><tbody><tr><td>Candidate relationships between cells</td><td>1,296,603</td></tr><tr><td>Patterns it kept</td><td>3</td></tr></tbody></table></div>
					<div className="z-scroll"><table className="z-table"><caption>The later test, with new games and other boards</caption><tbody><tr><td>Games it worked on, of 8 tried</td><td>7</td></tr><tr><td>Legal moves examined on those seven</td><td>522,351</td></tr><tr><td>Mistakes seen in judging what ends the game</td><td>0</td></tr></tbody></table></div>
				</div>
				<p>The eighth game was out of its reach, and the reason says a lot about what it is. <Link href="/zero/discovery">Go through the whole discovery</Link>, and then try to beat what it built from it.</p>
			</section>
			<section className="z-wide-section">
				<h2>Can intelligence be built without neural networks?</h2>
				<div className="z-columns">
					<div><h3>What it was given</h3><p>The rules of Connect Four: the board, the legal moves, and what counts as a win. A way to search ahead. A way to propose patterns and to weigh them.</p></div>
					<div><h3>What it had to find</h3><p>Which positions are good, which moves deserve a look, and which patterns of stones matter. No human games, no tactics written by hand, no neural network.</p></div>
					<div><h3>What is still open</h3><p>Without search the network is still clearly better. And keeping everything it learned while it learns more has worked for one computation, and not yet in general.</p></div>
				</div>
			</section>
			<section className="z-wide-section">
				<ul className="z-index">{ZERO_PAGES.map((p) => <li key={p.href}><Link href={p.href}><b>{p.title}</b><span>{p.text}</span></Link></li>)}</ul>
			</section>
			<section className="z-wide-section">
				<h2>What is real here?</h2>
				<div className="z-prose">
					<p>The players on these pages are the frozen ones from the experiments. They run in your browser, in the Rust code that was measured, compiled to WebAssembly. There is no account and no server that thinks for them.</p>
					<p>The neural opponent above is a small network that this project trained on 256 games. It is weak, and beating it proves little. The hard test was a much better network from outside the project. Without search that one beat Zero clearly, and with a second to think Zero beat it. The <Link href="/zero/championship">championship</Link> has every game, and the <Link href="/zero/research">research page</Link> has the small networks.</p>
					<p>Zero is built with <Link href="/">Knotrail</Link>. What it learns is a graph of small operations, and every generation is a version that can be opened, changed and run again.</p>
				</div>
			</section>
		</main>
	);
}
