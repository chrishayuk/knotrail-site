import type { Metadata } from "next";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { ModelMap } from "@/components/ModelMap";
import { Step, Terms } from "@/components/Plain";
import data from "@/data/vindex3.json";

export const metadata: Metadata = { title: "From VINDEX3 to Knotrail", description: "Make a small Knotrail map of an AI model stored as a VINDEX3 container. What goes into the map, what stays behind and what it can't do yet.", alternates: { canonical: "/vindex3" } };
const LINE = { borderColor: "var(--color-mist)" };

export default function Page() {
	return (
		<main>
			<section className="hause-grid items-center gap-y-10 pt-8 sm:pt-14 pb-20">
				<div className="col-span-12 lg:col-span-5">
					<p className="voice-evidence text-sm" style={{ color: "var(--color-accent)" }}>EXPERIMENT · ONLY IN THE SOURCE</p>
					<h1 className="voice-editorial text-5xl sm:text-7xl leading-none mt-4">Map an AI model.</h1>
					<p className="voice-system text-lg sm:text-xl leading-relaxed opacity-85 mt-6"><a className="underline underline-offset-4" href="https://vindex3.org">VINDEX3</a> stores an AI model as a folder of files, called a container. Knotrail can make a small map of it.</p>
				</div>
				<div className="col-span-12 lg:col-start-7 lg:col-span-6 min-w-0"><ModelMap models={data.models} /></div>
			</section>
			<section className="hause-grid gap-y-8 py-20 border-t" style={LINE}>
				<h2 className="col-span-12 lg:col-span-4 voice-editorial text-4xl sm:text-5xl leading-none">It is a map, not a copy.</h2>
				<div className="col-span-12 lg:col-span-8"><Terms items={[
					["In the map", "Every file, every block of numbers and which file it is in. If the container lists its steps, those too, and which step needs which."],
					["Left behind", "The numbers themselves. Keep the container, because the map is no use without it."],
					["Fingerprints", "The map holds one for every file. If a file changes, the map no longer matches it."],
				]} /></div>
			</section>
			<Step n={1} title="Get the source" why="The tool is an example in the Knotrail source. You need Rust to run it." code={"git clone https://github.com/chrishayuk/knotrail.git\ncd knotrail"} />
			<Step n={2} title="Make a map" why="This reads the container's lists, not all its numbers, so it is quick. It makes the map, tells you what is in it and does not keep it. The container is not changed." code={"cargo run --release -p knotrail-vindex3 \\\n  --example inspect -- gpt2.vindex3"} result={`For GPT-2 it counts ${data.models[0].parts} tensors, which are the blocks of numbers.`} />
			<Step n={3} title="Check the numbers" why="This reads every byte of the container and makes sure it matches its fingerprints." code={"cargo run --release -p knotrail-vindex3 \\\n  --example inspect -- gpt2.vindex3 --verify"} result="It ends with: all weights match their digests." />
			<section className="hause-grid gap-y-8 py-20 border-t" style={LINE}>
				<h2 className="col-span-12 lg:col-span-4 voice-editorial text-4xl sm:text-5xl leading-none">What it can&apos;t do.</h2>
				<div className="col-span-12 lg:col-span-8"><Terms items={[
					["Not a download", "It is only in the source, not on crates.io. The knotrail command and the Mac app can't make a map yet. Your own Rust program can, and can keep it."],
					["Doesn't run it", "An ordinary container lists its numbers, not its steps, so its map can't be run. Knotrail says so instead of guessing. No real model has run this way yet."],
					["No way back", "It can't turn a map into a container. Keep the original."],
					["Can say no", "It understands some containers and not others. If it isn't sure, it refuses instead of guessing."],
				]} /></div>
			</section>
			<Connection text="New to either one?" links={[{ href: "/glimmer", label: "SEE A WHOLE MODEL AS A GRAPH" }, { href: "https://vindex3.org/container", label: "WHAT IS IN A VINDEX3 CONTAINER" }, { href: "/file-format", label: "WHAT IS IN A KNOTRAIL FILE" }]} />
		</main>
	);
}
