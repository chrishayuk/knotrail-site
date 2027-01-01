import Link from "next/link";
import { Board } from "./Board";
import { replay } from "@/lib/zero/replay";

// A championship ending and a legal Othello illustration. Neither needs an engine download.
const four = replay("102264422414544113560215500521500666633");
export const example = ".B.WWW..BBBBB..W.WWBBW.WW..BBBBW..WWBWW....BBBWB..BBWWWW...B.W.B";

export function Experiments() {
	return <header className="z-two">
		<h1>Intelligence without neural networks.</h1>
		<p className="z-lede">Can an AI discover something, build on it and show you how it did it? Two games put that question to the test.</p>
		<div className="z-experiments">
			{[false, true].map(second => {
				const game = second ? "Othello" : "Connect Four";
				return <section key={game}>
					<div><p className="z-ordinal">0{second ? 2 : 1} / {game}</p>
						<h2>{second ? "What can never change?" : "What does winning look like?"}</h2>
						<p>{second ? "Zero discovered which pieces could never be taken. One discovery led to the next, even on a board sixteen times the size." : "A learner that was never told how to win found out from unfinished games. Then it built a tactic from the patterns it found."}</p>
					</div>
					<Link className="z-cover" prefetch={false} href={second ? "/zero/othello/discovery" : "/zero/discovery"} aria-label={"See the " + game + " discovery"}>
						{second ? <div className="z-mini" aria-hidden>{[...example].map((disc, k) => <span key={k} data-disc={disc} />)}</div> :
							<Board cells={four.cells} line={four.line} colours={["var(--z-amber)", "var(--z-rival)"]} label="Championship II, first game at one second per move" />}
					</Link>
					<div className="z-row">
						<Link prefetch={false} className="z-button z-primary" href={second ? "/zero/othello/discovery" : "/zero/discovery"}>Discover</Link>
						<Link prefetch={false} className="z-button" href={second ? "/zero/othello" : "/zero/connect-four"}>Play</Link>
						<Link prefetch={false} href={second ? "/zero/othello/inside" : "/zero/inside"}>Inside</Link>
						<Link prefetch={false} href={second ? "/zero/othello/research" : "/zero/research"}>Research</Link>
					</div>
				</section>;
			})}
		</div>
	</header>;
}
