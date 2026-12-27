import type { Metadata } from "next";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { TimelinesPicture } from "@/components/TimelinesPicture";
import { VERSION } from "@/data/version";

export const metadata: Metadata = { title: "What If? Two Timelines: Knotrail Playground", description: "Change a day that has passed, and a second timeline appears beside the first. Both go on, each with its own decisions. Knotrail works out both in your browser.", alternates: { canonical: "/what-if" } };
const LINE = { borderColor: "var(--color-mist)" };
const FACTS: [string, string][] = [
	["Days are ticks.", "Each day the café counts who wanted coffee, serves what the shelf allows and orders more. Ten steps a day, and some read yesterday or the day before: what was left, what was ordered, where."],
	["One change, at one moment.", "The supplier stays as it was the day before, until somebody moves it. So saying something else about Tuesday is one change. Knotrail follows it through the days after, and stops where the numbers come out the same."],
	["Both are kept.", "The first timeline is never touched. The second has its own record of what was said, and each goes on with its own decisions. The same people come to both."],
];

export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-10 pb-12 sm:pt-16">
				<div className="col-span-12 lg:col-span-9">
					<p className="voice-evidence text-sm" style={{ color: "var(--color-accent)" }}>PLAYGROUND · EXPERIMENT</p>
					<h1 className="voice-editorial text-5xl sm:text-7xl leading-none mt-5">Change the past. Explore another future. Keep both.</h1>
					<p className="voice-system text-xl leading-relaxed opacity-85 mt-6 max-w-3xl">A café buys its beans nearby. A supplier far away is cheaper, and a day slower. What if the café had moved to it on Tuesday?</p>
				</div>
			</header>
			<section className="hause-grid pb-20"><div className="col-span-12 min-w-0"><TimelinesPicture /></div></section>
			<section className="hause-grid gap-y-10 py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-4xl sm:text-5xl leading-none">How it works</h2>
				{FACTS.map(([title, text]) => <div key={title} className="col-span-12 md:col-span-4"><h3 className="voice-editorial text-2xl">{title}</h3><p className="voice-system text-base leading-relaxed opacity-85 mt-3">{text}</p></div>)}
			</section>
			<section className="hause-grid py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-3xl sm:text-4xl">What is real here?</h2>
				<div className="col-span-12 md:col-span-9 voice-system text-base leading-relaxed opacity-80 mt-4 space-y-4">
					<p>Every number in both rows is worked out by Knotrail {VERSION} in your browser, and a test checks each day against the same café on plain numbers. The counts of steps are the engine&apos;s own.</p>
					<p><strong>A second timeline is a second session.</strong> Knotrail has no call yet that splits one session in two. So the first change tells a new session everything the first was told, and the page says how many steps that took. After that a change to the past costs only what it reaches.</p>
					<p>The café is made up, and small on purpose: ten steps a day for two weeks. Building this page found that one change to an early day got slow faster than the history grew. Knotrail {VERSION} fixed that: it now costs the days that follow. <a href="/learns" className="border-b" style={{ borderColor: "var(--color-accent)" }}>The graph that learns</a> shows the times as they are.</p>
				</div>
			</section>
			<Connection text="Where next?" links={[{ href: "/learns", label: "REWIND A GRAPH THAT LEARNS" }, { href: "/docs/compute", label: "THE GUIDE TO COMPUTE" }, { href: "/playground", label: "MORE TO PRESS" }]} />
		</main>
	);
}
