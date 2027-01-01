import type { Metadata } from "next";
import { Marker } from "@/components/qsystems/Marker";
import { Meant } from "@/components/qsystems/Meant";
import { More } from "@/components/qsystems/Parts";
import { RESULTS } from "@/data/qsystems/story";

export const metadata: Metadata = { title: "What Did You Mean?", description: "Take three small words out of French, and one sentence can mean two things. Then the machine has to ask. What it was given, and how to check every number.", alternates: { canonical: "/qsystems/limits" } };
export default function Page() {
	return (
		<main>
			<header className="q-head"><h1>Three small words.</h1><p className="q-lede">It found the patterns in French by itself. So how much does it depend on French being easy to take apart?</p></header>
			<Marker />
			<section className="q-section" id="meant"><h2>What did you mean?</h2><p className="q-lede">Some sentences now have two meanings, and both are right. More French lessons can&apos;t settle that. Only you can.</p></section>
			<Meant />
			<section className="q-section">
				<p className="q-lede">In Aberdeen in 1967, a system called Absys could leave a sum unfinished until it knew enough to go on. This is the same idea, almost sixty years later.</p>
				<More title="How often does it have to ask?"><p>In the experiment, {RESULTS.hidden.ambiguous} of the 1,092 sentences had at least two meanings. The 1969 machine confirmed a second one for each of them. The learner asked {RESULTS.hidden.asked.toLocaleString("en-GB")} yes or no questions in all, and found every meaning that was intended. Whoever answered always told the truth. These questions come on top of the three it needed to learn the language.</p></More>
				<More title="Did the newer learner solve the missing words?"><p>For this French, yes. But most of the loss came from a condition that we had added ourselves. Without that condition the old learner recognises {RESULTS.hidden.relaxed.toLocaleString("en-GB")} of the 1,092, and the newer way of finding where a part begins adds the last {RESULTS.hidden.recognised - RESULTS.hidden.relaxed}. One of its settings was chosen on this same French. We have not tested whether it rejects wrong sentences in the language without LE FAIT QUE.</p></More>
				<More title="Does it work for other languages?"><p>For very small invented ones. It found the layout of 224 out of 224 languages with unknown words, and could then learn the meaning of 223. When it carried a habit from old languages to new ones that share it, it was right in 64 of 64. When the new ones did the opposite, it was right in none of 64. It can&apos;t yet notice that a habit no longer holds.</p></More>
				<More title="What was it given, and what did it find?">
					<div className="q-given"><div><h3>Given</h3><ul><li>A pattern has two parts, with words before and between them.</li><li>Patterns can stand inside one another.</li><li>What may stand in a place depends on the word before it.</li><li>The largest group of words that can replace each other are the names.</li><li>How to choose a question.</li><li>The whole meaning of each sentence that it asks about.</li></ul></div><div><h3>Found</h3><ul><li>Which words are names, and which are verbs.</li><li>All sixty patterns, with their French words.</li><li>When to say QUE, LE FAIT QUE or CE QUE.</li><li>Which patterns mean the same, and who does what to whom.</li></ul></div></div>
					<p>The person who designed the learner had read the sixteen rules. The learner had not.</p>
				</More>
				<More title="Did it work at the first try?"><p>No. The first version found 200 patterns, many of them wrong, and accepted 98 of 300 sentences made to look right. It was given two more conditions, and then found sixty. Those conditions were kept as they were for the next eight batches, which all gave the same result.</p></More>
				<More title="Did it find Colmerauer's sixteen rules?"><p>No. It found patterns of its own, which do the same on everything we tried. His rules are fewer because they work in stages, and the learner doesn&apos;t. Nobody has proved that the two always agree.</p></More>
				<More title="Can it learn when to doubt itself?"><p>Partly. In another experiment the language kept changing, and the learner could check one thing at a time. Learning what changes often made 18.9% fewer errors than checking everything in turn. When the habits of the language were turned round, the same learned judgement made 47.3% more errors, and lost all 32 comparisons.</p></More>
				<More title="Does it need less data?"><p>It needs fewer explanations: three instead of 158 lessons. It needs far more plain sentences to do that: 1,400. We have not shown that it is cheaper overall.</p></More>
				<More title="Is this a language model?"><p>No. It has no probabilities and no idea what is likely. It knows three verbs and four names, and how they fit together.</p></More>
				<More title="How can I check this?"><p>The 1969 machine is <a href="https://github.com/chrishayuk/q-systems">public</a>, at commit {RESULTS.machine.slice(0, 7)}. Here are <a href="/qsystems/sentences.txt">the 1,400 sentences</a> and <a href="/qsystems/meanings.json">the 1,174 test meanings</a>, and for the first attempt <a href="/qsystems/seed.tsv">its first eight lessons</a>, <a href="/qsystems/queries.tsv">the other 150</a> and <a href="/qsystems/cases.json">its 982 test meanings</a>. The first page runs both machines on all 1,174 in front of you. The recognition figures on this page are records.</p></More>
			</section>
		</main>
	);
}
