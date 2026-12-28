import type { Metadata } from "next";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { PastPicture } from "@/components/PastPicture";
import { VERSION } from "@/data/version";

export const metadata: Metadata = { title: "Change the Past: Knotrail Playground", description: "A hundred days were saved and opened again. Correct one of them, and see which days change. One correction reaches three days, another one every day that follows. Real Knotrail in your browser.", alternates: { canonical: "/change-the-past" } };
const LINE = { borderColor: "var(--color-mist)" };
const FACTS: [string, string][] = [
	["A correction, not a new start.", "The hundred days were saved and opened before you touched them. The correction goes to one day, and Knotrail follows it forward from there."],
	["Some mistakes fade.", "The shelf is filled up every seven days. After that nobody can tell that boxes were missing, so Knotrail stops there and leaves the rest alone."],
	["Some don't.", "Money that was missed on one day is missing from every total after it. All of them have to be worked out again. No engine can spare you that, and Knotrail doesn't pretend to."],
];

export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-10 pb-12 sm:pt-16">
				<div className="col-span-12 lg:col-span-9">
					<p className="voice-evidence text-sm" style={{ color: "var(--color-accent)" }}>PLAYGROUND</p>
					<h1 className="voice-editorial text-5xl sm:text-7xl leading-none mt-5">Change the past.</h1>
					<p className="voice-system text-xl leading-relaxed opacity-85 mt-6 max-w-3xl">A hundred days have passed, and you find a mistake on day 20. What follows from it? Sometimes a few days. Sometimes all of them.</p>
				</div>
			</header>
			<section className="hause-grid pb-20"><div className="col-span-12 lg:col-span-8 min-w-0"><PastPicture /></div></section>
			<section className="hause-grid gap-y-10 py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-4xl sm:text-5xl leading-none">What you are looking at</h2>
				{FACTS.map(([title, text]) => <div key={title} className="col-span-12 md:col-span-4"><h3 className="voice-editorial text-2xl">{title}</h3><p className="voice-system text-base leading-relaxed opacity-85 mt-3">{text}</p></div>)}
			</section>
			<section className="hause-grid py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-3xl sm:text-4xl">What is real here?</h2>
				<div className="col-span-12 md:col-span-9 voice-system text-base leading-relaxed opacity-80 mt-4 space-y-4">
					<p>This is Knotrail {VERSION} running in your browser, and nothing you do is sent anywhere. The counts of steps are the engine&apos;s own. The shop is made up: <a className="border-b" href="https://github.com/chrishayuk/knotrail-site/tree/main/playground/restart">a small Rust program</a> written for this site, and a test compares every day with the same shop on plain numbers.</p>
					<p><strong>The past is not always cheap to change.</strong> It costs what really changes. An early mistake that everything rests on can cost as much as a good part of the whole history. Move the day and compare.</p>
					<p>What the shop was first told is not overwritten. The correction is kept beside it, so it can be taken back, and a file that is saved now holds both.</p>
				</div>
			</section>
			<Connection text="What does it need to do that?" links={[{ href: "/carry-on", label: "SAVE IT AND CARRY ON" }, { href: "/forget", label: "FORGET EVERYTHING YOU CAN" }, { href: "/what-if", label: "KEEP BOTH PASTS" }]} />
		</main>
	);
}
