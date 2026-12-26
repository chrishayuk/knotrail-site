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
					<p className="voice-evidence text-sm" style={{ color: "var(--color-accent)" }}>EXPERIMENT · NOT RELEASED YET</p>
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
					["Beside the map", "A receipt, which records the exact container the map was made from, and the name and place of each block."],
				]} /></div>
			</section>
			<Step n={1} title="Make the map" why="This reads the container's lists, not all its numbers, so it is quick. The container is not changed." code="v3k mount v3 gpt2.vindex3 map" result="A new folder called map, with graph.ktr and bindings.json inside." />
			<Step n={2} title="Check it" why="This reads every byte of the container and makes sure it still matches the map." code="v3k verify v3 gpt2.vindex3 map" />
			<Step n={3} title="Ask it something" why="The map is an ordinary Knotrail file, so the usual commands work. This counts the blocks." code={"knotrail query map/graph.ktr 100000 \\\n  'MATCH (s:Segment)-[:CONTAINS]->(t:Tensor) RETURN count(t)'"} result={`For GPT-2 the answer is ${data.models[0].parts}.`} />
			<section className="hause-grid gap-y-8 py-20 border-t" style={LINE}>
				<h2 className="col-span-12 lg:col-span-4 voice-editorial text-4xl sm:text-5xl leading-none">What it can&apos;t do.</h2>
				<div className="col-span-12 lg:col-span-8"><Terms items={[
					["Not released", "The tool, v3k, is still being tested. You can't download it yet."],
					["Doesn't run it", "The map shows how a model is put together. It does not run the model."],
					["No way back", "It can't turn a map into a container. Keep the original."],
					["Can say no", "It understands some containers and not others. If it isn't sure, it refuses instead of guessing."],
				]} /></div>
			</section>
			<Connection text="New to either one?" links={[{ href: "/glimmer", label: "SEE A WHOLE MODEL AS A GRAPH" }, { href: "https://vindex3.org/container", label: "WHAT IS IN A VINDEX3 CONTAINER" }, { href: "/file-format", label: "WHAT IS IN A KNOTRAIL FILE" }]} />
		</main>
	);
}
