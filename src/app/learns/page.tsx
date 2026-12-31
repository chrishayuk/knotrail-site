import type { Metadata } from "next";
import { CodeBlock } from "@chrishayuk/hause/components/CodeBlock";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { LearnPicture } from "@/components/LearnPicture";
import { VERSION } from "@/data/version";

export const metadata: Metadata = { title: "A Graph That Learns: Knotrail Playground", description: "A small graph that learns to predict a machine from three sensors. It changes its own weights, adds its own inputs, keeps every version, and can try another past. It runs Knotrail in your browser.", alternates: { canonical: "/learns" } };
const LINE = { borderColor: "var(--color-mist)" };
const FACTS: [string, string][] = [
	["The learner is part of the graph.", "It reads the guess and what the machine really made. Its result is a list of edits: a new weight for each input, and sometimes a new input. Knotrail applies them, and the next tick runs on the new graph."],
	["Every tick leaves a graph.", "None of them is overwritten. The eight letters under the picture are the start of that graph's fingerprint. The same evidence always gives the same graphs."],
	["Another past is one changed moment.", "The switches are in the graph too, and each one stays as it was a tick ago. So Knotrail changes one result at one tick, follows it forward, and learns the later graphs again. Then it takes all of it back."],
];

export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-10 pb-12 sm:pt-16">
				<div className="col-span-12 lg:col-span-9">
					<p className="voice-evidence text-sm" style={{ color: "var(--color-accent)" }}>PLAYGROUND</p>
					<h1 className="voice-editorial text-5xl sm:text-7xl leading-none mt-5">A graph that learns. And remembers how.</h1>
					<p className="voice-system text-xl leading-relaxed opacity-85 mt-6 max-w-3xl">A machine makes something. Three sensors watch it. The graph below guesses what the machine will make, sees how far off it was, and changes itself. Press start.</p>
				</div>
			</header>
			<section className="hause-grid pb-20"><div className="col-span-12 lg:col-span-8 min-w-0"><LearnPicture /></div></section>
			<section className="hause-grid gap-y-10 py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-4xl sm:text-5xl leading-none">What you are looking at</h2>
				{FACTS.map(([title, text]) => <div key={title} className="col-span-12 md:col-span-4"><h3 className="voice-editorial text-2xl">{title}</h3><p className="voice-system text-base leading-relaxed opacity-85 mt-3">{text}</p></div>)}
			</section>
			<section className="hause-grid py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-3xl sm:text-4xl">What is real here?</h2>
				<div className="col-span-12 md:col-span-9 voice-system text-base leading-relaxed opacity-80 mt-4 space-y-4">
					<p>This is Knotrail {VERSION} running in your browser, and nothing you do is sent anywhere. The rules are a small Rust program written for this site. A test compares every tick with the same learner on plain numbers, down to the last bit, and every other past with a learner that lived in it from the start.</p>
					<p>The learner is simple on purpose: three sensors and one rule. The machine and its readings are made up. For a graph this small, learning everything again from nothing would be just as quick. Its calls may still change before version 1.0.</p>
					<p><strong>Close the page and come back, and it goes on.</strong> Knotrail saves what was learned in one repository, with the graphs, by the same code that saves to a disk. Here that file is in the page&apos;s memory, and after each save the page puts it into this browser&apos;s storage. When you come back, a new engine reads it. Results that are in the file don&apos;t run again. This page keeps all of them, so nothing has to. A test checks that, and that the ticks after it are the same to the last bit.</p>
					<p><strong>A checkpoint has to be earned.</strong> When you write one, Knotrail learns everything a second time from what it was told, and compares. Only if both are the same does it write a receipt, and only with a receipt may anybody go on from there. A learner that an older version of this page saved can&apos;t be read any more.</p>
					<p>What none of this promises: ticks since the last save are lost with the page. The browser may clear its storage, so download what matters. And a browser gives no way to make sure that bytes are on the device, which Knotrail does on a disk. There Knotrail&apos;s own learner, with eight sensors, is killed in the middle of saving and goes on. Run it on your computer:</p>
				</div>
				<div className="col-span-12 md:col-span-9 mt-4"><CodeBlock kind="shell" code="cargo run --release --locked -p knotrail-qualify --bin learner -- demonstrate NEW_DIRECTORY 500" name="the learner that is stopped and goes on" /></div>
			</section>
			<Connection text="How does it keep every version?" links={[{ href: "/learn", label: "WHY ONE LEARNS FASTER" }, { href: "/docs/compute#operations-that-edit-the-graph", label: "OPERATIONS THAT EDIT THE GRAPH" }, { href: "/evidence", label: "WHAT KNOTRAIL REMEMBERS" }, { href: "/revisions", label: "HOW VERSIONS ARE KEPT" }, { href: "/playground", label: "MORE TO PRESS" }]} />
		</main>
	);
}
