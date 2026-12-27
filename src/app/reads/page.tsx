import type { Metadata } from "next";
import { CodeBlock } from "@chrishayuk/hause/components/CodeBlock";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { ReadsPicture } from "@/components/ReadsPicture";
import { VERSION } from "@/data/version";

export const metadata: Metadata = { title: "A Language Model That Learns While It Reads: Knotrail Playground", description: "A small trained language model reads a text one token at a time. A learner inside the graph changes weights after every token, and adds a connection by itself. Try another past. It runs in your browser.", alternates: { canonical: "/reads" } };
const LINE = { borderColor: "var(--color-mist)" };
const FACTS: [string, string][] = [
	["One more token, one more tick.", "The model is a graph of 75 operations. At each tick it reads one token and says what it expects next. Attention reads what earlier ticks worked out, so nothing of an earlier token runs again."],
	["The learner is one of the operations.", "It compares the last guess with the token that came, works out which way to move, and gives back a list of edits: new weights on what the layers add. Knotrail applies them, and the next tick runs on the new graph."],
	["It can add a connection.", "After three large misses in a row the learner adds something the model never had: a use of the token that followed this one the last time it came. From then on it learns how much to trust that."],
];

export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-10 pb-12 sm:pt-16">
				<div className="col-span-12 lg:col-span-9">
					<p className="voice-evidence text-sm" style={{ color: "var(--color-accent)" }}>PLAYGROUND · EXPERIMENT</p>
					<h1 className="voice-editorial text-5xl sm:text-7xl leading-none mt-5">A language model that learns while it reads.</h1>
					<p className="voice-system text-xl leading-relaxed opacity-85 mt-6 max-w-3xl">This model was trained on stories for small children, and its trained numbers stay as they are. Here it reads instructions for a pump, which it has never seen the like of. A learner inside its graph adjusts it after every word, and Knotrail keeps every graph it had on the way.</p>
				</div>
			</header>
			<section className="hause-grid pb-20"><div className="col-span-12 lg:col-span-10 min-w-0"><ReadsPicture /></div></section>
			<section className="hause-grid gap-y-10 py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-4xl sm:text-5xl leading-none">What you are looking at</h2>
				{FACTS.map(([title, text]) => <div key={title} className="col-span-12 md:col-span-4"><h3 className="voice-editorial text-2xl">{title}</h3><p className="voice-system text-base leading-relaxed opacity-85 mt-3">{text}</p></div>)}
			</section>
			<section className="hause-grid py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-3xl sm:text-4xl">What is real here?</h2>
				<div className="col-span-12 md:col-span-9 voice-system text-base leading-relaxed opacity-80 mt-4 space-y-4">
					<p>The model is <a className="border-b" href="https://huggingface.co/roneneldan/TinyStories-1M">TinyStories 1M</a> by Ronen Eldan and Yuanzhi Li, under the <a className="border-b" href="/tinystories-licence.txt">MIT licence</a>. The graph and the learner are those of Knotrail&apos;s own example <code>trained_learner</code>, run by Knotrail {VERSION} in your browser. A test compares every result of every tick, on both texts, with the same learner written as plain loops, bit for bit.</p>
					<p><strong>It learns very little, and not always for the better.</strong> The trained numbers do not change. What is learned are 17 weights on what the layers add, and one weight on what is recalled. On the instructions the average miss went from 6.223 to 5.939. On the story, which is like what the model was trained on, it went from 3.353 to 3.419: slightly worse. These are two texts, and nobody has tested whether the difference would hold on others. The size of each step was set before either text was run, and not changed since.</p>
					<p><strong>The arithmetic is not LARQL here.</strong> Knotrail&apos;s example runs the model&apos;s operations with <a className="border-b" href="https://github.com/chrishayuk/larql">LARQL</a>. LARQL does not build for a browser yet, so this page uses a copy of its plain reference arithmetic, written out by hand. The four averages above came out the same as Knotrail&apos;s own published ones with LARQL, to three decimals. In a browser the last digits can differ from a computer&apos;s.</p>
					<p>The grey line is worked out beside the graph, from the row that the graph&apos;s last layer gave. Nothing is kept when you leave the page, and a text has 200 tokens at most. Trying another past learns every later graph again, which takes a few seconds here. On your computer, with LARQL and with saving, stopping and going on:</p>
				</div>
				<div className="col-span-12 md:col-span-9 mt-4"><CodeBlock kind="shell" code="cargo run --release --locked --manifest-path qualify/larql/Cargo.toml --example trained_learner -- CHECKPOINT NEW_DIRECTORY" name="the same learner with LARQL" /></div>
			</section>
			<Connection text="Where next?" links={[{ href: "/inside", label: "INSIDE THE SAME MODEL" }, { href: "/learns", label: "A SMALLER GRAPH THAT LEARNS" }, { href: "/playground", label: "MORE TO PRESS" }]} />
		</main>
	);
}
