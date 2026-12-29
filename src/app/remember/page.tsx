import type { Metadata } from "next";
import Link from "next/link";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { RememberPicture } from "@/components/RememberPicture";
import { VERSION } from "@/data/version";

export const metadata: Metadata = { title: "How Much Should I Remember? Knotrail Playground", description: "Choose how many results stay in memory and how far back a mistake was. See what the correction costs. The answer is the same each time. Real Knotrail in your browser.", alternates: { canonical: "/remember" } };
const LINE = { borderColor: "var(--color-mist)" };
const FACTS: [string, string][] = [
	["Less memory, or less work.", "The fewer results you hold, the less memory a run takes. But a correction further back than that has to work them out again."],
	["Why all the way back?", "This total goes on from its own value one reading before. That one is gone too, and so is the one before it. A calculation that doesn't build on its own past would have far less to bring back."],
	["What helps.", "Hold more readings than you ever go back. A little further back than that costs nearly as much as the very first one."],
];

export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-10 pb-12 sm:pt-16">
				<div className="col-span-12 lg:col-span-9">
					<p className="voice-evidence text-sm" style={{ color: "var(--color-accent)" }}>PLAYGROUND</p>
					<h1 className="voice-editorial text-5xl sm:text-7xl leading-none mt-5">How much should I remember?</h1>
					<p className="voice-system text-xl leading-relaxed opacity-85 mt-6 max-w-3xl">Eight water meters were read 10,000 times, and one of the readings was wrong. Choose how many results stay in memory. Then correct the mistake and see what it costs.</p>
				</div>
			</header>
			<section className="hause-grid pb-20"><div className="col-span-12 lg:col-span-9 min-w-0"><RememberPicture /></div></section>
			<section className="hause-grid gap-y-10 py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-4xl sm:text-5xl leading-none">What you are looking at</h2>
				{FACTS.map(([title, text]) => <div key={title} className="col-span-12 md:col-span-4"><h3 className="voice-editorial text-2xl">{title}</h3><p className="voice-system text-base leading-relaxed opacity-85 mt-3">{text}</p></div>)}
			</section>
			<section className="hause-grid py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-3xl sm:text-4xl">What is real here?</h2>
				<div className="col-span-12 md:col-span-9 voice-system text-base leading-relaxed opacity-80 mt-4 space-y-4">
					<p>This is Knotrail {VERSION} running in your browser, and nothing you do is sent anywhere. The operations are the engine&apos;s own count, and the times are your computer&apos;s. The meters are made up: <a className="border-b" href="https://github.com/chrishayuk/knotrail-site/tree/main/playground/held">a small Rust program</a> written for this site. After each try the correction is taken back, so that every try begins at the same place. That work is not counted.</p>
					<p>The limit is <code>held_ticks</code>. If you set it in a program of your own, use v0.10.1 or later. <Link href="/memory#repair" className="border-b">Why</Link>. What the meters said stays in memory here, so memory doesn&apos;t go to nothing. This run has no file. With one, Knotrail first looks there for a saved result.</p>
				</div>
			</section>
			<Connection text="And in a long run?" links={[{ href: "/long-run", label: "A HUNDRED THOUSAND STEPS" }, { href: "/memory#choose", label: "HOW TO CHOOSE" }, { href: "/change-the-past", label: "CHANGE THE PAST" }]} />
		</main>
	);
}
