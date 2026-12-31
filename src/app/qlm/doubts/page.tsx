import Link from "next/link";
import { source } from "@/lib/qlm";
export const metadata = { title: "What can’t we conclude?" };
export default function Page() {
	return (
		<main>
			<header className="intro">
				<p className="eyebrow">Doubts</p>
				<h1>What can’t we conclude?</h1>
				<p className="lead">
					A good guess in a repeated story says little about an unfamiliar situation. A learner can copy a word, agree with a clue for the wrong
					reason or assign a high probability to an outcome that never happens.
				</p>
			</header>
			<section id="maths">
				<h2>Can it do the maths?</h2>
				<p>
					The public Foundation evaluation reports zero exact prefix matches across 2,100 questions. Only 197 answers were expressible within the
					vocabulary and draw limits.{" "}
					<a className="action" href={source + "/docs/benchmarks.md"}>
						Read the evaluation protocol ↗
					</a>
				</p>
			</section>
			<Link className="action" href="/qlm/tokenisation">
				Continue · What is a word? →
			</Link>
		</main>
	);
}
