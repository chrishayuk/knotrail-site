import Link from "next/link";
import { More } from "@/components/zero/More";
import { Heat } from "@/components/zero/othello/Discovery";
export const metadata = {title:"Othello research",description:"A second experiment in learning. Explore preferences, persistence, transfer and the limits of graph acquisition.",alternates:{canonical:"/zero/othello/research"}};
export default function Page(){
	return <main className="z-page">
		<header><h1>What carried over?</h1>
			<p className="z-lede">In Connect Four a stone never moves. In Othello a disc can change colour again and again. We took the move learner to a second game and asked what it could pick up on its own.</p>
		</header>
		<section className="z-chapter">
			<Heat />
			<More title="What did the learner receive?">
				<p>The adapter supplied an 8×8 board, legal actions, transitions, passes and outcomes. The move learner could fit local patterns. It received no hand-written bonuses for corners or penalties for their neighbours. The map measures what it chose when each square was offered.</p>
				<p>A separate experiment looked for shapes missing from unfinished games. That method had exposed winning alignments in <Link href="/zero/discovery">Connect Four</Link>. It found no comparable winning structure in Othello.</p>
			</More>
		</section>
		<section className="z-wide-section">
			<h2>From noticing a corner to following a chain</h2>
			<p className="z-lede">After the learner found squares that kept their colour, it could use an earlier conclusion to reach the next one. The test learned from examples of discs changing hands.</p>
			<ul className="z-facts">
				<li><b>3 histories</b><span>independently picked the four corners</span></li>
				<li><b>40 rounds</b><span>on one selected 32×32 position</span></li>
				<li><b>0 refuted</b><span>predictions on 17,408 late positions with the reviewed graph</span></li>
			</ul>
			<More title="What did the graph learn, and what did people supply?">
				<p>Rust supplied the available spatial tests, the learning process and iteration. The learner selected useful relationships and could feed a mark back into later tests. Repeating one candidate blindly produced a counterexample. <Link href="/zero/othello/discovery">Try the continuation</Link>.</p>
				<p>On the same 17,408 boards the reviewed programme found 314,801 of 687,057 permanent discs. A later graph that learned with earlier marks reached 533,835. Both had zero observed errors here. A verifier checked every legal ending for a change of colour, even a temporary one. It supplied no labels during training.</p>
				<p>Size transfer used the acquired rows with a separate interpreter. The 32×32 case is a deliberately deep example. It tests the execution of the relationship on a larger board. It gives no playing-strength result at that size.</p>
			</More>
			<More title="Can learning continue after the teacher stops?">
				<p>With the same stored evidence, a stalled graph could try proposals using earlier computations. The executable and a saved database reproduced six more learning rounds in fresh processes. Five of six fits showed a score adjustment outside the original weighted feature vocabulary on eight legal boards.</p>
				<p>In 393,216 games across four variants and six fits, keeping contributions from later dependencies gave +0.27 percentage points against ordinary search with 100 simulations. The paired 95% interval across 8,192 openings ran from +0.06 to +0.48. On the three newly taught fits alone the estimate was −0.02 points. The planned competitive replication failed. Sustained learning without losses remains open.</p>
				<p><Link href="/zero/othello/inside">Inspect the eight boards</Link>. The live Zero V player is one exported scorer. The recorded examples come from several different revisions.</p>
			</More>
			<More title="What runs here?">
				<p>The browser runs frozen Rust players locally in WebAssembly. Zero Direct is the reference player without search. Zero V illustrates graph-acquired knowledge. The browser plays an exported model and replays earlier investigations. It does not run training.</p>
				<p>Inspection can temporarily disable the use of persistence or mute a Zero V scoring term in a private comparison. The actual player and the game record stay intact.</p>
				<p><a download href="/othello/v1/data/persistence.json">Persistence observations</a> · <a download href="/othello/v1/data/inference.json">Inference traces</a> · <a download href="/othello/v1/data/benchmarks.json">Match results</a></p>
				<p><a href="/othello/v1/NOTICE.txt">Browser adapter notice</a> · <a href="/othello/v1/LICENSE.txt">Project licence</a> · <a href="/othello/v1/rust-notices.txt" download>Rust component notices</a></p>
			</More>
			<div className="z-row"><Link className="z-button z-primary" href="/zero/othello/inference">Trace the inference</Link><Link href="/zero/othello/leaderboard">See the match results</Link></div>
		</section>
	</main>;
}
