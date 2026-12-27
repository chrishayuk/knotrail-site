import type { Metadata } from "next";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { ReplacePicture } from "@/components/ReplacePicture";
import { VERSION } from "@/data/version";

export const metadata: Metadata = { title: "Replace a Computation: Knotrail Playground", description: "Swap four steps of a running graph for one. Knotrail tries the replacement on inputs you choose, keeps the trial, and takes the replacement back if it turns out wrong. It runs in your browser.", alternates: { canonical: "/replace" } };
const LINE = { borderColor: "var(--color-mist)" };
const FACTS: [string, string][] = [
	["Try this first.", "Try 6x with only the input 2. Knotrail can't tell, because one input is not enough. Add 3 and try again. It says no."],
	["Then fool it.", "Start again. Add 2 two more times, try 6x, and use it. That is three inputs and one different one. Three agreements are enough for this check, so it is accepted. Now change x, and the result is wrong."],
	["Then find out.", "Add 3 and run the trial again. The trial that was kept with the replacement now fails. Take it back, and the four steps return."],
];

export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-10 pb-12 sm:pt-16">
				<div className="col-span-12 lg:col-span-9">
					<p className="voice-evidence text-sm" style={{ color: "var(--color-accent)" }}>PLAYGROUND · EXPERIMENT</p>
					<h1 className="voice-editorial text-5xl sm:text-7xl leading-none mt-5">Replace part of a running computation. Test it. Roll it back.</h1>
					<p className="voice-system text-xl leading-relaxed opacity-85 mt-6 max-w-3xl">This graph works out (x + 2)² − x² in four steps. One step could do it: 4x + 4. Another one looks just as good when x is 2: 6x. Which one would you let in?</p>
				</div>
			</header>
			<section className="hause-grid pb-20"><div className="col-span-12 lg:col-span-8 min-w-0"><ReplacePicture /></div></section>
			<section className="hause-grid gap-y-10 py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-4xl sm:text-5xl leading-none">Three things to try</h2>
				{FACTS.map(([title, text]) => <div key={title} className="col-span-12 md:col-span-4"><h3 className="voice-editorial text-2xl">{title}</h3><p className="voice-system text-base leading-relaxed opacity-85 mt-3">{text}</p></div>)}
			</section>
			<section className="hause-grid py-16 border-t" style={LINE}>
				<h2 className="col-span-12 voice-editorial text-3xl sm:text-4xl">What is real here?</h2>
				<div className="col-span-12 md:col-span-9 voice-system text-base leading-relaxed opacity-80 mt-4 space-y-4">
					<p>This is Knotrail {VERSION} running in your browser, and nothing you do is sent anywhere. Knotrail finds the part between the result and x, checks that the replacement touches nothing else, runs both versions on your inputs and compares what the reader of the result sees. A test checks every number on this page against plain arithmetic.</p>
					<p><strong>Being accepted means that it agreed on the inputs that were tried, and nothing more.</strong> Asking the same thing three times is repeated evidence. Asking three different things is diverse evidence. Knotrail counts both the same way, because it does not know algebra and cannot tell which inputs would differ. The page counts them apart for you, next to the inputs. That is also why Knotrail keeps the trial, so that you can ask again when you know more.</p>
					<p>A browser has no disk, so nothing is published to a repository here, and no receipt is stored. On your computer both happen in one step. The part of Knotrail used here is still an experiment.</p>
				</div>
			</section>
			<Connection text="How does it decide what fits?" links={[{ href: "/docs/substitution", label: "REPLACING PART OF A GRAPH" }, { href: "/demos#swap", label: "THE SAME IDEA, DRAWN" }, { href: "/playground", label: "MORE TO PRESS" }]} />
		</main>
	);
}
