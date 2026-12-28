import type { Metadata } from "next";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { CarryOnPicture } from "@/components/CarryOnPicture";
import { VERSION } from "@/data/version";

export const metadata: Metadata = { title: "Pick Up Where You Left Off: Knotrail Playground", description: "Run a small shop for some days, save it, close the engine and open it again. It goes on where it was, and opening runs nothing. Real Knotrail in your browser.", alternates: { canonical: "/carry-on" } };
const LINE = { borderColor: "var(--color-mist)" };
const FACTS: [string, string][] = [
	["Closing is real.", "The button throws the whole engine away, with everything it had in memory. A new one starts and gets the file, and nothing else. The same happens when a program on your computer ends and starts again."],
	["One file has everything.", "The graph, what the shop was told on each day, and the results. A save writes all of it or none of it, so a stop in the middle leaves the state before."],
	["What was not saved is gone.", "Knotrail doesn't save by itself. Your program decides when. Try closing without saving, and see which days are missing."],
];

export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-10 pb-12 sm:pt-16">
				<div className="col-span-12 lg:col-span-9">
					<p className="voice-evidence text-sm" style={{ color: "var(--color-accent)" }}>PLAYGROUND</p>
					<h1 className="voice-editorial text-5xl sm:text-7xl leading-none mt-5">Pick up where you left off.</h1>
					<p className="voice-system text-xl leading-relaxed opacity-85 mt-6 max-w-3xl">A calculation that runs for days has to survive being stopped. Run this one for a while. Save it, close it, and open it again.</p>
				</div>
			</header>
			<section className="hause-grid pb-20"><div className="col-span-12 lg:col-span-8 min-w-0"><CarryOnPicture /></div></section>
			<section className="hause-grid gap-y-10 py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-4xl sm:text-5xl leading-none">What you are looking at</h2>
				{FACTS.map(([title, text]) => <div key={title} className="col-span-12 md:col-span-4"><h3 className="voice-editorial text-2xl">{title}</h3><p className="voice-system text-base leading-relaxed opacity-85 mt-3">{text}</p></div>)}
			</section>
			<section className="hause-grid py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-3xl sm:text-4xl">What is real here?</h2>
				<div className="col-span-12 md:col-span-9 voice-system text-base leading-relaxed opacity-80 mt-4 space-y-4">
					<p>This is Knotrail {VERSION} running in your browser, and nothing you do is sent anywhere. The counts of steps are the engine&apos;s own. The shop is made up: <a className="border-b" href="https://github.com/chrishayuk/knotrail-site/tree/main/playground/restart">a small Rust program</a> written for this site, and a test compares every day with the same shop on plain numbers.</p>
					<p>When you open a saved calculation, every result that was kept is there and nothing runs. This shop keeps all of them, because they are small. A long calculation can keep fewer: then the missing ones are absent until somebody asks. <a className="border-b" href="/forget">See what that costs</a>.</p>
					<p>Here the file is in the page&apos;s memory and goes with the page. On a disk, Knotrail can also make sure that the bytes have reached the device before it says that something is saved.</p>
				</div>
			</section>
			<Connection text="It can carry on. Can it also change its mind?" links={[{ href: "/change-the-past", label: "CHANGE THE PAST" }, { href: "/forget", label: "FORGET EVERYTHING YOU CAN" }, { href: "/evidence", label: "WHAT KNOTRAIL REMEMBERS" }]} />
		</main>
	);
}
