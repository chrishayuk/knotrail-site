import type { Metadata } from "next";
import { CodeBlock } from "@chrishayuk/hause/components/CodeBlock";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { InsidePicture } from "@/components/InsidePicture";
import { VERSION } from "@/data/version";

export const metadata: Metadata = { title: "Inside a Language Model: Knotrail Playground", description: "A small language model as a graph of its own operations, 68 for each token. Type a start, see it run, put zeros in place of any result, and take it back to the bit. It runs in your browser.", alternates: { canonical: "/inside" } };
const LINE = { borderColor: "var(--color-mist)" };
const FACTS: [string, string][] = [
	["Every step is an operation.", "The text is cut into tokens, each roughly a word. A token goes in as 64 numbers. Each layer scales them, looks back at earlier tokens, adds what it found, and feeds the sum through a small network. That is 8 operations a layer and 68 a token, and each one is a node that Knotrail runs."],
	["A change runs what reads it.", "Put zeros where a result was, and only the operations after it run again: the rest of that column, and the later tokens that looked back at it. Give the result back, and the scores return to the last bit."],
	["An addition can be turned round.", "Exchange the two inputs of a sum. The result is the same, so Knotrail runs that one operation, sees that nothing changed, and stops. There are 17 such sums at each token."],
];

export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-10 pb-12 sm:pt-16">
				<div className="col-span-12 lg:col-span-9">
					<p className="voice-evidence text-sm" style={{ color: "var(--color-accent)" }}>PLAYGROUND · EXPERIMENT</p>
					<h1 className="voice-editorial text-5xl sm:text-7xl leading-none mt-5">See the computation inside a language model.</h1>
					<p className="voice-system text-xl leading-relaxed opacity-85 mt-6 max-w-3xl">This model writes stories for small children. Here it is a graph: one square for each thing it works out, for each token of the text. A token is roughly a word. Change any of them and see what it says instead.</p>
				</div>
			</header>
			<section className="hause-grid pb-20"><div className="col-span-12 lg:col-span-10 min-w-0"><InsidePicture /></div></section>
			<section className="hause-grid gap-y-10 py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-4xl sm:text-5xl leading-none">What you are looking at</h2>
				{FACTS.map(([title, text]) => <div key={title} className="col-span-12 md:col-span-4"><h3 className="voice-editorial text-2xl">{title}</h3><p className="voice-system text-base leading-relaxed opacity-85 mt-3">{text}</p></div>)}
			</section>
			<section className="hause-grid py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-3xl sm:text-4xl">What is real here?</h2>
				<div className="col-span-12 md:col-span-9 voice-system text-base leading-relaxed opacity-80 mt-4 space-y-4">
					<p>The model is <a className="border-b" href="https://huggingface.co/roneneldan/TinyStories-1M">TinyStories 1M</a> by Ronen Eldan and Yuanzhi Li, under the <a className="border-b" href="/tinystories-licence.txt">MIT licence</a>, with the numbers it was trained to. The graph is run by Knotrail {VERSION} in your browser. A test compares its scores with the same model as a plain loop, bit for bit, exchanges all 272 sums of a 16-token text, and checks that zeros taken back leave no bit changed.</p>
					<p><strong>The arithmetic is not LARQL here.</strong> Knotrail&apos;s own qualification runs this graph with <a className="border-b" href="https://github.com/chrishayuk/larql">LARQL</a>&apos;s operations. LARQL does not build for a browser yet, so this page uses a copy of its plain reference arithmetic, written out by hand. When the page was built that copy gave the same bits as LARQL&apos;s reference on a computer, for one text. The site&apos;s tests do not repeat that check.</p>
					<p>A browser rounds a few functions differently from a computer&apos;s own code. So the last digits of the scores here can differ from a run on your computer, and the best guess was the same where we compared. Within this page, the same text always gives the same bits.</p>
					<p>The graph with LARQL itself, on your computer:</p>
				</div>
				<div className="col-span-12 md:col-span-9 mt-4"><CodeBlock kind="shell" code="cargo run --release --locked --manifest-path qualify/larql/Cargo.toml -- CHECKPOINT" name="the same graph with LARQL" /></div>
			</section>
			<Connection text="Where next?" links={[{ href: "/reads", label: "THE SAME MODEL, LEARNING AS IT READS" }, { href: "/stories", label: "THE SAME MODEL IN 16 PARTS" }, { href: "/docs/compute", label: "THE GUIDE TO COMPUTE" }, { href: "/playground", label: "MORE TO PRESS" }]} />
		</main>
	);
}
