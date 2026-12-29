import type { Metadata } from "next";
import Link from "next/link";
import { CodeBlock } from "@chrishayuk/hause/components/CodeBlock";
import { Connection } from "@chrishayuk/hause/components/forms/Connection";
import { Step, Terms } from "@/components/Plain";
import { doc } from "@/data/docs";

export const metadata: Metadata = { title: "When a Graph Learned from a Wrong Result", description: "A graph that learns can learn from a result that is later found wrong. Knotrail keeps it in doubt until it has learned again, also after a restart. What that means and what to do.", alternates: { canonical: "/doubt" } };
const LINE = { borderColor: "var(--color-mist)" };
const ACCENT = { borderColor: "var(--color-accent)" };
/** The loop of the guide, word for word. A changed guide stops the build here. */
const LOOP = doc("compute").markdown.match(/```rust,ignore\n(loop \{\n    let relearned[\s\S]*?)```/)![1].trimEnd();

export default function Page() {
	return (
		<main>
			<header className="hause-grid pt-8 sm:pt-14 pb-16">
				<h1 className="col-span-12 voice-editorial text-5xl sm:text-7xl leading-none">Learned from a mistake.</h1>
				<p className="col-span-12 md:col-span-8 voice-system text-lg sm:text-xl leading-relaxed opacity-85">Some graphs change themselves by what they work out. If one of those results was wrong, the graph has learned something wrong. Knotrail remembers that, and doesn&apos;t go on as if nothing had happened.</p>
			</header>
			<section className="hause-grid gap-y-10 py-20 border-t" style={LINE}>
				<h2 className="col-span-12 lg:col-span-5 voice-editorial text-4xl sm:text-5xl leading-none">Working it out again is not enough.</h2>
				<div className="col-span-12 lg:col-start-7 lg:col-span-6 voice-system text-lg leading-relaxed opacity-85 space-y-4">
					<p>Say a program was built badly, or a machine made an error, and one step gave a wrong number. Knotrail can&apos;t see that by itself. It is found when somebody has a checkpoint worked out a second time, and the two differ.</p>
					<p>If the graph always stays the same, the cure is easy. The saved results are given up and worked out again. Checkpoints that were made with them have to be checked again too.</p>
					<p>A graph that learns is different. It took the wrong number and changed its own connections. Work everything out again on that graph, and the same wrong thing comes back. Giving up a result doesn&apos;t undo what was learned from it. So the graph itself is in doubt.</p>
				</div>
			</section>
			<section id="state" className="hause-grid gap-y-10 py-20 border-t scroll-mt-24" style={LINE}>
				<div className="col-span-12 lg:col-span-4"><h2 className="voice-editorial text-4xl sm:text-5xl leading-none">While it is in doubt.</h2></div>
				<div className="col-span-12 lg:col-span-8"><Terms items={[
					["You can look", "Read it, ask why something is as it is, and save it. Nothing is deleted."],
					["You can't build on it", "Every change is refused, and the refusal says why."],
					["A restart doesn't cure it", "The doubt is found again from the file each time it is opened. In v0.9.0 a restart forgot it."],
					["It ends when it has learned again", "From the first tick, from what it was told, with an operation that works. The old graphs stay on a branch of their own."],
					["It is careful, not exact", "Knotrail can't tell which graph used the wrong result. So every graph that learns in the same file is in doubt, also one that has nothing to do with it. Give unrelated runs a file each."],
				]} /></div>
			</section>
			<div className="py-12 border-t" style={LINE}>
				<Step n={1} title="Repair what was wrong" why="If the rule was right and only one run of it was bad, use the good program again. If the rule itself has to change, give it a new version and begin a new calculation from the same evidence. The guide says how." />
				<Step n={2} title="Let it learn again" why="It goes over all ticks, in as many calls as the limits need. None of it counts before the save. If the program stops halfway, it is still in doubt and begins again." />
				<section className="hause-grid pb-6"><div className="col-span-12 md:col-start-2 md:col-span-9 sm:pl-20 min-w-0"><CodeBlock kind="code" code={LOOP} name="learning again, from the guide" /></div></section>
				<Step n={3} title="Check it" why="Learned again doesn't mean right. If the operation is still broken, the graph is wrong again. Make a new checkpoint and have it worked out in another process. An older one says nothing about what came after it." />
				<Step n={4} title="Move every program to v0.10.1" why="v0.9.0 doesn't know of the doubt. It opens such a file and goes on learning from the graphs in question. v0.10 finds them in doubt again afterwards." />
			</div>
			<section id="not-sure" className="hause-grid gap-y-10 py-20 border-t scroll-mt-24" style={LINE}>
				<h2 className="col-span-12 lg:col-span-5 voice-editorial text-4xl sm:text-5xl leading-none">Nothing was found, but you&apos;re not sure?</h2>
				<div className="col-span-12 lg:col-start-7 lg:col-span-6 voice-system text-lg leading-relaxed opacity-85 space-y-4">
					<p>If no doubt is reported, that doesn&apos;t show that nothing is wrong. Calculations in one file share their results, and in v0.10.0 and v0.10.1 wrong ones can reach others without a word.</p>
					<p>Checking the old checkpoints is not enough, and neither is giving up the saved results. It takes more steps, for every calculation in the file. <Link href="/memory#recover" className="border-b" style={ACCENT}>Who needs them, and what they are</Link>.</p>
				</div>
			</section>
			<section id="others" className="hause-grid gap-y-10 py-20 border-t scroll-mt-24" style={LINE}>
				<h2 className="col-span-12 lg:col-span-5 voice-editorial text-4xl sm:text-5xl leading-none">Who else used that graph?</h2>
				<div className="col-span-12 lg:col-start-7 lg:col-span-6 voice-system text-lg leading-relaxed opacity-85 space-y-4">
					<p>Another calculation may run on a graph that was learned from a wrong result. It did nothing wrong itself, so it isn&apos;t stopped. It is told, and <code>knotrail audit</code> lists every saved one: confirmed wrong, potentially affected, no known issue, or not known.</p>
					<p>It can&apos;t find everything. If somebody built a graph by hand from such values, nothing in the file says where they came from.</p>
					<p>And sometimes a correct graph has no place for something that the wrong one was told. Then you can begin a corrected calculation without it. Nothing is left out that you didn&apos;t name. <Link href="/docs/compute#when-evidence-has-no-place-any-more" className="border-b" style={ACCENT}>How that works</Link>.</p>
				</div>
			</section>
			<Connection text="How is a wrong result found at all?" links={[{ href: "/went-wrong", label: "TRY IT: WHEN LEARNING GOES WRONG" }, { href: "/evidence", label: "CHECKPOINTS, AND WHAT KNOTRAIL REMEMBERS" }, { href: "/learns", label: "A GRAPH THAT LEARNS" }, { href: "/docs/compute#when-a-result-was-found-to-be-wrong", label: "THE GUIDE: WHEN A RESULT WAS WRONG" }]} />
		</main>
	);
}
