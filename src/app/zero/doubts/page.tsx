import type { Metadata } from "next";
import Link from "next/link";
import { Speed } from "@/components/zero/Rematch";
import { SOURCE } from "@/data/zero/source";

export const metadata: Metadata = { title: "Why You Might Not Be Impressed", description: "The best objections to Knotrail Zero, how far each one is right, and what the evidence says.", alternates: { canonical: "/zero/doubts" } };
type Verdict = "Fair" | "Partly fair" | "Open" | "True, and useful";
const DOUBTS: { say: string; verdict: Verdict; answer: React.ReactNode }[] = [
	{ say: "Isn’t it just brute force?", verdict: "Partly fair", answer: <><p>In Championship III, ordinary UCT played the same native opponent from both sides of the same 512 openings. At one CPU second per move, Guided scored 53.91% and plain UCT 44.68%. The paired difference was +9.23 percentage points, with a 95% interval from +6.37 to +12.09.</p>
			<p>That separates the two complete players. Guided changes how search is run as well as what it knows. Isolating the contribution of acquired knowledge would require switching parts off one at a time.</p>
			<details><summary>Why we couldn’t answer with the earlier Python test</summary><ul className="z-runs">{([["Zero III", 58.33], ["Ordinary search", 55.3]] as const).map(([name, v], i) => <li key={name}><span>{name}</span><i aria-hidden="true"><b style={{ width: v + "%", background: i ? undefined : "var(--z-amber)" }} /></i><strong>{v.toFixed(2)}%</strong></li>)}</ul><p>That is 66 games each, far too few to separate them. The difference could be anything from 9 points worse to 15 better. So this does not show that they are equal either.</p><p>With 100 simulations each, Guided scored 32.35% and ordinary search 14.71% in a separate 136-game test. Matching simulations and matching CPU time ask different questions.</p></details></> },
	{ say: "Did you cripple the network?", verdict: "Partly fair", answer: <><p>Rust against single-threaded Python and PyTorch gave Zero a real implementation advantage. So we moved the opponent’s search to C++ and its CPU calculations to Apple Accelerate, keeping the same trained weights.</p><Speed/>
		<p>All 6,705 direct choices agreed. With search, 96 of 96 agreed at 16 simulations and again at 100. Small numerical differences can still affect longer searches.</p>
		<p>At 25 ms the faster opponent won. Guided took 43.75% over 256 games. A 48-game one-second pilot was inconclusive. In the registered rematch Guided took 47.07%, 50.00%, 52.98% and 53.91% at 100, 250, 500 and 1,000 ms respectively. <Link href="/zero/championship">See both competitors and their ranges</Link>.</p></> },
	{ say: "Did you beat AlphaZero?", verdict: "Fair", answer: <p>No. We tested an independently trained AlphaZero-style Connect Four network from ARENA Education, with our own search. DeepMind’s original AlphaZero never played here.</p> },
	{ say: "Would Zero win everywhere?", verdict: "Open", answer: <p>We have evidence for these frozen players on an Apple M3 Max and a particular panel of six-move openings. The range describes variation across those openings. A GPU, different search, new training run, different starting positions or another game could change the outcome.</p> },
	{ say: "You gave it the answer.", verdict: "Partly fair", answer: <p>The learner was given the kind of thing to look for: patterns of two to six cells, the same wherever they are shifted or mirrored, and general ways to count. It was not told that lines matter, or that four does. It kept 3 of 1,296,603. Ask it for seven in a row, which it cannot describe, and it <Link href="/zero/discovery#games">finds nothing</Link>.</p> },
	{ say: "It is a one-layer network with extra steps.", verdict: "Partly fair", answer: <p>Its weighted patterns can be written that way: a sum of features, fitted to examples. The patterns it discovered, and the rule it built from them, are different. Each is a statement that can be read, tested and <Link href="/zero/inside">switched off</Link>, and no weight says how much it counts.</p> },
	{ say: "This is old.", verdict: "Fair", answer: <><p>The parts are. This work stands on:</p><ul className="z-refs">
		<li><a href="https://doi.org/10.1007/3-540-48957-6_8">Buro, 1998</a>. Evaluations for Othello, built from combinations of simple features.</li>
		<li><a href="https://repository.essex.ac.uk/3820/">Lucas, 2008</a>. N-tuple systems that learned Othello by self-play.</li>
		<li><a href="https://doi.org/10.1007/978-3-642-32937-1_19">Thill, Koch and Konen, 2012</a>. The same idea on Connect Four, by self-play alone.</li>
		<li><a href="https://ebooks.iospress.nl/publication/6968">Björnsson, 2012</a>. The rules of board games, learned by watching.</li>
		<li><a href="https://doi.org/10.1007/s10994-019-05843-w">Cropper, Evans and Law, 2020</a>. Learning the rules of games from records of play, as a general problem.</li>
	</ul><p>What this project adds is a chain that you can follow: patterns found in unfinished games, a new rule built from them, and the positions where that rule turns a missed win into a certain one.</p></> },
	{ say: "Connect Four was solved in 1988.", verdict: "True, and useful", answer: <p>James Allen and Victor Allis did it independently. A solved, small game is why &quot;always wins&quot; can be checked here against every defence. It also means that none of this shows it would work on a larger game.</p> },
	{ say: "Intelligence? Really?", verdict: "Fair", answer: <p>It plays one small game, and it does not understand anything beyond it. If the word bothers you, read &quot;learning&quot;. The question is whether something can find ideas, use them to form new ones, and show you which they were.</p> },
	{ say: "Where is the source?", verdict: SOURCE ? "Partly fair" : "Fair", answer: SOURCE ? <p>It is <a href={SOURCE}>public</a> for the earlier experiments. The native extension is under review. Start with the discovery: random games in, three shapes out. Training Zero III again from nothing still needs files that are not in it.</p> : <p>Not public yet. You can download the players and every championship game, and run the discovery on this site. That lets you check the results, and not yet the learning.</p> },
	{ say: "You picked your best run.", verdict: "Fair", answer: <><p>For the original player without search, yes. It was the best of 66 entries. The same recipe on three training runs, in a smaller test against 100 simulations:</p><ul className="z-runs">{([["The run that was picked", 55.53], ["Second run", 44.79], ["Third run", 38.61]] as const).map(([name, v], i) => <li key={name}><span>{name}</span><i aria-hidden="true"><b style={{ width: v + "%", background: i ? undefined : "var(--z-amber)" }} /></i><strong>{v.toFixed(2)}%</strong></li>)}</ul><p>In the larger test the picked run scored 61.65%. For the discovery nothing was picked: three separate streams of games found the same patterns and built the same rule.</p></> },
];
export default function Page() {
	return (
		<main className="z-page">
			<header><h1>Why you might not be impressed</h1><p className="z-lede">The best objections we know, how far each one is right, and what the evidence says.</p></header>
			<ol className="z-doubts">{DOUBTS.map((d) => <li key={d.say}><div><h2>{d.say}</h2><span data-verdict={d.verdict}>{d.verdict}</span></div><div>{d.answer}</div></li>)}</ol>
			<p>Still curious? <Link href="/zero/discovery">Run the discovery yourself</Link>, or read <Link href="/zero/research">what was tried</Link>.</p>
		</main>
	);
}