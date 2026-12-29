import type { Metadata } from "next";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { ForgetPicture } from "@/components/ForgetPicture";
import { VERSION } from "@/data/version";

export const metadata: Metadata = { title: "Forget Everything You Can: Knotrail Playground", description: "Two shops with the same days. One loses every result it kept. Ask both the same question: the answers and their fingerprints are the same, and you see what the second one cost. Real Knotrail in your browser.", alternates: { canonical: "/forget" } };
const LINE = { borderColor: "var(--color-mist)" };
const FACTS: [string, string][] = [
	["What is thrown away.", "Every saved result, and every note of where it held. What stays is what the shop was told, the graph it ran on, and checkpoints that were verified."],
	["The fingerprint says more than the number.", "Two answers can be equal by chance. The fingerprint covers what the answer rests on, all the way back: each day, each step and each connection. If it is the same, the answer came about in the same way."],
	["A checkpoint is a shortcut that was checked.", "It holds what later days need. Knotrail doesn't trust it because it is there. It works the days before it out a second time, compares, and only then goes on from it."],
];

export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-10 pb-12 sm:pt-16">
				<div className="col-span-12 lg:col-span-9">
					<p className="voice-evidence text-sm" style={{ color: "var(--color-accent)" }}>PLAYGROUND</p>
					<h1 className="voice-editorial text-5xl sm:text-7xl leading-none mt-5">Forget everything you can.</h1>
					<p className="voice-system text-xl leading-relaxed opacity-85 mt-6 max-w-3xl">A result can be worked out again. What it rests on can&apos;t. So throw the results away, all of them, and ask the same question.</p>
				</div>
			</header>
			<section className="hause-grid pb-20"><div className="col-span-12 min-w-0"><ForgetPicture /></div></section>
			<section className="hause-grid gap-y-10 py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-4xl sm:text-5xl leading-none">What you are looking at</h2>
				{FACTS.map(([title, text]) => <div key={title} className="col-span-12 md:col-span-4"><h3 className="voice-editorial text-2xl">{title}</h3><p className="voice-system text-base leading-relaxed opacity-85 mt-3">{text}</p></div>)}
			</section>
			<section className="hause-grid py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-3xl sm:text-4xl">What is real here?</h2>
				<div className="col-span-12 md:col-span-9 voice-system text-base leading-relaxed opacity-80 mt-4 space-y-4">
					<p>This is Knotrail {VERSION} running in your browser, and nothing you do is sent anywhere. The counts of steps are the engine&apos;s own. The shop is made up: <a className="border-b" href="https://github.com/chrishayuk/knotrail-site/tree/main/playground/restart">a small Rust program</a> written for this site, and a test compares every day with the same shop on plain numbers.</p>
					<p><strong>Losing results costs time, never an answer.</strong> That holds for results you throw away on purpose, for those that no longer fit under the limit you set, and for damaged ones, which are noticed and not used.</p>
					<p>It doesn&apos;t hold for what the calculation was told. If that is damaged, nobody can work it out again. Knotrail then refuses and says what is wrong. <a className="border-b" href="/recovery">See what happens when something goes wrong</a>.</p>
				</div>
			</section>
			<Connection text="So what does it have to remember?" links={[{ href: "/what-remains", label: "AND WHAT WAS LEARNED?" }, { href: "/evidence", label: "WHAT KNOTRAIL REMEMBERS" }, { href: "/recovery", label: "WHEN SOMETHING GOES WRONG" }, { href: "/measurements", label: "WHAT IT COSTS" }]} />
		</main>
	);
}
