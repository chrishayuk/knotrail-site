import type { Metadata } from "next";
import Link from "next/link";
import { More } from "@/components/qsystems/Parts";
import { Withdraw } from "@/components/qsystems/Withdraw";

export const metadata: Metadata = { title: "Take a Lesson Back", description: "The learned French runs as a Knotrail graph. Withdraw one example, and only the answers that rest on it wait.", alternates: { canonical: "/qsystems/evidence" } };
export default function Page() {
	return (
		<main>
			<header className="q-head"><h1>Take a lesson back.</h1><p className="q-lede">It learned from examples. So what should it do when an example turns out to be wrong? Here the grammar of the 158 lessons runs on <Link href="/">Knotrail</Link>, and every answer is joined to the lessons it came from.</p></header>
			<Withdraw />
			<section className="q-section">
				<h2>Waiting is an old idea.</h2>
				<p className="q-lede">Around 1967, in Aberdeen, Michael Foster and Ted Elcock built Absys. When it met something it couldn&apos;t work out yet, it didn&apos;t fail. It put the question to one side until it knew more.</p>
				<More title="Why does an answer wait when only one rule is gone?"><p>An answer here means every way to say something. With one rule missing, the machine could still give some of them. It could no longer say that it had given them all, so it doesn&apos;t give an answer.</p></More>
				<More title="Do most lessons matter that much?"><p>No. Of the 150 lessons that taught it rules, 144 can be taken away one at a time and no rule is lost, because another lesson teaches the same thing. Try a few.</p></More>
				<More title="Can a wrong lesson be put right?"><p>Yes, in the cases that were tried. In the experiment, 108 lessons were spoiled one at a time by swapping two names. Replacing just that lesson gave the correct grammar every time, and nothing else had to be learned again. Those were the lessons that no later one was built on.</p></More>
				<More title="Is Absys running here?"><p>No. The idea of waiting comes from Absys, and the engine is Knotrail. Absys itself is <a href="https://github.com/chrishayuk/absys">rebuilt separately</a>.</p></More>
				<p className="q-on"><Link href="/qsystems/limits">Next: where it fails →</Link></p>
			</section>
		</main>
	);
}
