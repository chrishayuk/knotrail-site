import type { Metadata } from "next";
import Link from "next/link";
import { More } from "@/components/qsystems/Parts";
import { ThreeQuestions } from "@/components/qsystems/ThreeQuestions";
import { PAGES } from "@/data/qsystems/story";

export const metadata: Metadata = { description: "In 1969 Alain Colmerauer's machine could read French, from rules he wrote by hand. This one read 1,400 plain sentences, asked what three of them mean, and now says the same things. No neural network.", alternates: { canonical: "/qsystems" } };
export default function Page() {
	return (
		<main>
			<header className="q-head">
				<h1>The AI that asked three questions.</h1>
				<p className="q-lede">In Montréal in 1969, Alain Colmerauer had a machine that could read a French sentence and say it again in every other way. He wrote its rules himself. This learner has none of them. It gets 1,400 sentences, and it may ask what a few of them mean.</p>
				<p className="q-on"><Link href="/qsystems/questions">Or choose your own three first →</Link></p>
			</header>
			<ThreeQuestions />
			<section className="q-section">
				<ul className="q-facts">
					<li><b>3 answers</b><span>were enough here. Eight more batches of sentences took between three and six.</span></li>
					<li><b>1,174 of 1,174</b><span>new meanings, said in exactly the ways the 1969 machine says them</span></li>
					<li><b>0 invented</b><span>among 122,904 sentences</span></li>
				</ul>
				<p className="q-lede">It is a very small French: three verbs, four names, and sentences inside sentences. The learner was told what a pattern can look like, and sometimes the only right answer it has is another question. <Link href="/qsystems/limits">Here is what it was given</Link>.</p>
			</section>
			<ul className="q-index">{PAGES.map((p) => <li key={p.href}><Link href={p.href}><b>{p.title}</b><span>{p.text}</span></Link></li>)}</ul>
			<section className="q-section">
				<More title="Is that the original machine?">
					<p>No program of 1969 is known to survive. This one was rebuilt from Colmerauer&apos;s own report of September 1970, which gives the whole language, the French rules and a worked example. The rebuilt machine prints the same eighteen sentences that he printed for it. It is <a href="https://github.com/chrishayuk/q-systems">open source</a>, with the evidence for every decision.</p>
					<p>It has not been changed. The learner is a new program beside it.</p>
				</More>
				<More title="Where do the 1,400 sentences come from?"><p>From the 1969 rules. Each is one sentence that those rules can write, chosen at random, with nothing to say what it means or which others mean the same. So it is clean, correct French of a very small kind, and not text that somebody wrote.</p></More>
				<More title="How does it choose what to ask?"><p>It looks for the sentence with the most kinds of pattern that it can&apos;t explain yet. That way of choosing was given to it. The answer it gets is the whole meaning of that sentence, which settles several patterns at once.</p></More>
				<More title="What is running on this page?"><p>Both machines, in your browser. The 1969 machine is the rebuilt one, compiled for the web. The learner is the one from the experiment, written again for this page and checked against the records. Nothing is sent anywhere, and there is no neural network.</p></More>
			</section>
		</main>
	);
}
