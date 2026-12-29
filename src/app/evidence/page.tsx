import type { Metadata } from "next";
import Link from "next/link";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { EvidencePicture } from "@/components/EvidencePicture";
import { VERSION } from "@/data/version";

export const metadata: Metadata = { title: "What Knotrail Remembers", description: "A saved calculation has four parts: what it was told, the versions of its graph, checkpoints that were verified, and results. The results can be thrown away and made again. Watch it happen.", alternates: { canonical: "/evidence" } };
const LINE = { borderColor: "var(--color-mist)" };
const ACCENT = { borderColor: "var(--color-accent)" };
const FACTS: [string, string][] = [
	["Evidence comes first.", "A correction never replaces what was first said. Both are there, in the order in which they came. So you can ask what was believed at the time, and what changed it."],
	["Results are only a convenience.", "They are kept so that opening is quick and nothing has to run twice. Take them away and the answers stay the same. They only take longer."],
	["A checkpoint has to earn it.", "Knotrail works it out a second time from the evidence and compares. Until that has happened nobody goes on from it. Correct something before it, and it stops counting for good."],
];

export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-10 pb-12 sm:pt-16">
				<div className="col-span-12 lg:col-span-9">
					<h1 className="voice-editorial text-5xl sm:text-7xl leading-none">What Knotrail remembers.</h1>
					<p className="voice-system text-xl leading-relaxed opacity-85 mt-6 max-w-3xl">Some things can be worked out again, and some can&apos;t. Knotrail keeps them apart. That decides what you can throw away, and what you need a backup of.</p>
				</div>
			</header>
			<section className="hause-grid pb-20"><div className="col-span-12 lg:col-span-9 min-w-0"><EvidencePicture /></div></section>
			<section className="hause-grid gap-y-10 py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-4xl sm:text-5xl leading-none">Why keep them apart?</h2>
				{FACTS.map(([title, text]) => <div key={title} className="col-span-12 md:col-span-4"><h3 className="voice-editorial text-2xl">{title}</h3><p className="voice-system text-base leading-relaxed opacity-85 mt-3">{text}</p></div>)}
			</section>
			<section id="limits" className="hause-grid gap-y-8 py-16 border-t scroll-mt-24" style={LINE}>
				<div className="col-span-12 md:col-span-9">
					<h2 className="voice-editorial text-4xl sm:text-5xl leading-none">Two limits that are easy to mix up</h2>
					<p className="voice-system text-lg leading-relaxed opacity-85 mt-6">A calculation that runs for months makes more results than you want to keep. So you say how many bytes of them the file may hold.</p>
				</div>
				<div className="col-span-12 md:col-span-6"><h3 className="voice-editorial text-2xl">Results in the file</h3><p className="voice-system text-base leading-relaxed opacity-85 mt-3">You set this when you open the saved sessions. It decides how large the results in the file get, how long opening takes and how much memory opening needs. A small limit opens a long history much faster. If a correction then goes far back, what was dropped is worked out again. Below what one step in time needs, that happens every time you open it.</p></div>
				<div className="col-span-12 md:col-span-6"><h3 className="voice-editorial text-2xl">Memory while it runs</h3><p className="voice-system text-base leading-relaxed opacity-85 mt-3">The first limit does not bound this. Unless you say otherwise, a running calculation holds all that it works out, was told and learned. Since v0.10 there are three limits for that. <Link href="/memory" className="border-b" style={ACCENT}>Hold less in memory</Link> explains them, and what they cost.</p></div>
				<p className="col-span-12 md:col-span-9 voice-system text-base leading-relaxed opacity-85">Neither one changes an answer. <Link href="/measurements#kept-results" className="border-b" style={ACCENT}>The measurements</Link> show what a limit costs and saves, and <Link href="/docs/performance#how-large-the-limit-on-saved-results-should-be" className="border-b" style={ACCENT}>the guide</Link> says how to choose one.</p>
			</section>
			<section className="hause-grid py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-3xl sm:text-4xl">What is real here?</h2>
				<p className="col-span-12 md:col-span-9 voice-system text-base leading-relaxed opacity-80 mt-4">The picture is Knotrail {VERSION} running in your browser. Throwing away, building again and correcting are the engine&apos;s own calls, and so are the counts. The shop is made up. In this shop the graph stays the same. <Link href="/learns" className="border-b" style={ACCENT}>A graph that learns</Link> has a new version for every moment.</p>
			</section>
			<Connection text="What if the file itself is damaged?" links={[{ href: "/recovery", label: "WHEN SOMETHING GOES WRONG" }, { href: "/doubt", label: "WHEN A GRAPH LEARNED FROM A MISTAKE" }, { href: "/file-format", label: "WHAT IS IN THE FILE" }, { href: "/forget", label: "FORGET EVERYTHING YOU CAN" }]} />
		</main>
	);
}
