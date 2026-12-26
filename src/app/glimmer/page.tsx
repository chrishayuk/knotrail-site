import type { Metadata } from "next";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { GlimmerMap, GlimmerRun, GlimmerSimpler } from "@/components/Glimmer";
import { Terms } from "@/components/Plain";
import { BLOCKS, GLIMMER, LAYERS, WIRES } from "@/data/glimmer";

export const metadata: Metadata = { title: "Explore Glimmer: Change One Step of an AI Model", description: "An AI model works in steps. Change one and see which others have to be redone, using a recording of a real 30-billion-number model and a map of all its steps.", alternates: { canonical: "/glimmer" } };
const LINE = { borderColor: "var(--color-mist)" };
const n = (x: number) => x.toLocaleString("en");

function Heading({ title, text }: { title: string; text: string }) {
	return <div className="hause-grid pb-12"><h2 className="col-span-12 md:col-span-9 voice-editorial text-4xl sm:text-6xl leading-none">{title}</h2><p className="col-span-12 md:col-span-8 voice-system text-lg sm:text-xl leading-relaxed opacity-85">{text}</p></div>;
}

export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-8 sm:pt-14 pb-14">
				<p className="col-span-12 voice-evidence text-sm" style={{ color: "var(--color-accent)" }}>EXPLORE GLIMMER · EXPERIMENT</p>
				<h1 className="col-span-12 lg:col-span-10 voice-editorial text-5xl sm:text-7xl leading-none">Change one step of an AI. Redo only what it affects.</h1>
				<div className="col-span-12 md:col-span-8 voice-system text-lg sm:text-xl leading-relaxed opacity-85 space-y-4">
					<p>An AI model answers in steps. Each one takes the results of earlier steps and passes on a new one. Glimmer, a model made by Meta, takes {n(GLIMMER.length)} steps to choose its next word.</p>
					<p>So if you change one step, which others have to be done again? Knotrail is a free tool for programmers that keeps track of that. Here it is on the real model, recorded.</p>
				</div>
			</header>
			<GlimmerRun />
			<section id="map" className="py-20 mt-20 border-t" style={LINE}>
				<Heading title="Now try any step." text={`Press a square. It turns white, and every later step that depends on it turns orange. Those are the ones you would redo. Press near the top and it is nearly all of them. Press near the bottom and it is only a few.`} />
				<GlimmerMap />
				<div className="hause-grid pt-12"><p className="col-span-12 md:col-span-8 voice-system text-base leading-relaxed opacity-75">The model repeats much the same routine {LAYERS} times. Each time is called a layer, and each long row is one. The names of the steps are ours, to give you a rough idea of what they do.</p></div>
			</section>
			<section className="hause-grid gap-y-8 py-20 border-t" style={LINE}>
				<h2 className="col-span-12 lg:col-span-4 voice-editorial text-4xl sm:text-5xl leading-none">Why would you want this?</h2>
				<div className="col-span-12 lg:col-span-8"><Terms items={[
					["To ask what if", "Change a part of the model and see what it was doing, without running all of it again each time."],
					["To go back", "The earlier results are kept, so undoing a change costs nothing to run."],
					["To find out why", "Start from an answer and follow it back, step by step, to everything it came from."],
				]} /></div>
			</section>
			<section id="simpler" className="hause-grid items-center gap-y-10 py-20 border-t" style={LINE}>
				<div className="col-span-12 lg:col-span-5">
					<h2 className="voice-editorial text-4xl sm:text-6xl leading-none">You can spot waste too.</h2>
					<p className="voice-system text-lg leading-relaxed opacity-85 mt-6">{GLIMMER.filter((s) => s.simpler).length} of the steps each carried a list of 128 numbers. In every list it was the same number, 128 times over. One number does the job, and in half of them you need none at all.</p>
					<p className="voice-system text-lg leading-relaxed opacity-85 mt-4">With the lists gone, every step gave exactly the same result in our tests. It is a small tidy-up: 53 KB from a 15.67 GB model.</p>
				</div>
				<div className="col-span-12 lg:col-start-7 lg:col-span-6 min-w-0"><GlimmerSimpler /></div>
			</section>
			<section className="hause-grid gap-y-8 py-20 border-t" style={LINE}>
				<h2 className="col-span-12 lg:col-span-4 voice-editorial text-4xl sm:text-5xl leading-none">What is real here?</h2>
				<div className="col-span-12 lg:col-span-8"><Terms items={[
					["The recording", "Made with the real model on a Mac. Knotrail 0.3.0 decided which steps to run, and a separate program did the sums."],
					["The map", `All ${n(GLIMMER.length)} steps, the ${n(WIRES)} connections between them, and which steps use the model's ${BLOCKS} blocks of numbers. Your browser works out what turns orange.`],
					["Not on this page", "The model itself, so you can't type your own sentence. It is about 30 billion numbers."],
					["Not ready yet", "The tool that reads a model into Knotrail is still being built, so you can't do this with your own model today."],
				]} /></div>
			</section>
			<section className="hause-grid py-12 border-t" style={LINE}><p className="col-span-12 md:col-span-8 voice-system text-base leading-relaxed opacity-75">The model is <a className="underline underline-offset-4" href="https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B">Muse Glimmer 1.5 30B</a> by Meta, shared under the Apache 2.0 licence. This page covers its language part, in the INT4 version. Meta has nothing to do with Knotrail.</p></section>
			<Connection text="It isn't only for AI. The same idea works for anything done in steps." links={[{ href: "/demos", label: "TRY SMALLER EXAMPLES" }, { href: "/how-it-works", label: "HOW KNOTRAIL WORKS" }, { href: "/get-started", label: "GET STARTED" }]} />
		</main>
	);
}
