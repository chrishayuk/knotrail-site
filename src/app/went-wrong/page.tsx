import type { Metadata } from "next";
import Link from "next/link";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { WentWrongPicture } from "@/components/WentWrongPicture";
import { VERSION } from "@/data/version";

export const metadata: Metadata = { title: "When Learning Goes Wrong: Knotrail Playground", description: "A program with a mistake teaches a graph something wrong. See how it is found, why a restart doesn't cure it, and how the graph learns again. Real Knotrail in your browser.", alternates: { canonical: "/went-wrong" } };
const LINE = { borderColor: "var(--color-mist)" };
const FACTS: [string, string][] = [
	["Knotrail can't see the mistake.", "Both programs say that they are the same version. The wrong one is found only because somebody has everything learned a second time and compared."],
	["The graph itself is wrong.", "Working the steps out again would not help. They run on connections that were learned from wrong numbers. So the graphs have to be learned again too, from the first basket."],
	["Nothing is hidden.", "The baskets are as they were told. The wrong graphs stay beside the right ones, and so does the note that they were found wrong."],
];

export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-10 pb-12 sm:pt-16">
				<div className="col-span-12 lg:col-span-9">
					<p className="voice-evidence text-sm" style={{ color: "var(--color-accent)" }}>PLAYGROUND</p>
					<h1 className="voice-editorial text-5xl sm:text-7xl leading-none mt-5">When learning goes wrong.</h1>
					<p className="voice-system text-xl leading-relaxed opacity-85 mt-6 max-w-3xl">Some scales learn what a pound coin weighs. Their program has a mistake in it, so they learn something wrong. Find it, close everything, open it again, and put it right.</p>
				</div>
			</header>
			<section className="hause-grid pb-20"><div className="col-span-12 lg:col-span-8 min-w-0"><WentWrongPicture /></div></section>
			<section className="hause-grid gap-y-10 py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-4xl sm:text-5xl leading-none">What you are looking at</h2>
				{FACTS.map(([title, text]) => <div key={title} className="col-span-12 md:col-span-4"><h3 className="voice-editorial text-2xl">{title}</h3><p className="voice-system text-base leading-relaxed opacity-85 mt-3">{text}</p></div>)}
			</section>
			<section className="hause-grid py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-3xl sm:text-4xl">What is real here?</h2>
				<div className="col-span-12 md:col-span-9 voice-system text-base leading-relaxed opacity-80 mt-4 space-y-4">
					<p>This is Knotrail {VERSION} running in your browser, and nothing you do is sent anywhere. The graphs, the doubt, the refusal and both histories come from the engine. The baskets are made up: <a className="border-b" href="https://github.com/chrishayuk/knotrail-site/tree/main/playground/doubt">a small Rust program</a> written for this site.</p>
					<p>Opening it again starts a new engine that knows only the saved files. They are in your browser&apos;s memory and are gone when you leave the page. In real use, do the check in another process, or on another machine. Here one engine does both.</p>
					<p>Learned again doesn&apos;t mean right. If the program were still wrong, the scales would learn the same wrong thing again.</p>
					<p>There is only one learner in this file, and the check covers all that it learned. A real file can have several that share results. Then one check is not enough. <Link href="/memory#recover" className="border-b">What it takes</Link>.</p>
				</div>
			</section>
			<Connection text="What should you do when it happens?" links={[{ href: "/doubt", label: "LEARNED FROM A MISTAKE" }, { href: "/what-remains", label: "WHAT HAPPENS WHEN YOU FORGET?" }, { href: "/learns", label: "A GRAPH THAT LEARNS" }, { href: "/recovery", label: "WHEN SOMETHING GOES WRONG" }]} />
		</main>
	);
}
