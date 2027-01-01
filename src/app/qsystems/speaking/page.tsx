import type { Metadata } from "next";
import Link from "next/link";
import { More } from "@/components/qsystems/Parts";
import { Speaks } from "@/components/qsystems/Speaks";
import { RESULTS } from "@/data/qsystems/story";

const n = (x: number) => x.toLocaleString("en-GB"), { place, order, full } = RESULTS.models;
export const metadata: Metadata = { title: "It Understands. It Can't Speak", description: "Three learned grammars read every test sentence correctly. Asked to speak, one of them invents 373,448 wrong sentences.", alternates: { canonical: "/qsystems/speaking" } };
export default function Page() {
	return (
		<main>
			<header className="q-head"><h1>It understands. It can&apos;t speak.</h1><p className="q-lede">These are three grammars from the first attempt, and two of them are wrong. The test that everybody would run first says that all of them are fine.</p></header>
			<Speaks />
			<section className="q-section">
				<p className="q-lede">Asking whether it understands what is right doesn&apos;t show whether it knows what is wrong.</p>
				<div className="q-scroll"><table className="q-table"><thead><tr><th>What the learner looks at</th><th>Rules</th><th>Read correctly</th><th>Missing</th><th>Invented</th></tr></thead><tbody>{([["Where a clause stands", place], ["And in which order", order], ["And what is around it", full]] as const).map(([name, m]) => <tr key={name}><td>{name}</td><td>{m.rules}</td><td>{n(m.read - 300)} of 1,284</td><td>{m.missed}</td><td>{n(m.extra)}</td></tr>)}</tbody></table></div>
				<More title="Weren't there wrong sentences in the reading test?"><p>There were 300, made by swapping words, and all three grammars turned every one away. They were the wrong kind of wrong. Another 300, made from the second grammar&apos;s own mistakes, were accepted by the first two and refused by the third. Those were chosen because the second grammar makes them, so they don&apos;t say how often such mistakes turn up by themselves.</p></More>
				<More title="Could it have picked the right one by itself?"><p>Yes. For each of its fifteen questions it had been given every correct answer. On those alone the three grammars invent {RESULTS.bought.join(", ").replace(/, (\d+)$/, " and $1")} sentences. The first one that invents nothing is the right one. We only checked this afterwards.</p></More>
				<p className="q-on"><Link href="/qsystems/evidence">Next: what happens when a lesson is taken back? →</Link></p>
			</section>
		</main>
	);
}
