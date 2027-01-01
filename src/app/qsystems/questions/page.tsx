import type { Metadata } from "next";
import Link from "next/link";
import { More } from "@/components/qsystems/Parts";
import { YourThree } from "@/components/qsystems/YourThree";
import { RESULTS } from "@/data/qsystems/story";

const s = RESULTS.open.staged;
export const metadata: Metadata = { title: "Which Three Questions Would You Ask?", description: "A learner understood this French after three answers. Choose three sentences yourself, and see how far they take you.", alternates: { canonical: "/qsystems/questions" } };
export default function Page() {
	return (
		<main>
			<header className="q-head"><h1>Which three would you ask?</h1><p className="q-lede">You have found nine kinds of pattern in a language, and you don&apos;t know what any of them mean. You may have three sentences explained. Choose well.</p></header>
			<YourThree />
			<section className="q-section">
				<p className="q-lede">There are {RESULTS.hidden.choices.toLocaleString("en-GB")} ways to choose three of the 1,400. Only {RESULTS.hidden.enough.toLocaleString("en-GB")} of them settle all nine: about one in {Math.round(RESULTS.hidden.choices / RESULTS.hidden.enough).toLocaleString("en-GB")}.</p>
				<More title="Is that a fair comparison?"><p>It is what blind chance would do. Somebody who looks for sentences with different patterns does much better, and that is what the learner was told to do. In eight other batches it needed between three and six.</p></More>
				<More title="How much does choosing help?">
					<div className="q-scroll"><table className="q-table"><thead><tr><th>Sentences explained</th><th>Meanings said exactly right</th></tr></thead><tbody>{[["The first 3", s["first-3"]], ["The first 8", s["first-8"]], ["The first 16", s["first-16"]], ["The first 24", s["first-24"]], ["3 that it chose", s.active], ["The same 3, without the other sentences", s["pairs-only"]]].map(([name, n]) => <tr key={name}><td>{name}</td><td>{n.toLocaleString("en-GB")} of 1,174</td></tr>)}</tbody></table></div>
					<p>This is another run of the experiment, with 2,200 sentences. With the 1,400 sentences on these pages, the first sixteen are enough and the first eight are not.</p>
					<p>The last row matters as much as the others. The three answers are worth nothing without the patterns that it had already found by itself.</p>
				</More>
				<p className="q-on"><Link href="/qsystems/learning">Next: the attempt before this one →</Link></p>
			</section>
		</main>
	);
}
