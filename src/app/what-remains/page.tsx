import type { Metadata } from "next";
import Link from "next/link";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { RemainsPicture } from "@/components/RemainsPicture";
import { VERSION } from "@/data/version";

export const metadata: Metadata = { title: "What Happens When You Forget? Knotrail Playground", description: "Scales learn what fruit weighs and let their old results go. See what stays, look at an old delivery again, correct it, and compare what was learned before and after.", alternates: { canonical: "/what-remains" } };
const LINE = { borderColor: "var(--color-mist)" };
const FACTS: [string, string][] = [
	["What stays.", "What the scales were told, and every version of the graph. A weight that was learned is part of the graph. That is why it is still there. Knotrail doesn't remember anything that it did not keep."],
	["What goes.", "What each step worked out for the older deliveries. It can be worked out again from what stays. That takes work, and you see how much. But letting a result go doesn't undo what was learned from it."],
	["What a correction reaches.", "The pears and the total. Every later version of the graph is a new one, since the weight of a pear is in it. The apples and plums keep their weights, because each crate is weighed by itself. If all the fruit were weighed together, they could change too."],
];

export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-10 pb-12 sm:pt-16">
				<div className="col-span-12 lg:col-span-9">
					<p className="voice-evidence text-sm" style={{ color: "var(--color-accent)" }}>PLAYGROUND</p>
					<h1 className="voice-editorial text-5xl sm:text-7xl leading-none mt-5">What happens when you forget?</h1>
					<p className="voice-system text-xl leading-relaxed opacity-85 mt-6 max-w-3xl">Some scales learn what an apple, a pear and a plum weigh. Then they let their old results go. See what is still there, find an old mistake, and put it right.</p>
				</div>
			</header>
			<section className="hause-grid pb-20"><div className="col-span-12 lg:col-span-8 min-w-0"><RemainsPicture /></div></section>
			<section className="hause-grid gap-y-10 py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-4xl sm:text-5xl leading-none">What you are looking at</h2>
				{FACTS.map(([title, text]) => <div key={title} className="col-span-12 md:col-span-4"><h3 className="voice-editorial text-2xl">{title}</h3><p className="voice-system text-base leading-relaxed opacity-85 mt-3">{text}</p></div>)}
			</section>
			<section className="hause-grid py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-3xl sm:text-4xl">What is real here?</h2>
				<div className="col-span-12 md:col-span-9 voice-system text-base leading-relaxed opacity-80 mt-4 space-y-4">
					<p>This is Knotrail {VERSION} running in your browser, and nothing you do is sent anywhere. The graphs, the counts, both histories and the comparison come from the engine. The deliveries are made up: <a className="border-b" href="https://github.com/chrishayuk/knotrail-site/tree/main/playground/remains">a small Rust program</a> written for this site. A test compares every weight with the same rule on plain numbers.</p>
					<p>You let the results go by a press, which calls <code>release</code>. With the limit <code>held_ticks</code> Knotrail does it by itself while a run goes on. Use that with v0.10.1 or later. <Link href="/memory#repair" className="border-b">Why</Link>. The two histories are branches called <code>as-told</code> and <code>corrected</code>. The number that was told first is kept too.</p>
					<p>Second scales run beside these and let nothing go. They show what the correction takes without forgetting. All of it is in your browser&apos;s memory and is gone when you leave the page.</p>
				</div>
			</section>
			<Connection text="And how much should stay?" links={[{ href: "/remember", label: "HOW MUCH SHOULD I REMEMBER?" }, { href: "/forget", label: "FORGET EVERYTHING YOU CAN" }, { href: "/went-wrong", label: "WHEN LEARNING GOES WRONG" }]} />
		</main>
	);
}
