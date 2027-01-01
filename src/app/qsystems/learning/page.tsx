import type { Metadata } from "next";
import Link from "next/link";
import { Analogy } from "@/components/qsystems/Analogy";
import { Deeper } from "@/components/qsystems/Deeper";
import { Lessons } from "@/components/qsystems/Lessons";
import { OneAtATime } from "@/components/qsystems/OneAtATime";
import { More } from "@/components/qsystems/Parts";
import { RESULTS } from "@/data/qsystems/story";

const [cycle, weak] = RESULTS.sample;
export const metadata: Metadata = { title: "The First Attempt: 158 Lessons", description: "Watch a learner without a neural network work out 60 rules of French from 158 examples, then use them on sentences deeper than any it was shown.", alternates: { canonical: "/qsystems/learning" } };
export default function Page() {
	return (
		<main>
			<header className="q-head"><h1>The first attempt had a very good teacher.</h1><p className="q-lede">Before the learner that asks three questions there was another one. Each of its lessons was a sentence together with its meaning. Alice sees Bob. Bob is seen by Alice. David sees Sarah. Sarah is seen by David. Something here has nothing to do with the four of them. A learner can find it by asking what stays the same.</p></header>
			<Lessons />
			<section className="q-section" id="deeper"><h2>Now ask it for something new.</h2><p className="q-lede">No lesson had more than two clauses inside one another. A rule doesn&apos;t care how deep it is used.</p></section>
			<Deeper />
			<section className="q-section" id="analogy"><h2>Then teach it less.</h2><p className="q-lede">Keep back the deep lessons for two of the three verbs. Can it work those out from the third?</p></section>
			<Analogy />
			<section className="q-section" id="single"><h2>And then make it harder.</h2><p className="q-lede">For every question, this learner was told every correct answer. Nobody learns a language like that. Give it one answer at a time instead.</p></section>
			<OneAtATime />
			<section className="q-section">
				<More title="The record for one reply at a time">
					<div className="q-scroll"><table className="q-table"><thead><tr><th>Replies</th>{cycle.at.map((a) => <th key={a.requests}>{a.requests.toLocaleString("en-GB")}</th>)}</tr></thead><tbody>{[["Questions in turn", cycle] as const, ["Weakest rule first", weak] as const].map(([name, r]) => <tr key={name}><td>{name}</td>{r.at.map((a) => <td key={a.requests}>{a.right} of {a.of}</td>)}</tr>)}</tbody></table></div>
					<p>The learners above draw new replies each time, so their numbers differ a little from these. In both, they are asked the same fifteen questions, which somebody chose for them.</p>
				</More>
				<More title="What are the 158 lessons?"><p>Eight sentences with their meanings, to begin with. Then fifteen questions, and for each one every correct answer: 150 sentences. The learner asked for the next question wherever its table still had a gap.</p><p>Asking was not what made the difference. A fixed list that covers the same ground did as well. Questions drawn at random did much worse.</p></More>
				<More title="Are all 982 tests deeper than the lessons?"><p>No. 256 of them go three or four deep, which no lesson did. The other 726 are new meanings that are no deeper than the lessons, and some of those branch on both sides.</p></More>
				<More title="How does the guessing work?"><p>For the verb it knows well, it looks at how a rule changes from one place to another, such as QUE becoming CE QUE. It then makes the same change for the other two verbs. That method was given to it. The rules it found with it were not.</p><p>In this French the change is the same for every verb, so the guess is right. In a language with exceptions it would sometimes be wrong.</p></More>
				<p className="q-on"><Link href="/qsystems/speaking">Next: does it really understand? →</Link></p>
			</section>
		</main>
	);
}
