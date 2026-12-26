import type { Metadata } from "next";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { GlimmerMap, GlimmerRun, GlimmerSimpler } from "@/components/Glimmer";
import { Terms } from "@/components/Plain";
import { BLOCKS, GLIMMER, WIRES } from "@/data/glimmer";

export const metadata: Metadata = { title: "Explore Glimmer: a Language Model as a Graph", description: "Look inside a 30-billion-parameter language model. Press any of its 1,334 steps to see what it needs and what depends on it, then see what one change did.", alternates: { canonical: "/glimmer" } };
const LINE = { borderColor: "var(--color-mist)" };
const n = (x: number) => x.toLocaleString("en");

export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-8 sm:pt-14 pb-12">
				<p className="col-span-12 voice-evidence text-sm" style={{ color: "var(--color-accent)" }}>EXPLORE GLIMMER · EXPERIMENT</p>
				<h1 className="col-span-12 voice-editorial text-5xl sm:text-7xl leading-none">Look inside an AI model.</h1>
				<p className="col-span-12 md:col-span-8 voice-system text-lg sm:text-xl leading-relaxed opacity-85">Glimmer is a language model made by Meta. It holds about 30 billion numbers, but it works in just {n(GLIMMER.length)} steps. Here is every one. Press a square.</p>
			</header>
			<GlimmerMap />
			<section className="hause-grid py-16"><p className="col-span-12 md:col-span-8 voice-system text-lg leading-relaxed opacity-85">Each row is a layer. The model reads your words at the top and picks the next word at the bottom. Orange squares depend on the one you pressed. The step names are ours, to give you the idea.</p></section>
			<section id="change" className="py-20 border-t" style={LINE}>
				<div className="hause-grid pb-12"><h2 className="col-span-12 md:col-span-8 voice-editorial text-4xl sm:text-6xl leading-none">Change one step. Change it back.</h2><p className="col-span-12 md:col-span-7 voice-system text-lg leading-relaxed opacity-85">We gave the real model a sentence to finish, rewired one step near the end, then undid it. This is a recording.</p></div>
				<GlimmerRun />
			</section>
			<section id="simpler" className="hause-grid items-center gap-y-10 py-20 border-t" style={LINE}>
				<div className="col-span-12 lg:col-span-5">
					<h2 className="voice-editorial text-4xl sm:text-6xl leading-none">Same wires, simpler steps.</h2>
					<p className="voice-system text-lg leading-relaxed opacity-85 mt-6">{GLIMMER.filter((s) => s.simpler).length} steps each used a list of 128 numbers. In every list, all 128 were the same. So half of those steps now use one number, and the other half need none.</p>
					<p className="voice-system text-lg leading-relaxed opacity-85 mt-4">In our tests every step still gave exactly the same result. It saves only 53 KB. The point is that the graph showed where to look.</p>
				</div>
				<div className="col-span-12 lg:col-start-7 lg:col-span-6 min-w-0"><GlimmerSimpler /></div>
			</section>
			<section className="hause-grid gap-y-8 py-20 border-t" style={LINE}>
				<h2 className="col-span-12 lg:col-span-4 voice-editorial text-4xl sm:text-5xl leading-none">What is real here.</h2>
				<div className="col-span-12 lg:col-span-8"><Terms items={[
					["The map", `All ${n(GLIMMER.length)} steps, the ${n(WIRES)} wires between them and which steps use the model's ${BLOCKS} blocks of numbers. What lights up is worked out in your browser.`],
					["The change", "Recorded with the real 15.67 GB model on a Mac. Knotrail 0.3.0 decided which steps to run. A separate program did the arithmetic."],
					["Not in your browser", "The model itself. This page has only its map, and can't answer your questions."],
					["Not released", "The tool that reads a model into Knotrail is still being built. You can't use it on your own model yet."],
				]} /></div>
			</section>
			<section className="hause-grid py-12 border-t" style={LINE}><p className="col-span-12 md:col-span-8 voice-system text-base leading-relaxed opacity-75">The model is <a className="underline underline-offset-4" href="https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B">Muse Glimmer 1.5 30B</a> by Meta, shared under the Apache 2.0 licence. This page covers its language part, in the INT4 version. Meta has nothing to do with Knotrail.</p></section>
			<Connection text="Knotrail isn't only for AI." links={[{ href: "/demos", label: "POWER GRIDS, SHOPS AND CLINICS" }, { href: "/how-it-works", label: "HOW IT WORKS" }, { href: "/vindex3", label: "HOW A MODEL BECOMES A MAP" }]} />
		</main>
	);
}
